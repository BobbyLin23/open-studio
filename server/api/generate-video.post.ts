import type { GenerateVideoResult } from 'ai'
import { experimental_generateVideo as generateVideo } from 'ai'
import { createOpenRouter } from '@openrouter/ai-sdk-provider'

const MODEL = 'minimax/hailuo-3'
const RESOLUTION = '2K'
const DEFAULT_ORIGIN = 'https://openrouter.ai'
const ASPECT_RATIOS = ['16:9', '9:16', '1:1'] as const
const MIN_DURATION = 5
const MAX_DURATION = 15
const MAX_PROMPT_LENGTH = 600
const POLL_INTERVAL_MS = 10_000
const MAX_POLL_TIME_MS = 15 * 60 * 1000

type AspectRatio = (typeof ASPECT_RATIOS)[number]

interface GenerateVideoBody {
  prompt?: unknown
  aspectRatio?: unknown
  duration?: unknown
  generateAudio?: unknown
}

function isAuthError(error: unknown) {
  if (!error || typeof error !== 'object') return false
  const candidate = error as { statusCode?: number }
  return candidate.statusCode === 401
}

async function readErrorMessage(response: Response) {
  const payload = await response.json().catch(() => null) as {
    error?: { message?: unknown }
    message?: unknown
  } | null

  if (typeof payload?.error?.message === 'string' && payload.error.message) {
    return payload.error.message
  }
  if (typeof payload?.message === 'string' && payload.message) {
    return payload.message
  }
  return `OpenRouter request failed with status ${response.status}.`
}

export default defineEventHandler(async (event) => {
  const body = await readBody<GenerateVideoBody>(event).catch(() => null)

  if (!body || typeof body !== 'object') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      message: 'Request body must be a JSON object.',
    })
  }

  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : ''
  if (!prompt) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      message: 'A prompt is required.',
    })
  }
  if (prompt.length > MAX_PROMPT_LENGTH) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      message: `Prompt must be ${MAX_PROMPT_LENGTH} characters or fewer.`,
    })
  }

  const aspectRatio = body.aspectRatio === undefined ? '16:9' : body.aspectRatio
  if (typeof aspectRatio !== 'string' || !ASPECT_RATIOS.includes(aspectRatio as AspectRatio)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      message: `aspectRatio must be one of: ${ASPECT_RATIOS.join(', ')}.`,
    })
  }

  const duration = body.duration === undefined ? 8 : body.duration
  if (typeof duration !== 'number' || !Number.isInteger(duration) || duration < MIN_DURATION || duration > MAX_DURATION) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      message: `duration must be an integer between ${MIN_DURATION} and ${MAX_DURATION} seconds.`,
    })
  }

  const generateAudio = body.generateAudio === undefined ? true : body.generateAudio
  if (typeof generateAudio !== 'boolean') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      message: 'generateAudio must be a boolean.',
    })
  }

  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Service Unavailable',
      message: 'Video generation is not configured. Add OPENROUTER_API_KEY to .env and restart the server.',
    })
  }

  const origin = (process.env.OPENROUTER_API_ORIGIN || DEFAULT_ORIGIN).replace(/\/+$/, '')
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

  const openrouter = createOpenRouter({
    apiKey,
    baseURL: `${apiOrigin}/api/v1`,
  })

  async function downloadVideo({ url, abortSignal }: { url: URL; abortSignal?: AbortSignal }) {
    if (url.origin !== apiOrigin || !url.pathname.startsWith('/api/v1/videos/')) {
      throw new Error('OpenRouter returned an unexpected video download URL.')
    }

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${apiKey}` },
      redirect: 'error',
      signal: abortSignal,
    })
    if (!response.ok) {
      throw new Error(`Failed to download video from OpenRouter: ${await readErrorMessage(response)}`)
    }

    return {
      data: new Uint8Array(await response.arrayBuffer()),
      mediaType: response.headers.get('content-type') ?? undefined,
    }
  }

  let result: GenerateVideoResult
  try {
    result = await generateVideo({
      model: openrouter.videoModel(MODEL, {
        generateAudio,
        pollIntervalMs: POLL_INTERVAL_MS,
        maxPollTimeMs: MAX_POLL_TIME_MS,
        extraBody: { resolution: RESOLUTION },
      }),
      prompt,
      aspectRatio: aspectRatio as AspectRatio,
      duration,
      download: downloadVideo,
    })
  }
  catch (error) {
    if (isAuthError(error)) {
      throw createError({
        statusCode: 502,
        statusMessage: 'OpenRouter authentication failed',
        message: 'OpenRouter rejected OPENROUTER_API_KEY. Check the API key and try again.',
      })
    }

    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error(`[generate-video] ${message}`)
    throw createError({
      statusCode: 502,
      statusMessage: 'Video generation failed',
      message,
    })
  }

  const video = result.videos[0]
  if (!video) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Bad Gateway',
      message: 'OpenRouter returned no video.',
    })
  }

  setResponseHeaders(event, {
    'content-type': video.mediaType || 'video/mp4',
    'cache-control': 'no-store',
    'x-video-model': MODEL,
  })

  return Buffer.from(video.uint8Array)
})
