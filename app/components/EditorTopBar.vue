<script setup lang="ts">
import { ChevronLeft, Download, MonitorPlay } from '@lucide/vue'
</script>

<template>
  <header class="flex h-14 w-full shrink-0 items-center bg-topbar px-5 text-xs leading-4 text-chalk">
    <AppLogo />

    <span class="mx-4 h-[22px] w-px shrink-0 bg-line" />

    <NuxtLink
      to="/"
      class="flex h-[34px] items-center gap-2 rounded-[10px] px-3 text-[13px] leading-4 font-medium text-ash transition-colors hover:text-chalk"
    >
      <ChevronLeft class="size-3.5 shrink-0" />
      Back to studio
    </NuxtLink>

    <span class="mx-3.5 h-[22px] w-px shrink-0 bg-line" />

    <div class="flex min-w-0 items-center gap-2 text-[13px] leading-4">
      <span class="truncate text-faint">Untitled project</span>
      <span class="text-faint">/</span>
      <span class="truncate font-medium text-chalk">Take 03</span>
      <span class="ml-2 flex items-center gap-1.5">
        <span class="size-[5px] shrink-0 rounded-[5px] bg-lime" />
        <span class="text-xs leading-4 text-ash">Draft saved</span>
      </span>
    </div>

    <div class="min-w-0 flex-1" />

    <div class="flex shrink-0 items-center gap-2.5">
      <span class="flex h-8 items-center gap-[7px] rounded-[9px] border border-line bg-surface px-[11px]">
        <MonitorPlay class="size-[13px] shrink-0 text-ash" />
        <span class="text-[12.5px] leading-4 text-ash">16:9 · 1080p</span>
      </span>

      <Button class="h-9 gap-2 rounded-[10px] bg-lime px-[15px] font-sans text-[13.5px] leading-[18px] font-semibold text-lime-ink hover:bg-lime/90">
        <Download data-icon="inline-start" />
        Export
      </Button>

      <Avatar class="size-[34px]">
        <AvatarFallback class="bg-linear-to-br from-lime to-[#5E8E43] font-display text-[13px] leading-4 font-bold text-lime-ink">
          A
        </AvatarFallback>
      </Avatar>
    </div>
  </header>
</template>
