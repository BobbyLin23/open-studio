<script setup lang="ts">
import {
  Aperture,
  Dices,
  Loader2,
  Pencil,
  RectangleHorizontal,
  RectangleVertical,
  SlidersHorizontal,
  Sparkles,
  Square,
  Volume2,
} from '@lucide/vue'
import {
  ASPECT_RATIOS,
  DURATION_OPTIONS,
  PROMPT_SUGGESTIONS,
  STUDIO_MODEL,
  type AspectRatio,
  type DurationOption,
} from '~/data/openstudio'
import { formatTime, useStudio } from '~/composables/useStudio'

const tab = ref('create')
const studio = useStudio()
const { prompt, generateAudio, isGenerating, renderingTake } = studio

const aspectIcons = {
  '16:9': RectangleHorizontal,
  '9:16': RectangleVertical,
  '1:1': Square,
} as const

const aspectModel = computed({
  get: () => studio.aspectRatio.value,
  set: (value: string) => {
    studio.aspectRatio.value = value as AspectRatio
  },
})

const lengthModel = computed({
  get: () => `${studio.duration.value}s`,
  set: (value: string) => {
    const parsed = Number.parseInt(value, 10)
    if ((DURATION_OPTIONS as readonly number[]).includes(parsed)) {
      studio.duration.value = parsed as DurationOption
    }
  },
})

const models = [
  { id: STUDIO_MODEL.id, name: STUDIO_MODEL.name, mode: STUDIO_MODEL.provider },
]
const model = ref(STUDIO_MODEL.id)
const selectedModel = computed(() => models.find(item => item.id === model.value) ?? models[0]!)

const suggestionIndex = ref(-1)
function applySuggestion(suggestion: (typeof PROMPT_SUGGESTIONS)[number]) {
  studio.prompt.value = suggestion.prompt
  suggestionIndex.value = PROMPT_SUGGESTIONS.findIndex(item => item.label === suggestion.label)
}
function surpriseMe() {
  suggestionIndex.value = (suggestionIndex.value + 1) % PROMPT_SUGGESTIONS.length
  studio.prompt.value = PROMPT_SUGGESTIONS[suggestionIndex.value]!.prompt
}

const promptLength = computed(() => prompt.value.length)
const elapsedLabel = computed(() => formatTime(renderingTake.value?.elapsedSeconds ?? 0))
</script>

