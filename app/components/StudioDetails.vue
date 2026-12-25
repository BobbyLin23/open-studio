<script setup lang="ts">
import { Copy, Download, Ellipsis, Heart, Loader2, RotateCw, Scissors, Trash2 } from '@lucide/vue'
import { RESOLUTION_LABEL, STUDIO_MODEL } from '~/data/openstudio'
import { useStudio } from '~/composables/useStudio'

const studio = useStudio()
const { activeTake, displayPrompt, displayAspectRatio, displayDuration, displayGenerateAudio } = studio

const recipeRows = computed(() => [
  { label: 'Preset', value: 'Slow Push' },
  { label: 'Model', value: STUDIO_MODEL.name },
  { label: 'Format', value: `${displayAspectRatio.value} · ${RESOLUTION_LABEL}` },
  { label: 'Length', value: `${displayDuration.value} seconds` },
  { label: 'Audio', value: displayGenerateAudio.value ? 'Native audio' : 'No audio' },
])

const promptTags = ['#hailuo-3', '#text-to-video']
const liked = computed(() => activeTake.value ? studio.isLiked(activeTake.value.id) : false)
const canDownload = computed(() => Boolean(activeTake.value?.videoUrl))
const canDelete = computed(() => Boolean(activeTake.value) && activeTake.value?.state !== 'rendering')
const canRecreate = computed(() => Boolean(activeTake.value?.videoUrl) && !studio.isGenerating.value)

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
            <DropdownMenuItem
              class="gap-2 rounded-lg px-2 py-1.5 text-[13px] text-chalk focus:bg-surface-2 focus:text-chalk"
              @select="studio.copyPrompt(displayPrompt)"
            >
              <Copy />
              Copy prompt
            </DropdownMenuItem>
            <DropdownMenuItem
              class="gap-2 rounded-lg px-2 py-1.5 text-[13px] text-chalk focus:bg-surface-2 focus:text-chalk"
              :disabled="!canDownload"
              @select="studio.downloadTake(activeTake)"
            >
              <Download />
              Download clip
            </DropdownMenuItem>
            <DropdownMenuSeparator class="my-1 bg-line" />
            <DropdownMenuItem
              variant="destructive"
              class="gap-2 rounded-lg px-2 py-1.5 text-[13px] focus:bg-[#FF6B57]/10 focus:text-coral"
              :disabled="!canDelete"
              @select="activeTake && studio.removeTake(activeTake.id)"
            >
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
      <p class="text-[13px] leading-5 text-chalk">{{ displayPrompt }}</p>
      <div class="mt-0.5 flex gap-1.5">
        <Badge
          v-for="tag in promptTags"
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
        v-for="row in recipeRows"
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
        :disabled="!canRecreate"
        @click="studio.recreateActive()"
      >
        <Loader2 v-if="studio.isGenerating.value" data-icon="inline-start" class="animate-spin" />
        <RotateCw v-else data-icon="inline-start" />
        {{ studio.isGenerating.value ? 'Rendering…' : 'Recreate' }}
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
          :disabled="!activeTake"
          :aria-pressed="liked"
          class="h-10 flex-1 gap-[7px] rounded-[11px] border-line bg-surface text-[12.5px] leading-4 font-medium text-chalk hover:bg-surface-2 hover:text-chalk dark:border-line dark:bg-surface dark:hover:bg-surface-2"
          @click="activeTake && studio.toggleLike(activeTake.id)"
        >
          <Heart data-icon="inline-start" :class="liked && 'fill-current text-coral'" />
          {{ liked ? 'Liked' : 'Like' }}
        </Button>
        <Button
          variant="outline"
          :disabled="!canDownload"
          class="h-10 flex-1 gap-[7px] rounded-[11px] border-line bg-surface text-[12.5px] leading-4 font-medium text-chalk hover:bg-surface-2 hover:text-chalk dark:border-line dark:bg-surface dark:hover:bg-surface-2"
          @click="studio.downloadTake(activeTake)"
        >
          <Download data-icon="inline-start" />
          Download
        </Button>
      </div>
    </div>

    <div class="min-h-4 flex-1" />

    <!-- Model info -->
    <div class="flex shrink-0 flex-col gap-[7px]">
      <div class="flex h-[30px] shrink-0 items-center justify-between gap-2 rounded-[9px] border border-line bg-surface px-2.5">
        <span class="shrink-0 text-[10px] leading-3 font-semibold tracking-[0.1em] text-ash">MODEL ID</span>
        <span class="truncate font-mono text-[11px] leading-4 text-ash">{{ STUDIO_MODEL.id }}</span>
      </div>
      <span class="text-[11.5px] leading-[17px] text-faint">Rendered through OpenRouter.</span>
    </div>
  </aside>
</template>
