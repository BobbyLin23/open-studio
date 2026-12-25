export default defineEventHandler(async (event) => {
  const jobId = parseVideoJobId(getRouterParam(event, 'jobId'))
  const { job, apiKey, apiOrigin } = await fetchOpenRouterVideoJob(jobId)

  if (FAILED_VIDEO_STATUSES.has(job.status)) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Video generation failed',
      message: job.error || `Video generation ${job.status}.`,
    })
  }
  if (job.status !== 'completed') {
    throw createError({
      statusCode: 409,
      statusMessage: 'Video not ready',
      message: `Video generation is still ${job.status}.`,
    })
  }

  const response = await downloadOpenRouterVideo(job, apiKey, apiOrigin)

  setResponseHeaders(event, {
    'content-type': response.headers.get('content-type') || 'video/mp4',
    'cache-control': 'no-store',
    'x-video-model': VIDEO_MODEL,
  })

  await sendStream(event, response.body!)
})
