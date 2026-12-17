<script setup lang="ts">
import { AlignLeft, ChevronDown, Info, Play, Ruler, Volume2 } from '@lucide/vue'

const progress = ref([35])
const fit = ref('fit')

const fitOptions = [
  { id: 'fit', label: 'Fit' },
  { id: 'fill', label: 'Fill' },
  { id: 'actual', label: '100%' },
]
</script>

<template>
  <section class="flex min-w-0 flex-1 flex-col items-center gap-3 overflow-y-auto bg-void px-[26px] pt-[18px] pb-4">
    <!-- Preview header -->
    <div class="flex h-6 w-full shrink-0 items-center justify-between">
      <div class="flex items-center gap-2">
        <span class="size-1.5 shrink-0 rounded-[6px] bg-lime" />
        <span class="text-[12.5px] leading-4 font-semibold text-chalk">Preview</span>
        <span class="ml-1 text-[12.5px] leading-4 text-faint">Scene 01 · 1 clip · 1 audio track</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-[11.5px] leading-[14px] text-faint">Showing trimmed region</span>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button
              variant="outline"
              class="h-[26px] gap-1.5 rounded-lg border-line bg-surface px-[9px] text-[11.5px] leading-[14px] font-normal text-ash hover:bg-surface-2 hover:text-chalk dark:border-line dark:bg-surface dark:hover:bg-surface-2"
            >
              {{ fitOptions.find(option => option.id === fit)?.label }}
              <ChevronDown data-icon="inline-end" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" class="w-28 rounded-xl border border-line bg-[#141712] p-1">
            <DropdownMenuGroup>
              <DropdownMenuItem
                v-for="option in fitOptions"
                :key="option.id"
                class="rounded-lg px-2 py-1.5 text-[12.5px] text-chalk focus:bg-surface-2 focus:text-chalk"
                @select="fit = option.id"
              >
                {{ option.label }}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>

    <!-- Preview -->
    <div class="relative h-[540px] w-full max-w-[960px] shrink-0 overflow-hidden rounded-[18px] border border-line bg-stage">
      <img src="/images/slow-push.jpg" alt="Editor preview" class="absolute inset-0 size-full object-cover object-[50%_28%]">
      <div class="absolute inset-0" style="background-image: linear-gradient(180deg, #08090880 0%, #08090805 22%, #08090805 62%, #080908E0 100%)" />

      <div class="absolute top-4 left-4 flex items-center gap-2">
        <span class="flex h-7 items-center gap-[7px] rounded-full border border-[#F3F5EE29] bg-[#08090894] px-[11px] backdrop-blur-md">
          <span class="size-[5px] shrink-0 rounded-[5px] bg-lime" />
          <span class="text-[10.5px] leading-[14px] font-semibold tracking-[0.09em] text-chalk">16:9 · 1080P</span>
        </span>
        <span class="flex h-7 items-center gap-[7px] rounded-full border border-[#F3F5EE29] bg-[#08090894] px-[11px] backdrop-blur-md">
          <AlignLeft class="size-[11px] shrink-0 text-chalk" />
          <span class="text-[10.5px] leading-[14px] font-semibold tracking-[0.09em] text-chalk">SLOW PUSH</span>
        </span>
      </div>

      <div class="absolute top-4 right-4 flex items-center gap-2">
        <button
          type="button"
          class="flex h-[30px] items-center gap-1.5 rounded-[9px] border border-[#F3F5EE29] bg-[#08090894] px-2.5 text-[11.5px] leading-[14px] text-chalk backdrop-blur-md transition-colors hover:bg-[#080908b0]"
        >
          <Ruler class="size-3 shrink-0" />
          Guides off
        </button>
      </div>

      <div class="absolute inset-x-[18px] bottom-4 flex h-[42px] items-center gap-3">
        <button
          type="button"
          aria-label="Play preview"
          class="grid size-10 shrink-0 place-items-center rounded-full bg-lime text-lime-ink transition-transform hover:scale-[1.03]"
        >
          <Play class="size-3.5 fill-current" />
        </button>
        <span class="w-[112px] shrink-0 text-[12.5px] leading-4 font-medium whitespace-pre text-chalk">
          0:02.4 <span class="text-[#B6BBB2]">/ 0:06.8</span>
        </span>
        <Slider
          v-model="progress"
          :max="100"
          :step="1"
          aria-label="Preview position"
          class="flex-1 [&_[data-slot=slider-range]]:bg-lime [&_[data-slot=slider-thumb]]:size-2.5 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-lime-ink [&_[data-slot=slider-thumb]]:border-ring [&_[data-slot=slider-thumb]]:bg-lime [&_[data-slot=slider-track]]:h-1 [&_[data-slot=slider-track]]:bg-white/24"
        />
        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle preview audio"
          class="size-8 shrink-0 rounded-[9px] border border-[#F3F5EE24] bg-[#08090880] text-chalk hover:bg-[#080908b0] hover:text-chalk dark:hover:bg-[#080908b0]"
        >
          <Volume2 />
        </Button>
      </div>
    </div>

    <!-- Preview footer -->
    <div class="flex h-[22px] w-full shrink-0 items-center justify-between">
      <div class="flex items-center gap-[7px]">
        <Info class="size-[13px] shrink-0 text-faint" />
        <span class="text-[11.5px] leading-[14px] text-faint">
          Drag the lime handles on the timeline to trim. Your original take stays untouched.
        </span>
      </div>
      <div class="flex items-center gap-1.5">
        <span class="size-[5px] shrink-0 rounded-[5px] bg-lime" />
        <span class="text-[11.5px] leading-[14px] text-faint">Edits saved locally</span>
      </div>
    </div>
  </section>
</template>
