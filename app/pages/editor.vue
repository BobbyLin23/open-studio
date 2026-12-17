<script setup lang="ts">
definePageMeta({
  layout: 'editor',
})
</script>

<template>
  <div class="flex h-[calc(100vh-56px)] min-h-[844px] w-full flex-col overflow-hidden">
    <div class="flex min-h-0 flex-1">
      <EditorToolRail />
      <EditorStage />
      <EditorInspector />
    </div>
    <EditorTimeline />
  </div>
</template>
