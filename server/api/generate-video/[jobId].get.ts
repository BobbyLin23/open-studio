export default defineEventHandler(async (event) => {
  const jobId = parseVideoJobId(getRouterParam(event, 'jobId'))
  const { job } = await fetchOpenRouterVideoJob(jobId)

  if (job.status === 'completed') {
    return {
      jobId,
      status: job.status,
      videoUrl: `/api/video/${encodeURIComponent(jobId)}`,
    }
  }

  if (FAILED_VIDEO_STATUSES.has(job.status)) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Video generation failed',
      message: job.error || `Video generation ${job.status}.`,
    })
  }

  return {
    jobId,
    status: job.status,
    progress: typeof job.progress === 'number' ? job.progress : undefined,
    statusDetail: typeof job.status_detail === 'string' ? job.status_detail : undefined,
  }
})
