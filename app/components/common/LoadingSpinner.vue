<template>
  <div class="flex flex-col items-center justify-center py-12">
    <div class="w-10 h-10 rounded-full border-3 border-[var(--border)] border-t-[var(--accent)] animate-spin"></div>
    <p v-if="message" class="text-sm text-[var(--text-secondary)] mt-4">{{ message }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  message?: string
}>()
</script>
