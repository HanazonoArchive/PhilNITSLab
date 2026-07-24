<template>
  <ClientOnly>
    <button
      type="button"
      @click="handleRefresh"
      class="inline-flex items-center gap-2 px-2 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer group hover:bg-[var(--surface-overlay)]"
      :title="`${healthTooltip} - Click to re-check connection`"
      :aria-label="healthTooltip"
      :disabled="health.status === 'checking'"
    >
      <!-- Indicator Dot Container -->
      <span class="relative flex items-center justify-center">
        <span 
          v-if="health.status === 'healthy' || health.status === 'checking'" 
          class="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
          :class="pingBgClass"
        ></span>
        <span 
          class="rounded-full inline-block flex-shrink-0 transition-all duration-300"
          :class="[
            size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5',
            dotBgClass
          ]"
          :style="indicatorStyle"
        ></span>
      </span>

      <!-- Optional Text Label -->
      <span v-if="showLabel" class="text-[11px] font-semibold text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] truncate">
        {{ statusLabel }}
        <span v-if="health.latencyMs !== null" class="text-[10px] text-[var(--text-tertiary)] font-normal ml-0.5">
          ({{ health.latencyMs }}ms)
        </span>
      </span>
    </button>
    <template #fallback>
      <div class="inline-flex items-center gap-2 px-2 py-1 rounded-md text-xs font-medium">
        <span class="relative flex items-center justify-center">
          <span 
            class="rounded-full inline-block flex-shrink-0 bg-slate-400 opacity-60"
            :class="size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5'"
          ></span>
        </span>
        <span v-if="showLabel" class="text-[11px] font-semibold text-[var(--text-tertiary)] truncate">
          Backend Standby
        </span>
      </div>
    </template>
  </ClientOnly>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useSupabaseHealth } from '~/composables/useSupabaseHealth'

const props = withDefaults(defineProps<{
  showLabel?: boolean
  size?: 'sm' | 'md'
}>(), {
  showLabel: false,
  size: 'sm'
})

const { health, checkHealth } = useSupabaseHealth()

const handleRefresh = () => {
  checkHealth(true)
}

const dotBgClass = computed(() => {
  switch (health.value.status) {
    case 'healthy':
      return 'bg-emerald-500'
    case 'checking':
      return 'bg-amber-500'
    case 'unreachable':
      return 'bg-rose-500'
    case 'mock':
    case 'idle':
    default:
      return 'bg-slate-400'
  }
})

const pingBgClass = computed(() => {
  switch (health.value.status) {
    case 'healthy':
      return 'bg-emerald-400'
    case 'checking':
      return 'bg-amber-400'
    default:
      return ''
  }
})

const indicatorStyle = computed(() => {
  switch (health.value.status) {
    case 'healthy':
      return { boxShadow: '0 0 6px rgba(16, 185, 129, 0.6)' }
    case 'checking':
      return { boxShadow: '0 0 6px rgba(245, 158, 11, 0.6)' }
    case 'unreachable':
      return { boxShadow: '0 0 6px rgba(239, 68, 68, 0.6)' }
    case 'mock':
    case 'idle':
    default:
      return { boxShadow: 'none' }
  }
})

const statusLabel = computed(() => {
  switch (health.value.status) {
    case 'healthy':
      return 'Backend Online'
    case 'checking':
      return 'Checking Backend...'
    case 'unreachable':
      return 'Backend Offline'
    case 'mock':
      return 'Mock Mode'
    default:
      return 'Backend Standby'
  }
})

const healthTooltip = computed(() => {
  const lastTime = health.value.lastChecked ? ` (Last checked: ${health.value.lastChecked})` : ''
  switch (health.value.status) {
    case 'healthy':
      return `Supabase Backend Connected - ${health.value.latencyMs ?? 0}ms response time${lastTime}`
    case 'checking':
      return 'Checking Supabase connection status...'
    case 'unreachable':
      return `Supabase Backend Unreachable or Paused${health.value.error ? `: ${health.value.error}` : ''}${lastTime}`
    case 'mock':
      return `Running in Mock Data Mode${lastTime}`
    default:
      return `Supabase Health Check Standby${lastTime}`
  }
})
</script>