<template>
  <aside class="flex w-[352px] shrink-0 flex-col gap-4 overflow-y-auto border-r border-line bg-panel px-5 pt-[18px] pb-5">
    <!-- Composer tabs -->
    <Tabs v-model="tab" class="shrink-0 gap-0">
      <TabsList class="h-8 w-full justify-start gap-[22px] rounded-none border-b border-line bg-transparent p-0 group-data-horizontal/tabs:h-8">
        <TabsTrigger
          value="create"
          class="h-8 flex-none gap-1.5 rounded-none border-0 bg-transparent px-0 text-sm leading-[18px] font-semibold text-ash shadow-none transition-none hover:text-chalk data-[state=active]:bg-transparent! data-[state=active]:text-chalk data-[state=active]:shadow-[inset_0_-2px_0_#D8FF3E]! dark:bg-transparent dark:text-ash dark:data-[state=active]:bg-transparent! dark:data-[state=active]:text-chalk"
        >
          <Sparkles class="fill-current" />
          Create video
        </TabsTrigger>
        <TabsTrigger
          value="edit"
          class="h-8 flex-none gap-1.5 rounded-none border-0 bg-transparent px-0 text-sm leading-[18px] font-medium text-ash shadow-none transition-none hover:text-chalk data-[state=active]:bg-transparent! data-[state=active]:text-chalk data-[state=active]:shadow-[inset_0_-2px_0_#D8FF3E]! dark:bg-transparent dark:text-ash dark:data-[state=active]:bg-transparent! dark:data-[state=active]:text-chalk"
          @click="navigateTo('/editor')"
        >
          <Pencil />
          Edit video
        </TabsTrigger>
      </TabsList>
    </Tabs>

    <!-- Active preset -->
    <div class="relative h-[116px] shrink-0 overflow-hidden rounded-2xl border border-line">
      <img src="/images/slow-push.jpg" alt="Slow Push preset" class="absolute inset-0 size-full object-cover object-center">
      <div class="absolute inset-0" style="background-image: linear-gradient(180deg, #0809081F 0%, #08090833 36%, #080908E6 100%)" />

      <span class="absolute top-3 left-3 flex h-6 items-center gap-1.5 rounded-full bg-[#0809088F] px-[9px]">
        <span class="size-[5px] shrink-0 rounded-[5px] bg-lime" />
        <span class="text-[10px] leading-3 font-semibold tracking-[0.1em] text-chalk">PRESET 01</span>
      </span>

      <NuxtLink
        to="/explore"
        class="absolute top-2.5 right-2.5 flex h-7 items-center gap-1.5 rounded-[9px] border border-[#F3F5EE33] bg-[#0809089E] px-2.5 text-xs leading-4 font-medium text-chalk transition-colors hover:bg-[#080908c0]"
      >
        <SlidersHorizontal class="size-3 shrink-0" />
        Change
      </NuxtLink>

      <div class="absolute bottom-[13px] left-3.5 flex flex-col gap-0.5">
        <span class="font-display text-[19px] leading-6 font-semibold tracking-[-0.025em] text-chalk">Slow Push</span>
        <span class="text-[11.5px] leading-[14px] text-[#D4D8CF]">Gentle dolly in · 24 fps feel</span>
      </div>
    </div>

    <!-- Prompt group -->
    <div class="flex shrink-0 flex-col gap-2">
      <div class="flex h-5 items-center justify-between">
        <span class="text-[13px] leading-4 font-semibold text-chalk">Prompt</span>
        <button
          type="button"
          class="flex items-center gap-[5px] text-xs leading-4 font-medium text-lime transition-opacity hover:opacity-80"
          @click="surpriseMe"
        >
          <Dices class="size-3 shrink-0" />
          Surprise me
        </button>
      </div>

      <div class="relative">
        <Textarea
          v-model="prompt"
          rows="4"
          maxlength="600"
          aria-label="Prompt"
          placeholder="Describe the shot you want to create..."
          class="h-[132px] resize-none rounded-[14px] border-line bg-surface px-3 pt-3 pb-6 text-[13px] leading-5 text-chalk focus-visible:border-line-strong focus-visible:ring-0 dark:bg-surface md:text-[13px]"
          style="field-sizing: fixed"
        />
        <span class="pointer-events-none absolute right-3 bottom-[9px] text-[10.5px] leading-[14px] text-faint">
          {{ promptLength }} / 600
        </span>
      </div>

      <div class="flex h-[26px] shrink-0 items-center gap-[5px]">
        <button
          v-for="suggestion in PROMPT_SUGGESTIONS"
          :key="suggestion.label"
          type="button"
          class="flex h-[26px] shrink-0 items-center rounded-full border border-line bg-surface px-2 text-[11.5px] leading-[14px] text-ash whitespace-pre transition-colors hover:border-line-strong hover:text-chalk"
          @click="applySuggestion(suggestion)"
        >
          {{ suggestion.label }}
        </button>
      </div>
    </div>

    <!-- Model selector -->
    <Select v-model="model">
      <SelectTrigger
        class="h-[52px] w-full gap-2.5 rounded-xl border-line bg-surface px-3 text-left dark:bg-surface dark:hover:bg-surface-2 data-placeholder:text-chalk"
      >
        <span class="grid size-[30px] shrink-0 place-items-center rounded-lg bg-[#252A21]">
          <Aperture class="size-4 shrink-0 text-lime" />
        </span>
        <span class="flex min-w-0 flex-1 flex-col gap-px">
          <span class="text-[10px] leading-3 font-semibold tracking-[0.09em] text-ash uppercase">Model</span>
          <span class="truncate text-[13.5px] leading-[18px] font-medium text-chalk">{{ selectedModel.name }}</span>
        </span>
        <span class="shrink-0 text-[11.5px] leading-[14px] text-ash">{{ selectedModel.mode }}</span>
      </SelectTrigger>
      <SelectContent position="popper" class="w-[--reka-select-trigger-width] rounded-xl border border-line bg-[#141712] p-1">
        <SelectGroup>
          <SelectItem
            v-for="item in models"
            :key="item.id"
            :value="item.id"
            class="rounded-lg py-1.5 text-chalk focus:bg-surface-2 focus:text-chalk"
          >
            <span class="flex items-center justify-between gap-6">
              <span class="text-[13px] font-medium">{{ item.name }}</span>
              <span class="text-[11.5px] text-ash">{{ item.mode }}</span>
            </span>
          </SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>

    <!-- Output settings -->
    <div class="flex shrink-0 gap-2.5">
      <div class="flex flex-1 flex-col gap-1.5">
        <span class="h-4 text-[11.5px] leading-[14px] font-medium text-ash">Aspect</span>
        <ToggleGroup
          v-model="aspectModel"
          type="single"
          class="grid h-10 w-full grid-cols-3 gap-0.5 rounded-[11px] border border-line bg-surface p-[3px]"
        >
          <ToggleGroupItem
            v-for="option in ASPECT_RATIOS"
            :key="option.value"
            :value="option.value"
            :aria-label="option.label"
            class="h-full min-w-0 rounded-lg px-0 text-ash hover:bg-[#232720] hover:text-chalk data-[state=on]:bg-[#2C3324]! data-[state=on]:text-lime!"
          >
            <component :is="aspectIcons[option.value]" />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div class="flex flex-1 flex-col gap-1.5">
        <span class="h-4 text-[11.5px] leading-[14px] font-medium text-ash">Length</span>
        <ToggleGroup
          v-model="lengthModel"
          type="single"
          class="grid h-10 w-full grid-cols-3 gap-0.5 rounded-[11px] border border-line bg-surface p-[3px]"
        >
          <ToggleGroupItem
            v-for="option in DURATION_OPTIONS"
            :key="option"
            :value="`${option}s`"
            class="h-full min-w-0 rounded-lg px-0 text-xs font-medium text-ash hover:bg-[#232720] hover:text-chalk data-[state=on]:bg-[#2C3324]! data-[state=on]:font-semibold data-[state=on]:text-lime!"
          >
            {{ option }}s
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>

    <!-- Audio setting -->
    <div class="flex h-7 shrink-0 items-center gap-[9px]">
      <Volume2 class="size-[15px] shrink-0 text-ash" />
      <span class="text-[13px] leading-4 font-medium text-chalk">Native audio</span>
      <span class="min-w-0 flex-1 truncate text-[11.5px] leading-[14px] text-faint">
        {{ generateAudio ? 'Synced audio' : 'Silent' }}
      </span>
      <Switch
        v-model="generateAudio"
        aria-label="Native audio"
        class="h-5! w-9! data-[state=checked]:bg-lime! data-[state=unchecked]:bg-[#2A2E27]! [&_[data-slot=switch-thumb]]:size-3.5! [&_[data-slot=switch-thumb]]:bg-lime-ink!"
      />
    </div>

    <!-- Generate button -->
    <Button
      class="h-[52px] w-full shrink-0 gap-2 rounded-[14px] bg-lime px-0 font-display text-[15.5px] leading-5 font-semibold tracking-[-0.01em] text-lime-ink hover:bg-lime/90"
      :disabled="isGenerating || !prompt.trim()"
      :aria-busy="isGenerating"
      @click="studio.generate()"
    >
      <Loader2 v-if="isGenerating" data-icon="inline-start" class="animate-spin" />
      <Sparkles v-else data-icon="inline-start" class="fill-current" />
      {{ isGenerating ? 'Generating video' : 'Generate video' }}
      <span class="flex h-6 items-center rounded-[7px] bg-lime-ink/15 px-2 text-[11.5px] leading-[14px] font-semibold">
        {{ isGenerating ? elapsedLabel : `${studio.duration.value}s` }}
      </span>
    </Button>

    <!-- Provider note -->
    <div class="flex items-center gap-[7px]">
      <span class="size-[5px] shrink-0 rounded-[5px] bg-lime" />
      <span class="text-[11.5px] leading-[14px] text-faint">Prompts are sent to OpenRouter.</span>
    </div>
  </aside>
</template>
