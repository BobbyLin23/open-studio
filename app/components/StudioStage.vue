<script setup lang="ts">
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Loader2,
  Maximize2,
  Pause,
  Play,
  Sparkles,
  TriangleAlert,
  Volume2,
  VolumeX,
} from '@lucide/vue'
import { cn } from 'cn'
import { RESOLUTION_LABEL, STUDIO_MODEL } from '~/data/openstudio'
import { formatTakeLabel, formatTakeTitle, formatTime, useStudio } from '~/composables/useStudio'

const studio = useStudio()
const { activeTake, activeIndex, takes, displayPrompt, displayAspectRatio } = studio

const playerRef = ref<HTMLElement | null>(null)
const videoRef = ref<HTMLVideoElement | null>(null)
const isPlaying = ref(false)
const isMuted = ref(false)
const currentTime = ref(0)
const videoDuration = ref(0)
const playbackProgress = ref([0])
const videoError = ref(false)

const hasVideo = computed(() => activeTake.value?.state === 'ready' && Boolean(activeTake.value.videoUrl))
const showVideo = computed(() => hasVideo.value && !videoError.value)
const stageDuration = computed(() => activeTake.value?.duration ?? studio.duration.value)
const stageAudio = computed(() => activeTake.value?.generateAudio ?? studio.generateAudio.value)

const pillLabel = computed(() => {
  const take = activeTake.value
  if (!take) return `${STUDIO_MODEL.name.toUpperCase()} · ${displayAspectRatio.value} · ${RESOLUTION_LABEL}`
  return `${formatTakeLabel(take.number)} · ${take.aspectRatio} · ${RESOLUTION_LABEL}`
})

const generatedLabel = computed(() => {
  const take = activeTake.value
  if (!take) return 'Ready to generate'
  if (take.state === 'rendering') return 'Rendering on OpenRouter'
  const elapsed = Date.now() - (take.completedAt ?? take.startedAt)
  const minutes = Math.floor(elapsed / 60000)
  if (minutes < 1) return 'Generated just now'
  if (minutes === 1) return 'Generated 1 min ago'
  return `Generated ${minutes} min ago`
})

const elapsedLabel = computed(() => formatTime(activeTake.value?.elapsedSeconds ?? 0))
const currentTimeLabel = computed(() => formatTime(currentTime.value))
const durationLabel = computed(() => formatTime(videoDuration.value || stageDuration.value))

function resetPlayback() {
  const take = activeTake.value
  isPlaying.value = false
  currentTime.value = 0
  videoDuration.value = take?.duration ?? 0
  playbackProgress.value = [0]
  isMuted.value = take ? !take.generateAudio : false
  videoError.value = false
}

watch(() => [activeTake.value?.id, activeTake.value?.videoUrl], resetPlayback)

function togglePlay() {
  const video = videoRef.value
  if (!video) return
  if (video.paused) {
    video.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'NotSupportedError') {
        videoError.value = true
      }
    })
  }
  else {
    video.pause()
  }
}

function onLoadedMetadata() {
  const video = videoRef.value
  if (!video) return
  if (Number.isFinite(video.duration) && video.duration > 0) {
    videoDuration.value = video.duration
  }
  video.muted = isMuted.value
}

function onTimeUpdate() {
  const video = videoRef.value
  if (!video) return
  currentTime.value = video.currentTime
  const total = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : stageDuration.value
  playbackProgress.value = [total ? Math.min(100, (video.currentTime / total) * 100) : 0]
}

function onSeek(value: number | number[] | undefined) {
  const percent = Array.isArray(value) ? value[0] ?? 0 : value ?? 0
  const video = videoRef.value
  if (!video) return
  const total = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : stageDuration.value
  if (!total) return
  const target = (percent / 100) * total
  video.currentTime = target
  currentTime.value = target
  playbackProgress.value = [percent]
}

function toggleMute() {
  const video = videoRef.value
  if (!video || !stageAudio.value) return
  isMuted.value = !isMuted.value
  video.muted = isMuted.value
}

async function toggleFullscreen() {
  const player = playerRef.value
  if (!player) return
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await player.requestFullscreen()
  }
  catch {
    // Fullscreen can be blocked by the browser; preview still works inline.
  }
}

