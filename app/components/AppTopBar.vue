<script setup lang="ts">
import { ChevronDown, Clapperboard, Folder, Globe, Plus } from '@lucide/vue'
import { cn } from 'cn'
import { useStudio } from '~/composables/useStudio'

const props = defineProps<{
  active: 'studio' | 'explore'
}>()

const navItems = [
  { id: 'studio', label: 'Studio', to: '/', icon: Clapperboard },
  { id: 'explore', label: 'Explore', to: '/explore', icon: Globe },
] as const

const isStudio = computed(() => props.active === 'studio')
const studio = useStudio()
const activeTakeLabel = computed(() => studio.activeTake.value ? `Take ${String(studio.activeTake.value.number).padStart(2, '0')}` : 'New take')
</script>

<template>
  <header class="flex h-14 w-full shrink-0 items-center border-b border-line bg-topbar px-5 text-xs leading-4 text-chalk">
    <AppLogo />

    <nav class="ml-6 flex items-center gap-1">
      <NuxtLink
        v-for="item in navItems"
        :key="item.id"
        :to="item.to"
        :class="cn(
          'flex h-[34px] items-center gap-[7px] rounded-[10px] px-3.5 text-[13px] leading-4 font-medium transition-colors',
          active === item.id ? 'bg-surface text-chalk' : 'text-ash hover:text-chalk',
        )"
      >
        <component :is="item.icon" class="size-3.5 shrink-0" />
        {{ item.label }}
      </NuxtLink>
    </nav>

    <span class="mx-[18px] h-[22px] w-px shrink-0 bg-line" />

    <div class="flex min-w-0 items-center gap-2 text-[13px] leading-4">
      <template v-if="isStudio">
        <Folder class="size-3.5 shrink-0 text-ash" />
        <span class="truncate text-ash">Untitled project</span>
        <span class="text-faint">/</span>
        <span class="truncate text-chalk">{{ activeTakeLabel }}</span>
        <ChevronDown class="size-3 shrink-0 text-ash" />
      </template>
      <template v-else>
        <Folder class="size-3.5 shrink-0 text-ash" />
        <span class="truncate text-ash">Preset library</span>
        <span class="text-faint">·</span>
        <span class="truncate text-ash">8 presets</span>
        <ChevronDown class="size-3 shrink-0 text-ash" />
      </template>
    </div>

    <div class="min-w-0 flex-1" />

    <div class="flex shrink-0 items-center gap-2.5">
      <span class="flex h-[30px] items-center gap-[7px] rounded-full border border-line px-[11px]">
        <span class="size-1.5 shrink-0 rounded-[3px] bg-lime" />
        <span class="text-xs leading-4 text-ash">OpenRouter</span>
      </span>

      <Button
        as-child
        variant="outline"
        class="h-9 gap-[7px] rounded-[10px] border-line bg-surface px-3.5 text-[13px] leading-4 font-medium text-chalk hover:bg-surface-2 hover:text-chalk dark:bg-surface dark:border-line dark:hover:bg-surface-2"
      >
        <NuxtLink to="/" @click="studio.startNewTake()">
          <Plus data-icon="inline-start" />
          New take
        </NuxtLink>
      </Button>

      <Avatar class="size-[34px]">
        <AvatarFallback class="bg-linear-to-br from-lime to-[#5E8E43] font-display text-[13px] leading-4 font-bold text-lime-ink">
          A
        </AvatarFallback>
      </Avatar>
    </div>
  </header>
</template>
