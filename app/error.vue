<template>
  <div class="min-h-screen bg-[var(--surface-base)] flex items-center justify-center p-4">
    <div class="max-w-md w-full text-center space-y-6 p-8 bg-[var(--surface-card)] rounded-xl border border-[var(--border-subtle)] shadow-xl">
      <div class="w-16 h-16 mx-auto rounded-full bg-red-500/10 text-red-500 flex items-center justify-center">
        <UIcon name="i-heroicons-exclamation-triangle" class="w-8 h-8" />
      </div>

      <div class="space-y-2">
        <h1 class="text-3xl font-bold text-[var(--text-primary)]">
          {{ error?.statusCode === 404 ? 'Page Not Found' : 'An Error Occurred' }}
        </h1>
        <p class="text-[var(--text-muted)] text-sm">
          {{ error?.message || 'We encountered an unexpected error while processing your request.' }}
        </p>
      </div>

      <div class="pt-4 flex items-center justify-center gap-3">
        <UButton
          color="neutral"
          variant="outline"
          icon="i-heroicons-arrow-left"
          @click="handleError"
        >
          Return to Safety
        </UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps({
  error: Object
})

const handleError = () => clearError({ redirect: '/' })
</script>
