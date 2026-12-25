export const VIDEO_MODEL = 'minimax/hailuo-3'
export const VIDEO_RESOLUTION = '2K'

const DEFAULT_OPENROUTER_ORIGIN = 'https://openrouter.ai'
const REQUEST_TIMEOUT_MS = 20_000
const DOWNLOAD_TIMEOUT_MS = 5 * 60 * 1000

export const FAILED_VIDEO_STATUSES = new Set(['failed', 'dead', 'cancelled', 'expired'])

export interface OpenRouterVideoJob {
  id: string
  status: string
  progress?: number
  status_detail?: string
  unsigned_urls?: string[]
  error?: string
}

interface OpenRouterErrorPayload {
  error?: { message?: unknown }
  message?: unknown
}

export function getOpenRouterConfig() {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Service Unavailable',
      message: 'Video generation is not configured. Add OPENROUTER_API_KEY to .env and restart the server.',
    })
  }

  const origin = (process.env.OPENROUTER_API_ORIGIN || DEFAULT_OPENROUTER_ORIGIN).replace(/\/+$/, '')
  let apiOrigin: string
  try {
    apiOrigin = new URL(origin).origin
  }
  catch {
    throw createError({
      statusCode: 500,
      statusMessage: 'Invalid OpenRouter origin',
      message: 'OPENROUTER_API_ORIGIN must be a valid URL origin.',
    })
  }

  return { apiKey, apiOrigin }
}

export function parseVideoJobId(jobId: string | undefined) {
  if (!jobId || !/^[A-Za-z0-9_-]{1,160}$/.test(jobId)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      message: 'Invalid video job ID.',
    })
  }
  return jobId
}

async function readErrorMessage(response: Response) {
  const payload = await response.json().catch(() => null) as OpenRouterErrorPayload | null

  if (typeof payload?.error?.message === 'string' && payload.error.message) {
    return payload.error.message
  }
  if (typeof payload?.message === 'string' && payload.message) {
    return payload.message
  }
  return `OpenRouter request failed with status ${response.status}.`
}

export async function throwOpenRouterError(response: Response, statusMessage = 'Video generation failed'): Promise<never> {
  if (response.status === 401) {
    throw createError({
      statusCode: 502,
      statusMessage: 'OpenRouter authentication failed',
      message: 'OpenRouter rejected OPENROUTER_API_KEY. Check the API key and try again.',
    })
  }

  const message = await readErrorMessage(response)
  const isNotFound = response.status === 404
  throw createError({
    statusCode: isNotFound ? 404 : 502,
    statusMessage: isNotFound ? 'Video job not found' : statusMessage,
    message,
  })
}

export async function openRouterFetch(
  url: string,
  apiKey: string,
  init: RequestInit = {},
  timeoutMs = REQUEST_TIMEOUT_MS,
) {
  const headers = new Headers(init.headers)
  headers.set('Authorization', `Bearer ${apiKey}`)

  try {
    return await fetch(url, {
      ...init,
      headers,
      signal: init.signal ?? AbortSignal.timeout(timeoutMs),
    })
  }
  catch (error) {
    if (error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
      throw createError({
        statusCode: 502,
        statusMessage: 'OpenRouter request timed out',
        message: 'OpenRouter did not respond in time. Please try again.',
      })
    }

    const message = error instanceof Error ? error.message : 'Unknown network error'
    throw createError({
      statusCode: 502,
      statusMessage: 'OpenRouter request failed',
      message,
    })
  }
}

export async function submitOpenRouterVideoJob(input: {
  apiKey: string
  apiOrigin: string
  prompt: string
  aspectRatio: string
  duration: number
  generateAudio: boolean
}) {
  const response = await openRouterFetch(`${input.apiOrigin}/api/v1/videos`, input.apiKey, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({
      model: VIDEO_MODEL,
      prompt: input.prompt,
      aspect_ratio: input.aspectRatio,
      duration: input.duration,
      resolution: VIDEO_RESOLUTION,
      generate_audio: input.generateAudio,
    }),
  })

  if (!response.ok) await throwOpenRouterError(response)

  const payload = await response.json().catch(() => null) as { id?: unknown, status?: unknown } | null
  if (!payload || typeof payload.id !== 'string' || !payload.id) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Invalid OpenRouter response',
      message: 'OpenRouter did not return a video job ID.',
    })
  }

  return {
    jobId: payload.id,
    status: typeof payload.status === 'string' ? payload.status : 'pending',
  }
}

export async function fetchOpenRouterVideoJob(jobId: string) {
  const { apiKey, apiOrigin } = getOpenRouterConfig()
  const response = await openRouterFetch(
    `${apiOrigin}/api/v1/videos/${encodeURIComponent(jobId)}`,
    apiKey,
    { headers: { 'Accept': 'application/json' } },
  )

  if (!response.ok) await throwOpenRouterError(response)

  const payload = await response.json().catch(() => null) as OpenRouterVideoJob | null
  if (!payload || typeof payload.id !== 'string' || typeof payload.status !== 'string') {
    throw createError({
      statusCode: 502,
      statusMessage: 'Invalid OpenRouter response',
      message: 'OpenRouter returned an invalid video job.',
    })
  }

  return { job: payload, apiKey, apiOrigin }
}

export function getVideoContentUrl(job: OpenRouterVideoJob, apiOrigin: string) {
  const url = Array.isArray(job.unsigned_urls)
    ? job.unsigned_urls.find(item => typeof item === 'string')
    : undefined

  if (!url) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Video unavailable',
      message: 'OpenRouter completed the video but did not return a download URL.',
    })
  }

  let parsed: URL
  try {
    parsed = new URL(url)
  }
  catch {
    throw createError({
      statusCode: 502,
      statusMessage: 'Invalid video URL',
      message: 'OpenRouter returned an invalid video download URL.',
    })
  }

  const isConfiguredOrigin = parsed.origin === apiOrigin
  const isOpenRouterHost = parsed.protocol === 'https:'
    && (parsed.hostname === 'openrouter.ai' || parsed.hostname.endsWith('.openrouter.ai'))

  if ((!isConfiguredOrigin && !isOpenRouterHost) || !parsed.pathname.startsWith('/api/v1/videos/')) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Invalid video URL',
      message: 'OpenRouter returned an unexpected video download URL.',
    })
  }

  return parsed.toString()
}

export async function downloadOpenRouterVideo(job: OpenRouterVideoJob, apiKey: string, apiOrigin: string) {
  const contentUrl = getVideoContentUrl(job, apiOrigin)
  const response = await openRouterFetch(
    contentUrl,
    apiKey,
    { redirect: 'error' },
    DOWNLOAD_TIMEOUT_MS,
  )

  if (!response.ok) await throwOpenRouterError(response, 'Failed to download video')
  if (!response.body) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Invalid OpenRouter response',
      message: 'OpenRouter returned an empty video response.',
    })
  }

  return response
}
