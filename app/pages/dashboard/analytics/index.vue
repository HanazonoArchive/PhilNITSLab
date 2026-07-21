<template>
  <div class="space-y-7 animate-enter">
    <!-- Header -->
    <div>
      <h1 class="text-xl font-bold text-[var(--text-primary)]">Performance Analytics</h1>
      <p class="text-[var(--text-secondary)] text-sm">Deep analysis of your topic proficiencies, score trends, and confidence metrics.</p>
    </div>

    <!-- Charts Row -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div class="lg:col-span-2">
        <AccuracyTrend />
      </div>
      <div>
        <CalibrationChart />
      </div>
    </div>

    <!-- Syllabus Topic Breakdown Grid -->
    <div class="bg-[var(--surface-raised)] rounded-xl p-5 border border-[var(--border)] space-y-5">
      <div>
        <h3 class="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
          <UIcon name="i-heroicons-academic-cap" class="w-4 h-4 text-[var(--accent)]" />
          <span>Detailed Syllabus Mastery</span>
        </h3>
        <p class="text-xs text-[var(--text-tertiary)] mt-1">Review your accuracy rates in every core topic covered on the Fundamentals and Information Processing exams.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div 
          v-for="(score, topic) in topicMastery" 
          :key="topic"
          class="bg-[var(--surface-sunken)] p-4 rounded-lg border border-[var(--border-subtle)] flex flex-col justify-between gap-2.5 group hover:border-[var(--border)] transition-colors"
        >
          <div class="flex justify-between items-start">
            <div>
              <h4 class="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">{{ topic }}</h4>
              <p class="text-xs text-[var(--text-tertiary)] mt-0.5">
                Status: <span :class="getStatusClass(score)">{{ getStatusLabel(score) }}</span>
              </p>
            </div>
            <span class="text-sm font-semibold font-mono text-[var(--accent)]">{{ Math.round(score) }}%</span>
          </div>

          <!-- Progress Bar -->
          <div class="w-full bg-[var(--surface-base)] h-1.5 rounded-full overflow-hidden border border-[var(--border-subtle)]">
            <div 
              class="h-full rounded-full transition-all duration-500"
              :class="score >= 75 ? 'bg-[var(--success)]' : score >= 60 ? 'bg-[var(--accent)]' : 'bg-[var(--error)]'"
              :style="{ width: `${score}%` }"
            ></div>
          </div>
          
          <!-- Recommendation Text -->
          <p class="text-xs text-[var(--text-tertiary)] leading-relaxed">
            {{ getRecommendationText(topic, score) }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useAnalyticsStore } from '~/stores/analytics'

definePageMeta({
  layout: 'dashboard'
})

useHead({
  title: 'Performance Analytics - PhilNITS Lab'
})

const analyticsStore = useAnalyticsStore()

onMounted(async () => {
  await analyticsStore.fetchSubmissions()
})

const topicMastery = computed(() => analyticsStore.topicMastery)

const getStatusLabel = (score: number) => {
  if (score >= 75) return 'Mastered'
  if (score >= 60) return 'Passing'
  if (score === 0) return 'Not Attempted'
  return 'Review Needed'
}

const getStatusClass = (score: number) => {
  if (score >= 75) return 'text-[var(--success)] font-semibold'
  if (score >= 60) return 'text-[var(--accent)] font-semibold'
  if (score === 0) return 'text-[var(--text-tertiary)]'
  return 'text-[var(--error)] font-semibold'
}

const getRecommendationText = (topic: string, score: number) => {
  if (score === 0) {
    return 'No historical attempts for this topic. Take a practice paper to test your capabilities.'
  }
  if (score >= 75) {
    return 'Excellent mastery! Keep doing periodic reviews to maintain this standard.'
  }
  if (score >= 60) {
    return 'Passing range but could be improved. Focus on reviewing wrong answers and edge cases.'
  }
  
  switch (topic) {
    case 'Algorithms':
      return 'Struggling with complexity or trace analysis? Draw recursion trees and trace sample values step-by-step.'
    case 'Database':
      return 'Normalization forms or transactions are tripping you up? Practice building entities and checking dependency rules.'
    case 'Networks':
      return 'IPv4 subnetting or protocol stacks are weak? Draw IP grids and study packets transport mechanisms.'
    case 'Security':
      return 'Review asymmetric key exchanges, common malware vectors, and firewall port settings.'
    default:
      return 'Revise core concepts and practice custom questions to build confidence.'
  }
}
</script>
