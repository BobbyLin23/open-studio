<script setup lang="ts">
import { AudioLines, RotateCcw } from '@lucide/vue'
import { cn } from 'cn'
import { FRAME_RATIOS, LOOKS } from '~/data/openstudio'

const trimIn = ref('00:00.6')
const trimOut = ref('00:07.4')
const frame = ref('16:9')
const motion = ref([64])
const easing = ref('ease-out')
const look = ref('original')
const audio = ref(true)

const easingOptions = [
  { id: 'ease-out', label: 'Ease out' },
  { id: 'ease-in', label: 'Ease in' },
  { id: 'linear', label: 'Linear' },
]
const selectedEasing = computed(() => easingOptions.find(option => option.id === easing.value) ?? easingOptions[0])
const selectedLook = computed(() => LOOKS.find(item => item.id === look.value) ?? LOOKS[0])
</script>

<template>
  <aside class="flex w-[312px] shrink-0 flex-col gap-3.5 overflow-y-auto border-l border-line bg-panel px-[18px] pt-[18px] pb-4">
    <!-- Header -->
    <div class="flex h-7 shrink-0 items-center justify-between">
      <span class="font-display text-[19px] leading-6 font-semibold tracking-[-0.025em] text-chalk">Inspector</span>
      <Badge
        variant="outline"
        class="h-6 rounded-full border-line bg-surface px-[9px] py-0 text-[11px] leading-[14px] font-normal text-ash"
      >
        Take 03
      </Badge>
    </div>

    <!-- Trim section -->
    <div class="flex shrink-0 flex-col gap-2.5 rounded-[14px] border border-[#2F3827] bg-[#141712] p-3">
      <div class="flex h-4 shrink-0 items-center justify-between">
        <span class="text-[10px] leading-3 font-semibold tracking-[0.1em] text-lime">TRIM</span>
        <span class="text-[11px] leading-[14px] text-ash">6.8s selected</span>
      </div>

      <div class="flex gap-2">
        <div class="flex min-w-0 flex-1 flex-col gap-[5px]">
          <Label for="trim-in" class="text-[10px] leading-3 font-semibold tracking-[0.08em] text-ash">IN</Label>
          <div class="relative">
            <Input
              id="trim-in"
              v-model="trimIn"
              readonly
              class="h-[34px] rounded-[9px] border-line bg-[#0C0E0C] px-[9px] pr-6 font-mono text-xs leading-4 text-chalk focus-visible:border-line-strong focus-visible:ring-0 md:text-xs dark:bg-[#0C0E0C]"
            />
            <span class="pointer-events-none absolute top-1/2 right-[9px] -translate-y-1/2 text-[10px] leading-3 text-faint">↤</span>
          </div>
        </div>

        <div class="flex min-w-0 flex-1 flex-col gap-[5px]">
          <Label for="trim-out" class="text-[10px] leading-3 font-semibold tracking-[0.08em] text-ash">OUT</Label>
          <div class="relative">
            <Input
              id="trim-out"
              v-model="trimOut"
              readonly
              class="h-[34px] rounded-[9px] border-line bg-[#0C0E0C] px-[9px] pr-6 font-mono text-xs leading-4 text-chalk focus-visible:border-line-strong focus-visible:ring-0 md:text-xs dark:bg-[#0C0E0C]"
            />
            <span class="pointer-events-none absolute top-1/2 right-[9px] -translate-y-1/2 text-[10px] leading-3 text-faint">↦</span>
          </div>
        </div>
      </div>

      <span class="text-[11px] leading-[14px] text-faint">Source 8.0s · trimmed 1.2s total</span>
    </div>

    <!-- Frame section -->
    <div class="flex shrink-0 flex-col gap-2">
      <div class="flex h-4 shrink-0 items-center justify-between">
        <span class="text-[10px] leading-3 font-semibold tracking-[0.1em] text-ash">FRAME</span>
        <span class="text-[11.5px] leading-[14px] text-faint">Crop: fill</span>
      </div>
      <ToggleGroup
        v-model="frame"
        type="single"
        class="grid h-[38px] w-full grid-cols-3 gap-1 rounded-[11px] border border-line bg-surface p-[3px]"
      >
        <ToggleGroupItem
          v-for="ratio in FRAME_RATIOS"
          :key="ratio"
          :value="ratio"
          class="h-full min-w-0 rounded-lg px-0 text-xs font-medium text-ash hover:bg-[#232720] hover:text-chalk data-[state=on]:bg-[#2C3324]! data-[state=on]:font-semibold! data-[state=on]:text-lime!"
        >
          {{ ratio }}
        </ToggleGroupItem>
      </ToggleGroup>
    </div>

    <!-- Motion section -->
    <div class="flex shrink-0 flex-col gap-2.5">
      <div class="flex h-4 shrink-0 items-center justify-between">
        <span class="text-[10px] leading-3 font-semibold tracking-[0.1em] text-ash">MOTION</span>
        <span class="text-[11.5px] leading-[14px] font-semibold text-lime">{{ motion[0] }}%</span>
      </div>
      <Slider
        v-model="motion"
        :max="100"
        :step="1"
        aria-label="Motion strength"
        class="py-1 [&_[data-slot=slider-range]]:bg-lime [&_[data-slot=slider-thumb]]:size-3.5 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-lime-ink [&_[data-slot=slider-thumb]]:border-ring [&_[data-slot=slider-thumb]]:bg-lime [&_[data-slot=slider-track]]:h-1 [&_[data-slot=slider-track]]:bg-[#2A2E27]"
      />
      <div class="flex h-7 shrink-0 items-center justify-between">
        <span class="text-xs leading-4 text-ash">Easing</span>
        <Select v-model="easing">
          <SelectTrigger
            class="h-7 w-fit gap-1.5 rounded-lg border-line bg-surface px-[9px] text-[11.5px] leading-[14px] font-normal text-chalk dark:bg-surface dark:hover:bg-surface-2 [&_svg]:size-2.5 [&_svg]:text-chalk"
          >
            <span>{{ selectedEasing.label }}</span>
          </SelectTrigger>
          <SelectContent position="popper" class="min-w-[120px] rounded-xl border border-line bg-[#141712] p-1">
            <SelectGroup>
              <SelectItem
                v-for="option in easingOptions"
                :key="option.id"
                :value="option.id"
                class="rounded-lg py-1.5 pl-7 text-[12px] text-chalk focus:bg-surface-2 focus:text-chalk"
              >
                {{ option.label }}
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </div>

    <!-- Look section -->
    <div class="flex shrink-0 flex-col gap-2">
      <div class="flex h-4 shrink-0 items-center justify-between">
        <span class="text-[10px] leading-3 font-semibold tracking-[0.1em] text-ash">LOOK</span>
        <span class="text-[11.5px] leading-[14px] text-faint">{{ selectedLook.label }}</span>
      </div>
      <ToggleGroup
        v-model="look"
        type="single"
        class="grid w-full grid-cols-4 gap-1.5 rounded-none"
      >
        <ToggleGroupItem
          v-for="item in LOOKS"
          :key="item.id"
          :value="item.id"
          class="flex h-auto min-w-0 flex-col items-center gap-[5px] rounded-none bg-transparent p-0 hover:bg-transparent data-[state=on]:bg-transparent! aria-pressed:bg-transparent! hover:text-chalk"
        >
          <span
            :class="cn(
              'h-[34px] w-full shrink-0 rounded-[9px]',
              look === item.id ? 'border-2 border-lime' : 'border border-line',
            )"
            :style="{ backgroundImage: item.swatch }"
          />
          <span
            :class="cn(
              'text-[10.5px] leading-[14px]',
              look === item.id ? 'font-semibold text-chalk' : 'text-ash',
            )"
          >
            {{ item.label }}
          </span>
        </ToggleGroupItem>
      </ToggleGroup>
    </div>

    <!-- Audio section -->
    <div class="flex h-[42px] shrink-0 items-center gap-2.5">
      <span class="grid size-8 shrink-0 place-items-center rounded-[9px] border border-line bg-surface">
        <AudioLines class="size-3.5 text-ash" />
      </span>
      <div class="flex min-w-0 flex-1 flex-col gap-0.5">
        <span class="text-[12.5px] leading-4 font-medium text-chalk">Ambient bed</span>
        <span class="text-[11px] leading-[14px] text-faint">Synced to the trim</span>
      </div>
      <Switch
        v-model="audio"
        aria-label="Ambient bed"
        class="h-5! w-9! data-[state=checked]:bg-lime! data-[state=unchecked]:bg-[#2A2E27]! [&_[data-slot=switch-thumb]]:size-3.5! [&_[data-slot=switch-thumb]]:bg-lime-ink!"
      />
    </div>

    <div class="min-h-2 flex-1" />

    <!-- Footer -->
    <div class="flex h-7 shrink-0 items-center justify-between border-t border-line pt-3">
      <button
        type="button"
        class="flex items-center gap-[7px] text-xs leading-4 text-ash transition-colors hover:text-chalk"
      >
        <RotateCcw class="size-[13px] shrink-0" />
        Reset changes
      </button>
      <span class="text-[11.5px] leading-[14px] text-faint">Original kept</span>
    </div>
  </aside>
</template>
