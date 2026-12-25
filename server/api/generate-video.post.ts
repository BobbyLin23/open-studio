const ASPECT_RATIOS = ['16:9', '9:16', '1:1'] as const
const MIN_DURATION = 5
const MAX_DURATION = 15
const MAX_PROMPT_LENGTH = 600

type AspectRatio = (typeof ASPECT_RATIOS)[number]

interface GenerateVideoBody {
  prompt?: unknown
  aspectRatio?: unknown
  duration?: unknown
  generateAudio?: unknown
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

  const { apiKey, apiOrigin } = getOpenRouterConfig()
  const job = await submitOpenRouterVideoJob({
    apiKey,
    apiOrigin,
    prompt,
    aspectRatio,
    duration,
    generateAudio,
  })

  setResponseStatus(event, 202)
  return job
})
