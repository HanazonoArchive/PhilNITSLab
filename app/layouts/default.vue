<template>
  <div class="min-h-screen bg-[var(--surface-base)] flex flex-col text-[var(--text-primary)] transition-colors duration-200">
    <AppHeader />
    <main class="flex-1 container mx-auto px-4 py-8 max-w-7xl">
      <slot />
    </main>
    <AppFooter />
  </div>
</template>

<script setup lang="ts">
// Default layout for public pages
</script>
