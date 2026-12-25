import { toast } from 'vue-sonner'
import type { AspectRatio, DurationOption } from '~/data/openstudio'
import { DURATION_OPTIONS, PROMPT_TEXT, STUDIO_MODEL } from '~/data/openstudio'

export interface StudioTake {
  id: string
  number: number
  prompt: string
  aspectRatio: AspectRatio
  duration: number
  generateAudio: boolean
  state: 'rendering' | 'ready'
  videoUrl?: string
  startedAt: number
  completedAt?: number
  elapsedSeconds: number
}

export function formatTakeLabel(number: number) {
  return `TAKE ${String(number).padStart(2, '0')}`
}

export function formatTakeTitle(number: number) {
  return `Take ${String(number).padStart(2, '0')}`
}

export function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const total = Math.floor(seconds)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export function useStudio() {
  const takes = useState<StudioTake[]>('studio:takes', () => [])
  const activeTakeId = useState<string | null>('studio:active-take', () => null)
  const likedTakeIds = useState<string[]>('studio:liked-takes', () => [])
  const nextTakeNumber = useState<number>('studio:next-take', () => 1)

  const prompt = useState<string>('studio:prompt', () => PROMPT_TEXT)
  const aspectRatio = useState<AspectRatio>('studio:aspect-ratio', () => '16:9')
  const duration = useState<DurationOption>('studio:duration', () => 8)
  const generateAudio = useState<boolean>('studio:generate-audio', () => true)

  const activeTake = computed(() => takes.value.find(take => take.id === activeTakeId.value) ?? null)
  const activeIndex = computed(() => takes.value.findIndex(take => take.id === activeTakeId.value))
  const isGenerating = computed(() => takes.value.some(take => take.state === 'rendering'))
  const renderingTake = computed(() => takes.value.find(take => take.state === 'rendering') ?? null)

  const displayPrompt = computed(() => activeTake.value?.prompt ?? prompt.value)
  const displayAspectRatio = computed(() => activeTake.value?.aspectRatio ?? aspectRatio.value)
  const displayDuration = computed(() => activeTake.value?.duration ?? duration.value)
  const displayGenerateAudio = computed(() => activeTake.value?.generateAudio ?? generateAudio.value)

  function selectTake(id: string) {
    activeTakeId.value = id
  }

  function stepTake(delta: number) {
    if (takes.value.length === 0) return
    if (activeIndex.value === -1) {
      activeTakeId.value = takes.value[delta > 0 ? 0 : takes.value.length - 1]!.id
      return
    }
    const next = (activeIndex.value + delta + takes.value.length) % takes.value.length
    activeTakeId.value = takes.value[next]!.id
  }

  function startNewTake() {
    activeTakeId.value = null
  }

  function isLiked(id: string) {
    return likedTakeIds.value.includes(id)
  }

  function toggleLike(id: string) {
    likedTakeIds.value = likedTakeIds.value.includes(id)
      ? likedTakeIds.value.filter(likedId => likedId !== id)
      : [...likedTakeIds.value, id]
  }

  async function copyPrompt(text = displayPrompt.value) {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Prompt copied')
    }
    catch {
      toast.error('Could not copy prompt')
    }
  }

  function downloadTake(take: StudioTake | null = activeTake.value) {
    if (!take?.videoUrl) {
      toast.info('No video to download yet', { description: 'Generate a take first.' })
      return
    }
    const link = document.createElement('a')
    link.href = take.videoUrl
    link.download = `openstudio-take-${String(take.number).padStart(2, '0')}.mp4`
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  function removeTake(id: string) {
    const index = takes.value.findIndex(take => take.id === id)
    if (index === -1) return
    const [removed] = takes.value.splice(index, 1)
    if (removed?.videoUrl) URL.revokeObjectURL(removed.videoUrl)
    likedTakeIds.value = likedTakeIds.value.filter(likedId => likedId !== id)
    if (activeTakeId.value === id) {
      activeTakeId.value = takes.value[Math.min(index, takes.value.length - 1)]?.id ?? null
    }
  }

  const JOB_POLL_INTERVAL_MS = 5_000
  const MAX_POLL_TIME_MS = 15 * 60 * 1000

  interface GenerateOverrides {
    prompt?: string
    aspectRatio?: AspectRatio
    duration?: number
    generateAudio?: boolean
  }

  interface VideoRequestPayload {
    jobId?: string
    status?: string
    videoUrl?: string
    message?: string
    statusMessage?: string
  }

  async function readVideoPayload(response: Response) {
    return await response.json().catch(() => null) as VideoRequestPayload | null
  }

  function videoRequestError(response: Response, payload: VideoRequestPayload | null) {
    return new Error(payload?.message || payload?.statusMessage || `Request failed with status ${response.status}.`)
  }

  async function generate(overrides: GenerateOverrides = {}) {
    if (isGenerating.value) return

    const finalPrompt = (overrides.prompt ?? prompt.value).trim()
    if (!finalPrompt) {
      toast.error('Add a prompt first', { description: `Describe the shot you want ${STUDIO_MODEL.name} to generate.` })
      return
    }
    if (finalPrompt.length > 600) {
      toast.error('Prompt is too long', { description: 'Keep prompts to 600 characters or fewer.' })
      return
    }

    const finalAspect = overrides.aspectRatio ?? aspectRatio.value
    const finalDuration = overrides.duration ?? duration.value
    const finalAudio = overrides.generateAudio ?? generateAudio.value
    const previousActiveId = activeTakeId.value

    const number = nextTakeNumber.value
    const takeId = `take-${number}-${Date.now()}`
    nextTakeNumber.value = number + 1

    takes.value = [
      {
        id: takeId,
        number,
        prompt: finalPrompt,
        aspectRatio: finalAspect,
        duration: finalDuration,
        generateAudio: finalAudio,
        state: 'rendering',
        startedAt: Date.now(),
        elapsedSeconds: 0,
      },
      ...takes.value,
    ]
    activeTakeId.value = takeId

    const startedAt = Date.now()
    const timer = setInterval(() => {
      const current = takes.value.find(take => take.id === takeId)
      if (current) current.elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000)
    }, 1000)

    try {
      const startResponse = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          prompt: finalPrompt,
          aspectRatio: finalAspect,
          duration: finalDuration,
          generateAudio: finalAudio,
        }),
      })
      const startPayload = await readVideoPayload(startResponse)
      if (!startResponse.ok) throw videoRequestError(startResponse, startPayload)

      const jobId = startPayload?.jobId
      if (!jobId) throw new Error('The server did not return a video job ID.')

      const pollDeadline = Date.now() + MAX_POLL_TIME_MS
      let videoUrl: string | undefined

      while (Date.now() < pollDeadline) {
        await new Promise(resolve => setTimeout(resolve, JOB_POLL_INTERVAL_MS))

        const statusResponse = await fetch(`/api/generate-video/${encodeURIComponent(jobId)}`, {
          headers: { accept: 'application/json' },
        })
        const statusPayload = await readVideoPayload(statusResponse)
        if (!statusResponse.ok) throw videoRequestError(statusResponse, statusPayload)

        if (statusPayload?.status === 'completed') {
          videoUrl = statusPayload.videoUrl || `/api/video/${encodeURIComponent(jobId)}`
          break
        }
      }

      if (!videoUrl) throw new Error('Video generation timed out. Please try again.')

      const videoResponse = await fetch(videoUrl)
      if (!videoResponse.ok) throw videoRequestError(videoResponse, await readVideoPayload(videoResponse))

      const blob = await videoResponse.blob()
      if (!blob.size) throw new Error('The server returned an empty video.')

      const objectUrl = URL.createObjectURL(blob)
      const current = takes.value.find(take => take.id === takeId)
      if (!current) {
        URL.revokeObjectURL(objectUrl)
        return
      }

      current.videoUrl = objectUrl
      current.state = 'ready'
      current.completedAt = Date.now()
      current.elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000)

      toast.success(`Take ${String(number).padStart(2, '0')} is ready`, {
        description: `${finalAspect} · ${finalDuration}s · ${STUDIO_MODEL.name}`,
      })
    }
    catch (error) {
      const currentIndex = takes.value.findIndex(take => take.id === takeId)
      if (currentIndex !== -1) takes.value.splice(currentIndex, 1)
      if (activeTakeId.value === takeId) {
        activeTakeId.value = previousActiveId === null
          ? null
          : takes.value.some(take => take.id === previousActiveId)
            ? previousActiveId
            : takes.value[0]?.id ?? null
      }

      const message = error instanceof Error ? error.message : 'Something went wrong while generating the video.'
      toast.error('Video generation failed', { description: message, duration: 8000 })
    }
    finally {
      clearInterval(timer)
    }
  }

  function recreateActive() {
    const take = activeTake.value
    if (!take || isGenerating.value) return

    prompt.value = take.prompt
    aspectRatio.value = take.aspectRatio
    duration.value = DURATION_OPTIONS.includes(take.duration as DurationOption)
      ? take.duration as DurationOption
      : 8
    generateAudio.value = take.generateAudio

    generate({
      prompt: take.prompt,
      aspectRatio: take.aspectRatio,
      duration: take.duration,
      generateAudio: take.generateAudio,
    })
  }

  return {
    takes,
    activeTake,
    activeIndex,
    activeTakeId,
    isGenerating,
    renderingTake,
    prompt,
    aspectRatio,
    duration,
    generateAudio,
    displayPrompt,
    displayAspectRatio,
    displayDuration,
    displayGenerateAudio,
    selectTake,
    stepTake,
    startNewTake,
    isLiked,
    toggleLike,
    copyPrompt,
    downloadTake,
    removeTake,
    generate,
    recreateActive,
  }
}
