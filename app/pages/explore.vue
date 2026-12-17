<script setup lang="ts">
import { Search } from '@lucide/vue'
import { PRESET_CATEGORIES, PRESETS } from '~/data/openstudio'

const category = ref('All')
const sort = ref('featured')
const query = ref('')

const sortOptions = [
  { id: 'featured', label: 'Featured' },
  { id: 'newest', label: 'Newest' },
  { id: 'az', label: 'A–Z' },
]
</script>

<template>
  <div class="flex w-full flex-col gap-[18px] px-8 pt-7 pb-[30px]">
    <!-- Hero -->
    <div class="flex h-[84px] shrink-0 items-end justify-between">
      <div class="flex flex-col gap-1.5">
        <div class="flex h-4 items-center gap-2">
          <span class="size-1.5 shrink-0 rounded-[6px] bg-lime" />
          <span class="text-[11px] leading-[14px] font-semibold tracking-[0.12em] text-ash">EXPLORE / MOTION LIBRARY</span>
        </div>
        <h1 class="font-display text-[52px] leading-[54px] font-semibold tracking-[-0.045em] text-chalk">
          Find your next shot.
        </h1>
      </div>

      <div class="flex flex-col items-end gap-2">
        <div class="relative w-[330px]">
          <Search class="pointer-events-none absolute top-1/2 left-3 size-[15px] -translate-y-1/2 text-ash" />
          <Input
            v-model="query"
            type="search"
            aria-label="Search presets"
            placeholder="Search motion, mood, use case..."
            class="h-11 rounded-xl border-line bg-surface pr-[58px] pl-[37px] text-[13px] leading-4 text-chalk placeholder:text-faint focus-visible:border-line-strong focus-visible:ring-0 md:text-[13px] dark:bg-surface"
          />
          <kbd class="pointer-events-none absolute top-1/2 right-3 flex h-[22px] -translate-y-1/2 items-center rounded-md border border-line bg-[#232620] px-1.5 font-sans text-[10.5px] leading-[14px] text-ash">
            ⌘K
          </kbd>
        </div>
        <span class="text-xs leading-4 text-faint">8 curated presets · built for 5–12 second clips</span>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex h-9 shrink-0 items-center justify-between">
      <ToggleGroup
        v-model="category"
        type="single"
        class="flex w-fit items-center gap-2 rounded-none"
      >
        <ToggleGroupItem
          v-for="item in PRESET_CATEGORIES"
          :key="item"
          :value="item"
          class="h-9 rounded-full border border-line bg-surface px-4 text-[13px] leading-4 font-medium text-ash hover:bg-surface-2 hover:text-chalk data-[state=on]:border-transparent! data-[state=on]:bg-chalk! data-[state=on]:font-semibold! data-[state=on]:text-[#0B0C0A]!"
        >
          {{ item }}
        </ToggleGroupItem>
      </ToggleGroup>

      <div class="flex items-center gap-3">
        <span class="text-[12.5px] leading-4 text-faint">8 presets</span>
        <Select v-model="sort">
          <SelectTrigger
            class="h-9 w-fit gap-2 rounded-[10px] border-line bg-surface px-[13px] text-[12.5px] leading-4 font-medium text-chalk dark:bg-surface dark:hover:bg-surface-2 [&_svg]:size-3 [&_svg]:text-chalk"
          >
            <span>{{ sortOptions.find(option => option.id === sort)?.label }}</span>
          </SelectTrigger>
          <SelectContent position="popper" class="min-w-[140px] rounded-xl border border-line bg-[#141712] p-1">
            <SelectGroup>
              <SelectItem
                v-for="option in sortOptions"
                :key="option.id"
                :value="option.id"
                class="rounded-lg py-1.5 pl-7 text-[12.5px] text-chalk focus:bg-surface-2 focus:text-chalk"
              >
                {{ option.label }}
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </div>

    <!-- Preset grid -->
    <div class="grid grid-cols-4 gap-4">
      <PresetCard v-for="preset in PRESETS" :key="preset.id" :preset="preset" />
    </div>
  </div>
</template>
