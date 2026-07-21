<template>
  <div class="bg-[var(--surface-raised)] rounded-xl p-5 border border-[var(--border)] flex flex-col justify-between h-full">
    <div>
      <h3 class="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider mb-4">Board Pass Probability</h3>
      
      <div class="relative flex items-center justify-center py-3">
        <!-- SVG Gauge -->
        <svg class="w-40 h-40 transform -rotate-90">
          <circle
            class="text-[var(--surface-overlay)]"
            stroke-width="8"
            stroke="currentColor"
            fill="none"
            r="66"
            cx="80"
            cy="80"
          />
          <circle
            class="text-[var(--accent)] transition-all duration-1000 ease-out"
            stroke-width="8"
            stroke-linecap="round"
            stroke="currentColor"
            fill="none"
            r="66"
            cx="80"
            cy="80"
            :stroke-dasharray="circumference"
            :stroke-dashoffset="offset"
          />
        </svg>
        
        <div class="absolute inset-0 flex flex-col items-center justify-center">
          <span class="text-2xl font-bold text-[var(--text-primary)] font-mono">{{ Math.round(probability) }}%</span>
          <span class="text-xs uppercase font-medium tracking-wider mt-0.5" :class="statusColor">
            {{ statusLabel }}
          </span>
        </div>
      </div>
    </div>
    
    <div class="mt-3.5 border-t border-[var(--border-subtle)] pt-3.5 grid grid-cols-2 gap-3 text-xs">
      <div>
        <p class="text-[var(--text-tertiary)] font-medium mb-0.5">Performance Trend</p>
        <p class="font-medium flex items-center gap-1" :class="trendColor">
          <UIcon :name="trendIcon" class="w-3.5 h-3.5 flex-shrink-0" />
          <span>{{ trendLabel }}</span>
        </p>
      </div>
      <div>
        <p class="text-[var(--text-tertiary)] font-medium mb-0.5">Attempted Papers</p>
        <p class="text-[var(--text-primary)] font-medium font-mono">{{ totalExams }} papers</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAnalyticsStore } from '~/stores/analytics'

const analyticsStore = useAnalyticsStore()

const probability = computed(() => analyticsStore.passProbability)
const totalExams = computed(() => analyticsStore.submissions.length)

const circumference = 2 * Math.PI * 66
const offset = computed(() => {
  const value = Math.max(0, Math.min(100, probability.value))
  return circumference - (value / 100) * circumference
})

const statusLabel = computed(() => {
  if (totalExams.value === 0) return 'Not Started'
  const p = probability.value
  if (p >= 80) return 'Highly Ready'
  if (p >= 60) return 'On Track'
  if (p >= 45) return 'Needs Review'
  return 'High Risk'
})

const statusColor = computed(() => {
  if (totalExams.value === 0) return 'text-[var(--text-tertiary)]'
  const p = probability.value
  if (p >= 80) return 'text-[var(--success)]'
  if (p >= 60) return 'text-[var(--accent)]'
  if (p >= 45) return 'text-[var(--warning)]'
  return 'text-[var(--error)]'
})

const trendAnalysis = computed(() => {
  const submissions = analyticsStore.submissions
  if (submissions.length < 2) return { label: 'Baseline', color: 'text-[var(--text-tertiary)]', icon: 'i-heroicons-minus' }
  
  const scores = submissions.map(s => s.result.score)
  const first = scores[0] ?? 0
  const last = scores[scores.length - 1] ?? 0
  const diff = last - first

  if (diff > 5) return { label: 'Improving', color: 'text-[var(--success)]', icon: 'i-heroicons-arrow-trending-up' }
  if (diff < -5) return { label: 'Declining', color: 'text-[var(--error)]', icon: 'i-heroicons-arrow-trending-down' }
  return { label: 'Stable', color: 'text-[var(--accent)]', icon: 'i-heroicons-minus' }
})

const trendLabel = computed(() => trendAnalysis.value.label)
const trendColor = computed(() => trendAnalysis.value.color)
const trendIcon = computed(() => trendAnalysis.value.icon)
</script>
