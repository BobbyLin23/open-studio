<script setup lang="ts">
import { Minus, Play, Plus, Volume2 } from '@lucide/vue'
import { TIMELINE_MARKS } from '~/data/openstudio'

const waveHeights = [
  5, 9, 13, 7, 11, 18, 8, 15, 6, 12, 20, 10, 14, 7, 16, 9, 18, 11, 6, 13,
  8, 17, 12, 7, 15, 10, 14, 8, 19, 11, 7, 13, 9, 16, 6, 12, 18, 9, 14, 7,
  11, 17, 8, 13, 10, 15, 7, 12, 19, 9, 14, 6, 11, 16, 8, 10,
]
</script>

<template>
  <section class="flex h-[160px] w-full shrink-0 flex-col border-t border-line bg-panel px-5">
    <!-- Timeline header -->
    <div class="flex h-[38px] shrink-0 items-center">
      <div class="w-[104px] shrink-0 text-[10px] leading-3 font-semibold tracking-[0.1em] text-ash">TIMELINE</div>

      <div class="flex flex-1 items-center gap-2.5">
        <button
          type="button"
          aria-label="Play timeline"
          class="grid size-6 shrink-0 place-items-center rounded-[7px] border border-line bg-surface text-chalk transition-colors hover:bg-surface-2"
        >
          <Play class="size-2.5 fill-current" />
        </button>
        <span class="font-mono text-[12.5px] leading-4 font-medium whitespace-pre text-chalk">
          00:02.4 <span class="text-faint">/ 00:06.8</span>
        </span>
        <span class="h-4 w-px shrink-0 bg-line" />
        <span class="text-[11.5px] leading-[14px] text-faint">Trimmed 6.8s of 8.0s</span>

        <div class="min-w-0 flex-1" />

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Zoom out"
            class="grid size-6 shrink-0 place-items-center rounded-[7px] border border-line bg-surface text-ash transition-colors hover:bg-surface-2 hover:text-chalk"
          >
            <Minus class="size-3" />
          </button>
          <span class="w-8 shrink-0 text-center text-[11.5px] leading-[14px] text-ash">Fit</span>
          <button
            type="button"
            aria-label="Zoom in"
            class="grid size-6 shrink-0 place-items-center rounded-[7px] border border-line bg-surface text-ash transition-colors hover:bg-surface-2 hover:text-chalk"
          >
            <Plus class="size-3" />
          </button>
        </div>
      </div>
    </div>

    <!-- Timeline body -->
    <div class="flex h-[122px] shrink-0 w-full">
      <!-- Track labels -->
      <div class="flex w-[104px] shrink-0 flex-col">
        <div class="h-5 shrink-0" />
        <div class="flex h-16 shrink-0 flex-col justify-center gap-0.5">
          <span class="text-[12.5px] leading-4 font-semibold text-chalk">Video</span>
          <span class="text-[10.5px] leading-[14px] text-ash">Take 03 · 8.0s</span>
        </div>
        <div class="flex h-[38px] shrink-0 items-center gap-1.5">
          <Volume2 class="size-[13px] shrink-0 text-ash" />
          <span class="text-xs leading-4 text-ash">Audio</span>
        </div>
      </div>

      <!-- Lanes -->
      <div class="relative h-[122px] min-w-0 flex-1">
        <!-- Ruler -->
        <div class="flex h-5 w-full items-start justify-between">
          <span
            v-for="(mark, index) in TIMELINE_MARKS"
            :key="mark"
            class="text-[10px] leading-[14px]"
            :class="index === 0 || index === TIMELINE_MARKS.length - 1 ? 'text-ash' : 'text-faint'"
          >
            {{ mark }}
          </span>
        </div>

        <!-- Video lane -->
        <div class="relative h-16 rounded-xl border border-[#1D201C] bg-[#101210]">
          <div class="absolute inset-x-[7.5%] top-1 bottom-1 overflow-hidden rounded-xl border-2 border-lime bg-stage shadow-[0_0_0_3px_#D8FF3E14]">
            <img src="/images/slow-push.jpg" alt="" class="absolute inset-0 size-full object-cover object-[50%_27%]">
            <div class="absolute inset-0" style="background-image: linear-gradient(180deg, #08090866 0%, #08090805 48%, #0809089E 100%)" />

            <div class="absolute top-[7px] left-3 flex items-center gap-1.5">
              <span class="size-[5px] shrink-0 rounded-[5px] bg-lime" />
              <span class="text-[9.5px] leading-3 font-semibold tracking-[0.09em] text-chalk">TAKE 03 · SLOW PUSH</span>
            </div>
            <span class="absolute right-[13px] bottom-1.5 text-[10px] leading-3 font-semibold text-chalk">6.8s</span>

            <!-- Trim handles -->
            <div class="absolute inset-y-0 left-0 flex w-[11px] items-center justify-center gap-0.5 bg-lime">
              <span class="h-3.5 w-0.5 shrink-0 rounded-[1px] bg-lime-ink" />
              <span class="h-3.5 w-0.5 shrink-0 rounded-[1px] bg-lime-ink" />
            </div>
            <div class="absolute inset-y-0 right-0 flex w-[11px] items-center justify-center gap-0.5 bg-lime">
              <span class="h-3.5 w-0.5 shrink-0 rounded-[1px] bg-lime-ink" />
              <span class="h-3.5 w-0.5 shrink-0 rounded-[1px] bg-lime-ink" />
            </div>
          </div>
        </div>

        <!-- Audio lane -->
        <div class="relative mt-0.5 h-[38px]">
          <div class="absolute inset-x-[7.5%] top-1 bottom-0.5 flex items-center gap-2.5 overflow-hidden rounded-[9px] border border-[#2F3E26] bg-[#151C13] px-3">
            <svg viewBox="0 0 1120 22" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" class="h-[22px] w-full flex-1">
              <line
                v-for="(height, index) in waveHeights"
                :key="index"
                :x1="6 + index * 20"
                :x2="6 + index * 20"
                :y1="11 - height / 2"
                :y2="11 + height / 2"
                stroke="rgb(216 255 62 / 58%)"
                stroke-width="2.4"
                stroke-linecap="round"
              />
            </svg>
            <span class="shrink-0 text-[10.5px] leading-[14px] text-[#AAB59F]">Ambient bed</span>
          </div>
        </div>

        <!-- Playhead -->
        <div class="absolute top-0 bottom-0 left-[30%] z-10 w-0.5 bg-lime">
          <div class="absolute top-0 -left-[5px] size-3 rounded-full border-2 border-lime-ink bg-lime" />
        </div>
      </div>
    </div>
  </section>
</template>
