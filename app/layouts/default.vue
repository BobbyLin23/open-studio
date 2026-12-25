<script setup lang="ts">
const route = useRoute()
const active = computed<'studio' | 'explore'>(() => (route.path.startsWith('/explore') ? 'explore' : 'studio'))
</script>

<template>
  <div class="flex min-h-screen flex-col bg-void font-sans text-chalk antialiased">
    <AppTopBar :active="active" />
    <main class="flex min-h-0 flex-1 flex-col">
      <slot />
    </main>
    <Toaster theme="dark" />
  </div>
</template>