function onEnded() {
  isPlaying.value = false
  const video = videoRef.value
  if (!video) return
  video.currentTime = 0
  currentTime.value = 0
  playbackProgress.value = [0]
}

function onKeydown(event: KeyboardEvent) {
  if (event.metaKey || event.ctrlKey || event.altKey) return
  const target = event.target as HTMLElement | null
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
    return
  }

  if (event.code === 'Space' && showVideo.value) {
    event.preventDefault()
    togglePlay()
  }
  else if (event.key === 'ArrowLeft' && takes.value.length > 0) {
    event.preventDefault()
    studio.stepTake(-1)
  }
  else if (event.key === 'ArrowRight' && takes.value.length > 0) {
    event.preventDefault()
    studio.stepTake(1)
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <section class="flex min-w-0 flex-1 flex-col gap-3.5 overflow-y-auto bg-void px-6 pt-5 pb-[18px]">
    <!-- Stage header -->
    <div class="flex h-[26px] shrink-0 items-center justify-between">
      <div class="flex min-w-0 items-center gap-2.5">
        <span class="font-display text-[19px] leading-6 font-semibold tracking-[-0.025em] text-chalk">
          {{ activeTake ? formatTakeTitle(activeTake.number) : 'New take' }}
        </span>
        <Badge
          v-if="activeTake?.state === 'rendering'"
          variant="outline"
          class="h-6 gap-1.5 rounded-full border-[#253747] bg-[#16222B] px-[9px] py-0 text-[11px] leading-[14px] font-semibold text-sky"
        >
          <Loader2 class="size-2.5 animate-spin" />
          Rendering
        </Badge>
        <Badge
          v-else-if="activeTake"
          variant="outline"
          class="h-6 gap-1.5 rounded-full border-[#303D25] bg-[#1B2117] px-[9px] py-0 text-[11px] leading-[14px] font-semibold text-lime"
        >
          <span class="size-[5px] shrink-0 rounded-[5px] bg-lime" />
          Ready
        </Badge>
        <Badge
          v-else
          variant="outline"
          class="h-6 gap-1.5 rounded-full border-line bg-surface px-[9px] py-0 text-[11px] leading-[14px] font-semibold text-ash"
        >
          <span class="size-[5px] shrink-0 rounded-[5px] bg-faint" />
          Idle
        </Badge>
        <span class="truncate text-xs leading-4 text-faint">{{ generatedLabel }}</span>
      </div>
      <div class="flex shrink-0 items-center gap-2">
        <span class="mr-1 text-xs leading-4 text-ash">
          {{ activeTake ? `Take ${activeIndex + 1} of ${takes.length}` : `${takes.length} ${takes.length === 1 ? 'take' : 'takes'}` }}
        </span>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Previous take"
          :disabled="takes.length < 2 || !activeTake"
          class="size-7 rounded-[9px] border-line bg-surface text-ash hover:bg-surface-2 hover:text-chalk dark:border-line dark:bg-surface dark:hover:bg-surface-2"
          @click="studio.stepTake(-1)"
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Next take"
          :disabled="takes.length < 2 || !activeTake"
          class="size-7 rounded-[9px] border-line bg-surface text-ash hover:bg-surface-2 hover:text-chalk dark:border-line dark:bg-surface dark:hover:bg-surface-2"
          @click="studio.stepTake(1)"
        >
          <ChevronRight />
        </Button>
      </div>
    </div>

    <!-- Player -->
    <div
      ref="playerRef"
      class="studio-player relative h-[470px] shrink-0 overflow-hidden rounded-[20px] border border-line bg-stage"
    >
      <!-- Generated video -->
      <template v-if="showVideo && activeTake?.videoUrl">
        <video
          ref="videoRef"
          :key="activeTake.id"
          :src="activeTake.videoUrl"
          class="absolute inset-0 size-full cursor-pointer bg-black object-contain"
          playsinline
          preload="metadata"
          @click="togglePlay"
          @loadedmetadata="onLoadedMetadata"
          @timeupdate="onTimeUpdate"
          @play="isPlaying = true"
          @pause="isPlaying = false"
          @ended="onEnded"
          @error="videoError = true"
        />
        <div
          class="pointer-events-none absolute inset-0"
          style="background-image: linear-gradient(180deg, #0809088C 0%, #08090805 25%, #08090805 58%, #080908E0 100%)"
        />

        <div class="absolute inset-x-[18px] bottom-4 flex h-[42px] items-center gap-3">
          <button
            type="button"
            :aria-label="isPlaying ? 'Pause take' : 'Play take'"
            class="grid size-10 shrink-0 place-items-center rounded-full bg-lime text-lime-ink transition-transform hover:scale-[1.03]"
            @click="togglePlay"
          >
            <Pause v-if="isPlaying" class="size-3.5 fill-current" />
            <Play v-else class="size-3.5 fill-current" />
          </button>
          <span class="w-[78px] shrink-0 text-[12.5px] leading-4 font-medium text-chalk">
            {{ currentTimeLabel }} <span class="text-[#B6BBB2]">/ {{ durationLabel }}</span>
          </span>
          <Slider
            :model-value="playbackProgress"
            :max="100"
            :step="0.1"
            aria-label="Playback position"
            class="flex-1 [&_[data-slot=slider-range]]:bg-lime [&_[data-slot=slider-thumb]]:size-2.5 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-lime-ink [&_[data-slot=slider-thumb]]:border-ring [&_[data-slot=slider-thumb]]:bg-lime [&_[data-slot=slider-track]]:h-1 [&_[data-slot=slider-track]]:bg-white/24"
            @update:model-value="onSeek"
          />
          <button
            type="button"
            :disabled="!stageAudio"
            class="flex h-[26px] items-center gap-1.5 rounded-lg border border-[#F3F5EE24] bg-[#08090880] px-[9px] text-[11px] leading-[14px] font-medium text-chalk transition-colors hover:bg-[#080908b0] disabled:cursor-default disabled:opacity-70"
            @click="toggleMute"
          >
            <Volume2 v-if="stageAudio && !isMuted" class="size-3 shrink-0" />
            <VolumeX v-else class="size-3 shrink-0" />
            {{ stageAudio ? (isMuted ? 'Audio off' : 'Audio on') : 'No audio' }}
          </button>
        </div>
      </template>

      <!-- Rendering -->
      <template v-else-if="activeTake?.state === 'rendering'">
        <img src="/images/slow-push.jpg" alt="" class="absolute inset-0 size-full object-cover opacity-25 blur-[2px]">
        <div class="absolute inset-0" style="background-image: linear-gradient(180deg, #080908B8 0%, #08090880 45%, #080908F0 100%)" />
        <div class="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
          <span class="grid size-12 place-items-center rounded-2xl border border-[#303D25] bg-[#141A10]">
            <Loader2 class="size-5 animate-spin text-lime" />
          </span>
          <div class="flex flex-col items-center gap-1.5">
            <span class="font-display text-[22px] leading-7 font-semibold tracking-[-0.02em] text-chalk">
              Rendering {{ formatTakeTitle(activeTake.number) }}
            </span>
            <span class="text-[12.5px] leading-[18px] text-[#C7CCC2]">
              {{ STUDIO_MODEL.name }} · {{ activeTake.aspectRatio }} · {{ activeTake.duration }}s{{ activeTake.generateAudio ? ' · native audio' : ' · silent' }}
            </span>
            <span class="text-[11.5px] leading-[16px] text-faint">
              {{ elapsedLabel }} elapsed · This can take a few minutes.
            </span>
          </div>
        </div>
        <div class="absolute inset-x-[18px] bottom-4 h-1 overflow-hidden rounded-full bg-white/12">
          <div class="progress-indeterminate h-full w-1/3 rounded-full bg-lime" />
        </div>
      </template>

      <!-- Preview decode failure -->
      <template v-else-if="hasVideo && videoError">
        <div class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-stage px-6 text-center">
          <span class="grid size-12 place-items-center rounded-2xl border border-line bg-surface">
            <TriangleAlert class="size-5 text-coral" />
          </span>
          <div class="flex flex-col items-center gap-1.5">
            <span class="font-display text-[22px] leading-7 font-semibold tracking-[-0.02em] text-chalk">
              Preview unavailable
            </span>
            <span class="max-w-[340px] text-[12.5px] leading-[18px] text-ash">
              The clip rendered, but this browser could not decode it. Download the MP4 to play it locally.
            </span>
          </div>
          <Button
            variant="outline"
            class="h-9 gap-2 rounded-xl border-line bg-surface text-[12.5px] font-medium text-chalk hover:bg-surface-2 hover:text-chalk dark:border-line dark:bg-surface dark:hover:bg-surface-2"
            @click="studio.downloadTake(activeTake)"
          >
            Download clip
          </Button>
        </div>
      </template>

      <!-- Empty state -->
      <template v-else>
        <img src="/images/slow-push.jpg" alt="" class="absolute inset-0 size-full object-cover object-[50%_30%] opacity-70">
        <div
          class="absolute inset-0"
          style="background-image: linear-gradient(180deg, #08090880 0%, #08090866 40%, #080908F2 100%)"
        />
        <div class="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center">
          <span class="grid size-12 place-items-center rounded-2xl border border-line bg-[#080908B8] backdrop-blur-md">
            <Sparkles class="size-5 text-lime" />
          </span>
          <div class="flex flex-col items-center gap-1.5">
            <span class="font-display text-[24px] leading-[30px] font-semibold tracking-[-0.03em] text-chalk">
              Your next shot starts here.
            </span>
            <span class="max-w-[330px] text-[12.5px] leading-[18px] text-[#C7CCC2]">
              Write a prompt, choose a format, and generate with {{ STUDIO_MODEL.name }}.
            </span>
          </div>
        </div>
      </template>

      <!-- Format pill -->
      <span class="pointer-events-none absolute top-4 left-4 flex h-7 items-center gap-[7px] rounded-full border border-[#F3F5EE29] bg-[#08090894] px-[11px] backdrop-blur-md">
        <span class="size-[5px] shrink-0 rounded-[5px] bg-lime" />
        <span class="text-[10.5px] leading-[14px] font-semibold tracking-[0.09em] text-chalk">
          {{ pillLabel }}
        </span>
      </span>

      <!-- Top-right controls -->
      <div v-if="showVideo" class="absolute top-4 right-4 flex gap-2">
        <Button
          variant="ghost"
          size="icon"
          :aria-label="isMuted || !stageAudio ? 'Unmute' : 'Mute'"
          class="size-8 rounded-[10px] border border-[#F3F5EE29] bg-[#08090894] text-chalk backdrop-blur-md hover:bg-[#080908b0] hover:text-chalk dark:hover:bg-[#080908b0]"
          :disabled="!stageAudio"
          @click="toggleMute"
        >
          <Volume2 v-if="stageAudio && !isMuted" />
          <VolumeX v-else />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Fullscreen"
          class="size-8 rounded-[10px] border border-[#F3F5EE29] bg-[#08090894] text-chalk backdrop-blur-md hover:bg-[#080908b0] hover:text-chalk dark:hover:bg-[#080908b0]"
          @click="toggleFullscreen"
        >
          <Maximize2 />
        </Button>
      </div>
    </div>

    <!-- Prompt strip -->
    <div class="flex h-[68px] shrink-0 items-center gap-3 rounded-[14px] border border-line bg-panel px-3.5">
      <span class="grid size-[34px] shrink-0 place-items-center rounded-[10px] border border-line bg-surface">
        <Sparkles class="size-[15px] text-lime" />
      </span>
      <div class="flex min-w-0 flex-1 flex-col gap-[3px]">
        <span class="text-[10px] leading-3 font-semibold tracking-[0.1em] text-ash">PROMPT</span>
        <span class="line-clamp-2 text-[12.5px] leading-[17px] text-chalk">{{ displayPrompt }}</span>
      </div>
      <Button
        variant="outline"
        size="icon-sm"
        aria-label="Copy prompt"
        class="size-8 shrink-0 rounded-[9px] border-line bg-surface text-ash hover:bg-surface-2 hover:text-chalk dark:border-line dark:bg-surface dark:hover:bg-surface-2"
        @click="studio.copyPrompt(displayPrompt)"
      >
        <Copy />
      </Button>
    </div>

    <!-- Recent header -->
    <div class="flex h-[22px] shrink-0 items-center justify-between">
      <div class="flex items-center gap-2">
        <span class="text-[13px] leading-4 font-semibold text-chalk">Recent takes</span>
        <Badge
          variant="outline"
          class="h-5 min-w-5 justify-center rounded-full border-line bg-surface px-1.5 py-0 text-[10.5px] leading-[14px] font-semibold text-ash"
        >
          {{ takes.length }}
        </Badge>
      </div>
      <span class="text-[11.5px] leading-[14px] text-faint">
        {{ takes.length ? 'Click a take to swap the stage' : 'Generated clips will appear here' }}
      </span>
    </div>

    <!-- Recent takes -->
    <div v-if="takes.length" class="hide-scrollbar flex h-[104px] shrink-0 gap-2.5 overflow-x-auto">
      <button
        v-for="take in takes"
        :key="take.id"
        type="button"
        :aria-label="`Select ${formatTakeTitle(take.number)}`"
        :aria-pressed="take.id === activeTake?.id"
        :class="cn(
          'relative h-full w-[calc((100%-30px)/4)] shrink-0 overflow-hidden rounded-[13px] border bg-surface text-left transition-colors',
          take.id === activeTake?.id ? 'border-2 border-lime' : 'border-line hover:border-line-strong',
          take.state === 'rendering' && 'bg-stage',
        )"
        @click="studio.selectTake(take.id)"
      >
        <template v-if="take.state === 'ready' && take.videoUrl">
          <video
            :src="take.videoUrl"
            muted
            playsinline
            preload="metadata"
            class="pointer-events-none absolute inset-0 size-full object-cover"
          />
          <div
            class="pointer-events-none absolute inset-0"
            style="background-image: linear-gradient(180deg, #0809085C 0%, #08090805 45%, #080908D1 100%)"
          />
          <span class="pointer-events-none absolute top-2 left-2 text-[9.5px] leading-3 font-semibold tracking-[0.08em] text-chalk">
            {{ formatTakeLabel(take.number) }}
          </span>
          <span
            v-if="take.id === activeTake?.id"
            class="pointer-events-none absolute top-[7px] right-[7px] grid size-[18px] place-items-center rounded-[9px] bg-lime"
          >
            <Check class="size-2.5 text-lime-ink" />
          </span>
          <span class="pointer-events-none absolute bottom-2 left-[9px] text-[10.5px] leading-[14px] font-medium text-chalk">
            {{ formatTime(take.duration) }}
          </span>
        </template>

        <template v-else>
          <img src="/images/slow-push.jpg" alt="" class="pointer-events-none absolute inset-0 size-full object-cover opacity-30">
          <div
            class="pointer-events-none absolute inset-0"
            style="background-image: linear-gradient(180deg, #08090880 0%, #08090838 45%, #080908DB 100%)"
          />
          <span class="pointer-events-none absolute top-2 left-2 text-[9.5px] leading-3 font-semibold tracking-[0.08em] text-ash">
            {{ formatTakeLabel(take.number) }}
          </span>
          <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5">
            <Loader2 class="size-[18px] animate-spin text-lime" />
            <span class="text-[11px] leading-[14px] font-medium text-chalk">
              Rendering · {{ formatTime(take.elapsedSeconds) }}
            </span>
          </div>
          <div class="pointer-events-none absolute inset-x-2.5 bottom-2.5 h-[3px] overflow-hidden rounded-full bg-[#F3F5EE29]">
            <div class="progress-indeterminate h-full w-1/3 rounded-full bg-lime" />
          </div>
        </template>
      </button>
    </div>
    <div
      v-else
      class="flex h-[104px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-[13px] border border-dashed border-line bg-panel text-center"
    >
      <Sparkles class="size-4 text-faint" />
      <span class="text-[12px] leading-4 text-faint">No takes yet. Generate a clip to fill the stage.</span>
    </div>

    <!-- Shortcut hints -->
    <div class="flex h-5 shrink-0 items-center gap-2">
      <kbd class="flex h-5 items-center rounded-[5px] border border-line bg-surface px-1.5 text-[10px] leading-3 text-ash">Space</kbd>
      <span class="text-[11.5px] leading-[14px] text-faint">play / pause</span>
      <span class="w-[3px] shrink-0" />
      <kbd class="flex h-5 items-center rounded-[5px] border border-line bg-surface px-1.5 text-[10px] leading-3 text-ash">←</kbd>
      <kbd class="flex h-5 items-center rounded-[5px] border border-line bg-surface px-1.5 text-[10px] leading-3 text-ash">→</kbd>
      <span class="text-[11.5px] leading-[14px] text-faint">switch takes</span>
    </div>
  </section>
</template>
