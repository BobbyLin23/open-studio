<script setup lang="ts">
import { AudioLines, Contrast, Crop, Frame, MoveRight, Trash2 } from '@lucide/vue'
import { cn } from 'cn'
import { EDITOR_TOOLS } from '~/data/openstudio'

const activeTool = ref('trim')

const toolIcons = {
  trim: Crop,
  frame: Frame,
  motion: MoveRight,
  look: Contrast,
  audio: AudioLines,
} as const
</script>

<template>
  <aside class="flex w-[68px] shrink-0 flex-col items-center gap-2 border-r border-line bg-panel py-3.5">
    <button
      v-for="tool in EDITOR_TOOLS"
      :key="tool.id"
      type="button"
      :aria-pressed="activeTool === tool.id"
      :class="cn(
        'flex h-[54px] w-[50px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl border transition-colors',
        activeTool === tool.id
          ? 'border-[#3A4529] bg-[#20261B] text-lime'
          : 'border-transparent text-ash hover:bg-surface/60 hover:text-chalk',
      )"
      @click="activeTool = tool.id"
    >
      <component :is="toolIcons[tool.id]" :size="17" />
      <span class="text-[10px] leading-3" :class="activeTool === tool.id ? 'font-semibold' : 'font-medium'">
        {{ tool.label }}
      </span>
    </button>

    <div class="min-h-4 flex-1" />
    <div class="h-px w-[34px] shrink-0 bg-line" />

    <Button
      variant="ghost"
      size="icon"
      aria-label="Delete clip"
      class="size-[42px] rounded-[11px] text-faint hover:bg-surface hover:text-ash dark:hover:bg-surface"
    >
      <Trash2 />
    </Button>
  </aside>
</template>
