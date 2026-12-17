<script setup lang="ts">
import { Check, ChevronLeft, ChevronRight, Copy, Loader2, Maximize2, Play, Sparkles, Volume2 } from '@lucide/vue'
import { cn } from 'cn'
import { PROMPT_TEXT, RECENT_TAKES } from '~/data/openstudio'

const progress = ref([46])
</script>

<template>
  <section class="flex min-w-0 flex-1 flex-col gap-3.5 overflow-y-auto bg-void px-6 pt-5 pb-[18px]">
    <!-- Stage header -->
    <div class="flex h-[26px] shrink-0 items-center justify-between">
      <div class="flex items-center gap-2.5">
        <span class="font-display text-[19px] leading-6 font-semibold tracking-[-0.025em] text-chalk">Take 03</span>
        <Badge
          variant="outline"
          class="h-6 gap-1.5 rounded-full border-[#303D25] bg-[#1B2117] px-[9px] py-0 text-[11px] leading-[14px] font-semibold text-lime"
        >
          <span class="size-[5px] shrink-0 rounded-[5px] bg-lime" />
          Ready
        </Badge>
        <span class="text-xs leading-4 text-faint">Generated just now</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="mr-1 text-xs leading-4 text-ash">Take 3 of 4</span>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Previous take"
          class="size-7 rounded-[9px] border-line bg-surface text-ash hover:bg-surface-2 hover:text-chalk dark:border-line dark:bg-surface dark:hover:bg-surface-2"
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Next take"
          class="size-7 rounded-[9px] border-line bg-surface text-ash hover:bg-surface-2 hover:text-chalk dark:border-line dark:bg-surface dark:hover:bg-surface-2"
        >
          <ChevronRight />
        </Button>
      </div>
    </div>

    <!-- Player -->
    <div class="relative h-[470px] shrink-0 overflow-hidden rounded-[20px] border border-line bg-stage">
      <img src="/images/slow-push.jpg" alt="Take 03 preview" class="absolute inset-0 size-full object-cover object-[50%_30%]">
      <div class="absolute inset-0" style="background-image: linear-gradient(180deg, #0809088C 0%, #08090805 25%, #08090805 58%, #080908E0 100%)" />

      <span class="absolute top-4 left-4 flex h-7 items-center gap-[7px] rounded-full border border-[#F3F5EE29] bg-[#08090894] px-[11px] backdrop-blur-md">
        <span class="size-[5px] shrink-0 rounded-[5px] bg-lime" />
        <span class="text-[10.5px] leading-[14px] font-semibold tracking-[0.09em] text-chalk">TAKE 03 · 16:9 · 1080P</span>
      </span>

      <div class="absolute top-4 right-4 flex gap-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle sound"
          class="size-8 rounded-[10px] border border-[#F3F5EE29] bg-[#08090894] text-chalk backdrop-blur-md hover:bg-[#080908b0] hover:text-chalk dark:hover:bg-[#080908b0]"
        >
          <Volume2 />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Fullscreen"
          class="size-8 rounded-[10px] border border-[#F3F5EE29] bg-[#08090894] text-chalk backdrop-blur-md hover:bg-[#080908b0] hover:text-chalk dark:hover:bg-[#080908b0]"
        >
          <Maximize2 />
        </Button>
      </div>

      <div class="absolute inset-x-[18px] bottom-4 flex h-[42px] items-center gap-3">
        <button
          type="button"
          aria-label="Play take"
          class="grid size-10 shrink-0 place-items-center rounded-full bg-lime text-lime-ink transition-transform hover:scale-[1.03]"
        >
          <Play class="size-3.5 fill-current" />
        </button>
        <span class="w-[78px] shrink-0 text-[12.5px] leading-4 font-medium text-chalk">
          0:04 <span class="text-[#B6BBB2]">/ 0:08</span>
        </span>
        <Slider
          v-model="progress"
          :max="100"
          :step="1"
          aria-label="Playback position"
          class="flex-1 [&_[data-slot=slider-range]]:bg-lime [&_[data-slot=slider-thumb]]:size-2.5 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-lime-ink [&_[data-slot=slider-thumb]]:border-ring [&_[data-slot=slider-thumb]]:bg-lime [&_[data-slot=slider-track]]:h-1 [&_[data-slot=slider-track]]:bg-white/24"
        />
        <button
          type="button"
          class="flex h-[26px] items-center gap-1.5 rounded-lg border border-[#F3F5EE24] bg-[#08090880] px-[9px] text-[11px] leading-[14px] font-medium text-chalk transition-colors hover:bg-[#080908b0]"
        >
          <Volume2 class="size-3 shrink-0" />
          Audio on
        </button>
      </div>
    </div>

    <!-- Prompt strip -->
    <div class="flex h-[68px] shrink-0 items-center gap-3 rounded-[14px] border border-line bg-panel px-3.5">
      <span class="grid size-[34px] shrink-0 place-items-center rounded-[10px] border border-line bg-surface">
        <Sparkles class="size-[15px] text-lime" />
      </span>
      <div class="flex min-w-0 flex-1 flex-col gap-[3px]">
        <span class="text-[10px] leading-3 font-semibold tracking-[0.1em] text-ash">PROMPT</span>
        <span class="line-clamp-2 text-[12.5px] leading-[17px] text-chalk">{{ PROMPT_TEXT }}</span>
      </div>
      <Button
        variant="outline"
        size="icon-sm"
        aria-label="Copy prompt"
        class="size-8 shrink-0 rounded-[9px] border-line bg-surface text-ash hover:bg-surface-2 hover:text-chalk dark:border-line dark:bg-surface dark:hover:bg-surface-2"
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
          4
        </Badge>
      </div>
      <span class="text-[11.5px] leading-[14px] text-faint">Click a take to swap the stage</span>
    </div>

    <!-- Recent takes -->
    <div class="flex h-[104px] shrink-0 gap-2.5">
      <button
        v-for="take in RECENT_TAKES"
        :key="take.id"
        type="button"
        :aria-label="`Select ${take.label}`"
        :class="cn(
          'relative min-w-0 flex-1 overflow-hidden rounded-[13px] border bg-surface text-left transition-colors',
          take.id === 'take-03' ? 'border-2 border-lime' : 'border-line hover:border-line-strong',
          take.state === 'rendering' && 'bg-stage',
        )"
      >
        <template v-if="take.state === 'ready'">
          <img
            :src="take.image"
            alt=""
            :class="cn('absolute inset-0 size-full object-cover', take.id !== 'take-02' && 'object-[50%_28%]')"
          >
          <div class="absolute inset-0" style="background-image: linear-gradient(180deg, #0809085C 0%, #08090805 45%, #080908D1 100%)" />
          <span class="absolute top-2 left-2 text-[9.5px] leading-3 font-semibold tracking-[0.08em] text-chalk">{{ take.label }}</span>
          <span
            v-if="take.id === 'take-03'"
            class="absolute top-[7px] right-[7px] grid size-[18px] place-items-center rounded-[9px] bg-lime"
          >
            <Check class="size-2.5 text-lime-ink" />
          </span>
          <span class="absolute bottom-2 left-[9px] text-[10.5px] leading-[14px] font-medium text-chalk">{{ take.time }}</span>
        </template>

        <template v-else>
          <img :src="take.image" alt="" class="absolute inset-0 size-full object-cover opacity-30">
          <div class="absolute inset-0" style="background-image: linear-gradient(180deg, #08090880 0%, #08090838 45%, #080908DB 100%)" />
          <span class="absolute top-2 left-2 text-[9.5px] leading-3 font-semibold tracking-[0.08em] text-ash">{{ take.label }}</span>
          <div class="absolute inset-x-0 top-7 flex flex-col items-center gap-1.5">
            <Loader2 class="size-[18px] animate-spin text-lime" />
            <span class="text-[11px] leading-[14px] font-medium text-chalk">Rendering {{ take.progress }}%</span>
          </div>
          <div class="absolute inset-x-2.5 bottom-2.5 h-[3px] rounded-full bg-[#F3F5EE29]">
            <div class="h-full rounded-full bg-lime" :style="{ width: `${take.progress}%` }" />
          </div>
        </template>
      </button>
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
