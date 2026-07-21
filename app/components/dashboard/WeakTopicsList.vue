<template>
  <div class="bg-[var(--surface-raised)] rounded-xl p-5 border border-[var(--border)] flex flex-col justify-between h-full">
    <div>
      <h3 class="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider mb-4">Focus Study Areas</h3>
      
      <div v-if="weakTopics.length === 0" class="py-6 text-center text-sm text-[var(--text-tertiary)]">
        No topic data available. Complete exams to populate weak areas.
      </div>
      
      <div v-else class="space-y-3">
        <div 
          v-for="item in weakTopics" 
          :key="item.topic" 
          class="bg-[var(--surface-sunken)] p-3.5 rounded-lg border border-[var(--border-subtle)] flex items-center justify-between gap-3"
        >
          <div class="space-y-0.5">
            <span class="text-xs font-medium text-[var(--text-primary)] block">{{ item.topic }}</span>
            <span class="text-xs text-[var(--text-tertiary)] block">Recommended Focus: Practice quizzes & review concepts</span>
          </div>
          
          <div class="text-right">
            <span class="text-xs font-semibold font-mono" :class="getScoreColor(item.score)">
              {{ Math.round(item.score) }}%
            </span>
            <span class="text-xs text-[var(--text-tertiary)] block uppercase tracking-wider">Accuracy</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="mt-3.5 pt-3.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-tertiary)]">
      <span>Target Benchmark: 60%+</span>
      <NuxtLink to="/dashboard/exams" class="text-[var(--accent)] hover:underline">Start Practice →</NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAnalyticsStore } from '~/stores/analytics'

const analyticsStore = useAnalyticsStore()

const weakTopics = computed(() => {
  const list = analyticsStore.weakTopics
  return list
})

const getScoreColor = (score: number) => {
  if (score >= 60) return 'text-[var(--warning)]'
  return 'text-[var(--error)]'
}
</script>
