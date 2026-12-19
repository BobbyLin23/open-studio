<script setup lang="ts">
import { Copy, Download, Ellipsis, Heart, RotateCw, Scissors, Trash2 } from '@lucide/vue'
import { PROMPT_TAGS, PROMPT_TEXT, RECIPE_ROWS } from '~/data/openstudio'

function openEditor() {
  navigateTo('/editor')
}
</script>

<template>
  <aside class="flex w-[292px] shrink-0 flex-col gap-4 overflow-y-auto border-l border-line bg-panel px-5 pt-[22px] pb-5">
    <!-- Details header -->
    <div class="flex h-7 shrink-0 items-center justify-between">
      <span class="font-display text-[19px] leading-6 font-semibold tracking-[-0.025em] text-chalk">Details</span>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="More actions"
            class="size-7 rounded-[9px] border-line bg-surface text-ash hover:bg-surface-2 hover:text-chalk dark:border-line dark:bg-surface dark:hover:bg-surface-2"
          >
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-44 rounded-xl border border-line bg-[#141712] p-1">
          <DropdownMenuGroup>
            <DropdownMenuItem class="gap-2 rounded-lg px-2 py-1.5 text-[13px] text-chalk focus:bg-surface-2 focus:text-chalk">
              <Copy />
              Copy prompt
            </DropdownMenuItem>
            <DropdownMenuItem class="gap-2 rounded-lg px-2 py-1.5 text-[13px] text-chalk focus:bg-surface-2 focus:text-chalk">
              <Download />
              Download clip
            </DropdownMenuItem>
            <DropdownMenuSeparator class="my-1 bg-line" />
            <DropdownMenuItem variant="destructive" class="gap-2 rounded-lg px-2 py-1.5 text-[13px] focus:bg-[#FF6B57]/10 focus:text-coral">
              <Trash2 />
              Delete take
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>

    <!-- Prompt details -->
    <div class="flex shrink-0 flex-col gap-2">
      <span class="text-[10px] leading-3 font-semibold tracking-[0.1em] text-ash">PROMPT</span>
      <p class="text-[13px] leading-5 text-chalk">{{ PROMPT_TEXT }}</p>
      <div class="mt-0.5 flex gap-1.5">
        <Badge
          v-for="tag in PROMPT_TAGS"
          :key="tag"
          variant="outline"
          class="h-6 rounded-full border-line bg-surface px-[9px] py-0 text-[11px] leading-[14px] font-normal text-ash"
        >
          {{ tag }}
        </Badge>
      </div>
    </div>

    <Separator class="h-px shrink-0 bg-line" />

    <!-- Recipe -->
    <div class="flex shrink-0 flex-col gap-0.5">
      <span class="mb-1.5 text-[10px] leading-3 font-semibold tracking-[0.1em] text-ash">RECIPE</span>
      <div
        v-for="row in RECIPE_ROWS"
        :key="row.label"
        class="flex h-[34px] shrink-0 items-center justify-between"
      >
        <span class="text-[12.5px] leading-4 text-ash">{{ row.label }}</span>
        <span class="flex items-center gap-1.5 text-[12.5px] leading-4 font-medium text-chalk">
          <span v-if="row.label === 'Preset'" class="size-[5px] shrink-0 rounded-[5px] bg-lime" />
          {{ row.value }}
        </span>
      </div>
    </div>

    <Separator class="shrink-0 bg-line" />

    <!-- Take actions -->
    <div class="flex shrink-0 flex-col gap-[9px]">
      <Button
        class="h-[46px] w-full gap-2 rounded-xl bg-lime font-display text-[14.5px] leading-[18px] font-semibold tracking-[-0.01em] text-lime-ink hover:bg-lime/90"
      >
        <RotateCw data-icon="inline-start" />
        Recreate
      </Button>

      <Button
        variant="outline"
        class="h-11 w-full gap-2 rounded-xl border-line bg-surface text-[13.5px] leading-[18px] font-semibold text-chalk hover:bg-surface-2 hover:text-chalk dark:border-line dark:bg-surface dark:hover:bg-surface-2"
        @click="openEditor"
      >
        <Scissors data-icon="inline-start" />
        Edit clip
      </Button>

      <div class="flex gap-[9px]">
        <Button
          variant="outline"
          class="h-10 flex-1 gap-[7px] rounded-[11px] border-line bg-surface text-[12.5px] leading-4 font-medium text-chalk hover:bg-surface-2 hover:text-chalk dark:border-line dark:bg-surface dark:hover:bg-surface-2"
        >
          <Heart data-icon="inline-start" />
          Like
        </Button>
        <Button
          variant="outline"
          class="h-10 flex-1 gap-[7px] rounded-[11px] border-line bg-surface text-[12.5px] leading-4 font-medium text-chalk hover:bg-surface-2 hover:text-chalk dark:border-line dark:bg-surface dark:hover:bg-surface-2"
        >
          <Download data-icon="inline-start" />
          Download
        </Button>
      </div>
    </div>

    <div class="min-h-4 flex-1" />

    <!-- Seed -->
    <div class="flex shrink-0 flex-col gap-[7px]">
      <div class="flex h-[30px] shrink-0 items-center justify-between rounded-[9px] border border-line bg-surface px-2.5">
        <span class="text-[10px] leading-3 font-semibold tracking-[0.1em] text-ash">SEED</span>
        <span class="font-mono text-xs leading-4 text-ash">481209</span>
      </div>
      <span class="text-[11.5px] leading-[17px] text-faint">Stored in this browser only. Clear site data to remove it.</span>
    </div>
  </aside>
</template>
