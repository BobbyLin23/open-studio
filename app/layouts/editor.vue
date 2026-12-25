<template>
  <div class="flex min-h-screen flex-col bg-void font-sans text-chalk antialiased">
    <EditorTopBar />
    <main class="flex min-h-0 flex-1 flex-col">
      <slot />
    </main>
    <Toaster theme="dark" />
  </div>
</template>
