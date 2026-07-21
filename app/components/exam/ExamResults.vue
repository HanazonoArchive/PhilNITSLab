<template>
  <div class="space-y-7 animate-enter">
    <!-- Score Header Card -->
    <div class="bg-[var(--surface-raised)] p-7 rounded-xl border border-[var(--border)] flex flex-col md:flex-row items-center justify-between gap-5">
      <div class="space-y-2 text-center md:text-left">
        <h2 class="text-xl font-bold text-[var(--text-primary)]">Exam Completed</h2>
        <p class="text-[var(--text-secondary)] text-sm">
          You took the <strong class="text-[var(--text-primary)]">{{ exam.examType }} {{ exam.year }} {{ exam.season }}</strong> paper.
        </p>
        <div class="flex items-center justify-center md:justify-start gap-3 mt-3">
          <span 
            class="px-3 py-1 rounded-lg font-semibold text-xs uppercase flex items-center gap-1.5"
            :class="result.score >= 60 ? 'bg-[var(--success-muted)] text-[var(--success)] border border-[var(--success-border)]' : 'bg-[var(--error-muted)] text-[var(--error)] border border-[var(--error-border)]'"
          >
            <UIcon :name="result.score >= 60 ? 'i-heroicons-academic-cap' : 'i-heroicons-exclamation-triangle'" class="w-3.5 h-3.5" />
            <span>{{ result.score >= 60 ? 'Pass' : 'Did not pass' }}</span>
          </span>
          <span class="text-[var(--text-tertiary)] text-xs">Passing Threshold: 60%</span>
        </div>
      </div>

      <!-- Circular Score Display -->
      <div class="relative flex items-center justify-center">
        <svg class="w-32 h-32 transform -rotate-90">
          <circle
            class="text-[var(--surface-overlay)]"
            stroke-width="7"
            stroke="currentColor"
            fill="none"
            r="56"
            cx="64"
            cy="64"
          />
          <circle
            :class="result.score >= 60 ? 'text-[var(--success)]' : 'text-[var(--error)]'"
            stroke-width="7"
            stroke-linecap="round"
            stroke="currentColor"
            fill="none"
            r="56"
            cx="64"
            cy="64"
            :stroke-dasharray="circumference"
            :stroke-dashoffset="strokeOffset"
            class="transition-all duration-1000 ease-out"
          />
        </svg>
        <div class="absolute inset-0 flex flex-col items-center justify-center">
          <span class="text-2xl font-bold text-[var(--text-primary)] font-mono">{{ Math.round(result.score) }}%</span>
          <span class="text-xs text-[var(--text-tertiary)] uppercase font-medium tracking-wider">Score</span>
        </div>
      </div>
    </div>

    <!-- Quick Stats Grid -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="bg-[var(--surface-raised)] p-4 rounded-xl border border-[var(--border)] text-center">
        <p class="text-xs text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-1">Total Questions</p>
        <p class="text-xl font-bold text-[var(--text-primary)] font-mono">{{ result.totalQuestions }}</p>
      </div>
      <div class="bg-[var(--surface-raised)] p-4 rounded-xl border border-[var(--border)] text-center">
        <p class="text-xs text-[var(--success)] font-medium uppercase tracking-wider mb-1">Correct Answers</p>
        <p class="text-xl font-bold text-[var(--success)] font-mono">{{ result.correct }}</p>
      </div>
      <div class="bg-[var(--surface-raised)] p-4 rounded-xl border border-[var(--border)] text-center">
        <p class="text-xs text-[var(--error)] font-medium uppercase tracking-wider mb-1">Incorrect Answers</p>
        <p class="text-xl font-bold text-[var(--error)] font-mono">{{ result.wrong }}</p>
      </div>
      <div class="bg-[var(--surface-raised)] p-4 rounded-xl border border-[var(--border)] text-center">
        <p class="text-xs text-[var(--accent)] font-medium uppercase tracking-wider mb-1">Accuracy</p>
        <p class="text-xl font-bold text-[var(--accent)] font-mono">{{ Math.round((result.correct / result.totalQuestions) * 100) }}%</p>
      </div>
    </div>

    <!-- Topic Breakdown Card -->
    <div class="bg-[var(--surface-raised)] rounded-xl p-5 border border-[var(--border)]">
      <h3 class="text-sm font-semibold text-[var(--text-primary)] mb-5 flex items-center gap-2">
        <UIcon name="i-heroicons-chart-bar" class="w-4 h-4 text-[var(--accent)]" />
        <span>Topic-Wise Accuracy Breakdown</span>
      </h3>
      <div class="space-y-3.5">
        <div 
          v-for="(data, topic) in result.topicBreakdown" 
          :key="topic"
          class="space-y-1.5"
        >
          <div class="flex justify-between text-sm">
            <span class="text-[var(--text-secondary)] font-medium">{{ topic }}</span>
            <span class="font-mono text-[var(--text-tertiary)] text-xs">
              {{ data.correct }} / {{ data.total }} correct ({{ Math.round((data.correct / data.total) * 100) }}%)
            </span>
          </div>
          <!-- Progress bar -->
          <div class="w-full bg-[var(--surface-overlay)] h-2 rounded-full overflow-hidden border border-[var(--border-subtle)]">
            <div 
              class="h-full rounded-full transition-all duration-500"
              :class="[
                (data.correct / data.total) >= 0.75 
                  ? 'bg-[var(--success)]' 
                  : (data.correct / data.total) >= 0.60 
                  ? 'bg-[var(--warning)]' 
                  : 'bg-[var(--error)]'
              ]"
              :style="{ width: `${(data.correct / data.total) * 100}%` }"
            ></div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Actions -->
    <div class="flex justify-center gap-3">
      <NuxtLink to="/dashboard">
        <UButton 
          class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--surface-base)] font-semibold px-5 py-2 rounded-lg cursor-pointer"
        >
          Back to Dashboard
        </UButton>
      </NuxtLink>
      <NuxtLink to="/dashboard/exams">
        <UButton 
          variant="outline"
          class="border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-5 py-2 rounded-lg cursor-pointer"
        >
          Take Another Exam
        </UButton>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Exam, ExamResult } from '~/types/exam'

const props = defineProps<{
  result: ExamResult
  exam: Exam
}>()

const circumference = 2 * Math.PI * 56

const strokeOffset = computed(() => {
  const score = Math.max(0, Math.min(100, props.result.score))
  return circumference - (score / 100) * circumference
})
</script>
