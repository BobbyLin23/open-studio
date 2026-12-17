<script setup lang="ts">
import { Check, Play } from '@lucide/vue'
import { cn } from 'cn'
import type { Preset } from '~/data/openstudio'

defineProps<{
  preset: Preset
}>()
</script>

<template>
  <article
    :class="cn(
      'relative h-[392px] min-w-0 overflow-hidden rounded-[20px] border bg-surface',
      preset.active ? 'border-2 border-lime shadow-[0_0_0_4px_#D8FF3E14]' : 'border-line',
    )"
  >
    <img
      :src="preset.image"
      :alt="preset.name"
      class="absolute inset-0 size-full object-cover"
      :style="{ objectPosition: preset.position }"
    >
    <div class="absolute inset-0" :style="{ backgroundImage: preset.overlay }" />

    <!-- Status badge -->
    <template v-if="preset.badge">
      <span
        v-if="preset.badge.variant === 'in-use'"
        class="absolute top-[13px] left-[13px] flex h-[26px] items-center gap-[5px] rounded-full bg-lime px-2.5"
      >
        <Check class="size-2.5 text-lime-ink" />
        <span class="text-[10px] leading-3 font-bold tracking-[0.08em] text-lime-ink">{{ preset.badge.label }}</span>
      </span>
      <span
        v-else-if="preset.badge.variant === 'hot'"
        class="absolute top-3.5 left-3.5 flex h-6 items-center rounded-full bg-coral px-[9px]"
      >
        <span class="text-[10px] leading-3 font-bold tracking-[0.09em] text-[#1C0A06]">{{ preset.badge.label }}</span>
      </span>
      <span
        v-else-if="preset.badge.variant === 'new'"
        class="absolute top-3.5 left-3.5 flex h-6 items-center rounded-full bg-lime px-[9px]"
      >
        <span class="text-[10px] leading-3 font-bold tracking-[0.09em] text-lime-ink">{{ preset.badge.label }}</span>
      </span>
      <span
        v-else
        class="absolute top-3.5 left-3.5 flex h-6 items-center rounded-full border border-[#F3F5EE2E] bg-[#0809088F] px-[9px] backdrop-blur-md"
      >
        <span class="text-[10px] leading-3 font-bold tracking-[0.09em] text-chalk">{{ preset.badge.label }}</span>
      </span>
    </template>

    <!-- Play -->
    <Button
      variant="ghost"
      size="icon"
      :aria-label="`Preview ${preset.name}`"
      class="absolute top-3.5 right-3.5 size-9 rounded-[18px] border border-[#F3F5EE2E] bg-[#08090880] text-chalk backdrop-blur-md hover:bg-[#080908a0] hover:text-chalk dark:hover:bg-[#080908a0]"
    >
      <Play class="fill-current" />
    </Button>

    <!-- Meta -->
    <div class="absolute inset-x-[18px] bottom-[17px] flex flex-col gap-1">
      <span
        class="text-[10.5px] leading-[14px] font-semibold tracking-[0.1em]"
        :style="{ color: preset.eyebrowColor ?? '#D7DCD1' }"
      >
        {{ preset.category.toUpperCase() }} · {{ preset.duration }}
      </span>
      <span class="font-display text-2xl leading-[30px] font-semibold tracking-[-0.025em] text-chalk">
        {{ preset.name }}
      </span>
      <span
        class="text-[12.5px] leading-[18px]"
        :style="{ color: preset.descriptionColor ?? '#C7CCC2' }"
      >
        {{ preset.description }}
      </span>
    </div>
  </article>
</template>
