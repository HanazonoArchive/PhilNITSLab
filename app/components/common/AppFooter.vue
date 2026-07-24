<template>
  <footer class="border-t border-[var(--border-subtle)] bg-[var(--surface-sunken)] py-6 text-[var(--text-tertiary)] text-xs mt-auto">
    <div class="container mx-auto px-4 max-w-7xl flex flex-col md:flex-row justify-between items-center gap-3">
      <div>
        <p>&copy; {{ new Date().getFullYear() }} PhilNITS Lab &middot; Developed by <strong class="text-[var(--text-secondary)]">HanazonoArchive</strong></p>
        <p class="mt-0.5 text-[var(--text-tertiary)]/60">Smart preparation tools for future IT professionals in the Philippines.</p>
      </div>
      <div class="flex items-center gap-4">
        <!-- Supabase Health Indicator Light Only -->
        <span 
          class="w-2.5 h-2.5 rounded-full inline-block flex-shrink-0 transition-all duration-300 cursor-help"
          :class="{ 'animate-pulse': isHealthy }"
          :style="indicatorStyle"
          :title="healthTooltip"
          :aria-label="healthTooltip"
        ></span>

        <NuxtLink to="/about" class="hover:text-[var(--text-secondary)] transition-colors">About the Exam</NuxtLink>
        <a href="https://philnits.org" target="_blank" rel="noopener noreferrer" class="hover:text-[var(--text-secondary)] transition-colors">Official PhilNITS site</a>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useSupabaseHealth } from '~/composables/useSupabaseHealth'

const { health } = useSupabaseHealth()

const isHealthy = computed(() => health.value.status === 'healthy')

const indicatorStyle = computed(() => {
  switch (health.value.status) {
    case 'healthy':
      return {
        backgroundColor: '#10b981',
        boxShadow: '0 0 8px rgba(16, 185, 129, 0.85)'
      }
    case 'checking':
      return {
        backgroundColor: '#f59e0b',
        boxShadow: '0 0 8px rgba(245, 158, 11, 0.85)'
      }
    case 'unreachable':
      return {
        backgroundColor: '#ef4444',
        boxShadow: '0 0 8px rgba(239, 68, 68, 0.85)'
      }
    case 'mock':
    case 'idle':
    default:
      return {
        backgroundColor: '#94a3b8',
        boxShadow: 'none'
      }
  }
})

const healthTooltip = computed(() => {
  switch (health.value.status) {
    case 'healthy':
      return `Supabase Backend Active (${health.value.latencyMs ?? 0}ms)`
    case 'checking':
      return 'Checking Supabase connection...'
    case 'unreachable':
      return 'Supabase Backend Paused / Offline'
    case 'mock':
      return 'Supabase Local Mock Mode'
    default:
      return 'Supabase Backend Standby'
  }
})
</script>
