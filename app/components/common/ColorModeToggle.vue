<template>
  <ClientOnly>
    <button
      @click="toggleColorMode"
      class="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-overlay)] transition-all duration-150 active:scale-95 cursor-pointer flex items-center justify-center border border-transparent hover:border-[var(--border-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      :title="isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
      :aria-label="isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
    >
      <UIcon 
        :name="isDark ? 'i-heroicons-sun' : 'i-heroicons-moon'" 
        class="w-4.5 h-4.5 transition-transform duration-300 transform" 
        :class="isDark ? 'rotate-90 text-amber-400' : 'rotate-0 text-slate-600 dark:text-slate-300'"
      />
    </button>
    <template #fallback>
      <div class="w-8.5 h-8.5 p-2 flex items-center justify-center">
        <span class="w-4.5 h-4.5 rounded-full bg-[var(--border-subtle)] inline-block"></span>
      </div>
    </template>
  </ClientOnly>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const colorMode = useColorMode()

const isDark = computed(() => colorMode.value === 'dark')

const toggleColorMode = () => {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}
</script>
