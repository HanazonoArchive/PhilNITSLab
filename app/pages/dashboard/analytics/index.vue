<template>
  <div class="space-y-6 animate-enter max-w-6xl mx-auto">
    <!-- Page Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
      <div>
        <h1 class="text-xl font-bold text-[var(--text-primary)]">Exam Scores & History</h1>
        <p class="text-[var(--text-secondary)] text-sm mt-0.5">Review your completed PhilNITS exam attempts, score cards, and detailed answer keys.</p>
      </div>

      <NuxtLink to="/dashboard/exams">
        <UButton icon="i-heroicons-play" class="bg-[var(--accent)] text-white font-bold cursor-pointer shadow-xs text-xs">
          Start Practice Exam
        </UButton>
      </NuxtLink>
    </div>

    <!-- Summary Metrics Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] shadow-xs">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-[var(--accent-muted)] text-[var(--accent)] flex items-center justify-center border border-[var(--accent-border)] font-bold">
            <UIcon name="i-heroicons-document-check" class="w-5 h-5" />
          </div>
          <div>
            <p class="text-xs text-[var(--text-tertiary)] font-bold uppercase tracking-wider">Completed Attempts</p>
            <p class="text-xl font-bold text-[var(--text-primary)] font-mono mt-0.5">{{ submissions.length }}</p>
          </div>
        </div>
      </div>

      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] shadow-xs">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-[var(--success-muted)] text-[var(--success)] flex items-center justify-center border border-[var(--success-border)] font-bold">
            <UIcon name="i-heroicons-trophy" class="w-5 h-5" />
          </div>
          <div>
            <p class="text-xs text-[var(--text-tertiary)] font-bold uppercase tracking-wider">Average Score</p>
            <p class="text-xl font-bold text-[var(--success)] font-mono mt-0.5">{{ Math.round(averageScore) }}%</p>
          </div>
        </div>
      </div>

      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] shadow-xs">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20 font-bold">
            <UIcon name="i-heroicons-clock" class="w-5 h-5" />
          </div>
          <div>
            <p class="text-xs text-[var(--text-tertiary)] font-bold uppercase tracking-wider">Latest Session</p>
            <p class="text-sm font-bold text-[var(--text-primary)] mt-0.5 truncate">{{ latestAttemptDate }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Completed Submissions Table Log -->
    <div class="bg-[var(--surface-raised)] rounded-xl border border-[var(--border)] overflow-hidden shadow-xs">
      <div class="p-4 border-b border-[var(--border)] flex justify-between items-center bg-[var(--surface-sunken)]">
        <h3 class="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <UIcon name="i-heroicons-table-cells" class="w-4 h-4 text-[var(--accent)]" />
          <span>Completed Exam Log</span>
        </h3>
        <span class="text-xs text-[var(--text-tertiary)] font-mono font-semibold">{{ submissions.length }} attempts recorded</span>
      </div>

      <div v-if="submissions.length === 0" class="p-12 text-center text-[var(--text-tertiary)] space-y-3">
        <UIcon name="i-heroicons-document-text" class="w-10 h-10 mx-auto text-[var(--text-tertiary)]" />
        <p class="text-sm font-medium">No completed exam sessions recorded yet.</p>
        <NuxtLink to="/dashboard/exams" class="inline-block mt-2">
          <UButton size="xs" class="bg-[var(--accent)] text-white font-bold cursor-pointer">Take a Practice Exam</UButton>
        </NuxtLink>
      </div>

      <div v-else class="divide-y divide-[var(--border-subtle)]">
        <div 
          v-for="sub in submissions" 
          :key="sub.id"
          class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--surface-overlay)] transition-colors"
        >
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="text-sm font-bold text-[var(--text-primary)]">
                {{ sub.examType }} {{ sub.year }} {{ sub.season }}
              </span>
              <span 
                class="px-2 py-0.5 rounded text-[10px] font-bold uppercase"
                :class="sub.result.score >= 60 ? 'bg-[var(--success-muted)] text-[var(--success)] border border-[var(--success-border)]' : 'bg-[var(--error-muted)] text-[var(--error)] border border-[var(--error-border)]'"
              >
                {{ sub.result.score >= 60 ? 'PASS' : 'FAIL' }}
              </span>
            </div>
            <p class="text-xs text-[var(--text-tertiary)] flex items-center gap-3">
              <span>Completed {{ formatDate(sub.completedAt) }}</span>
              <span>•</span>
              <span>Time: {{ formatTime(sub.timeTaken) }}</span>
            </p>
          </div>

          <div class="flex items-center gap-4">
            <div class="text-right">
              <span class="text-lg font-bold font-mono text-[var(--accent)]">{{ Math.round(sub.result.score) }}%</span>
              <span class="text-[10px] text-[var(--text-tertiary)] block font-mono">
                {{ sub.result.correct }} / {{ sub.result.totalQuestions }} correct
              </span>
            </div>

            <NuxtLink :to="`/dashboard/exams/${sub.examId}`">
              <UButton 
                size="xs" 
                variant="outline"
                class="border-[var(--border)] text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer font-bold"
              >
                Review Exam
              </UButton>
            </NuxtLink>
          </div>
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
  title: 'Exam Scores & History - PhilNITS Lab'
})

const analyticsStore = useAnalyticsStore()

onMounted(async () => {
  await analyticsStore.fetchSubmissions()
})

const submissions = computed(() => analyticsStore.submissions)

const averageScore = computed(() => {
  if (submissions.value.length === 0) return 0
  const sum = submissions.value.reduce((acc, s) => acc + s.result.score, 0)
  return sum / submissions.value.length
})

const latestAttemptDate = computed(() => {
  if (submissions.value.length === 0) return 'No attempts yet'
  const latest = submissions.value[submissions.value.length - 1]
  return latest ? formatDate(latest.completedAt) : 'N/A'
})

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })
}

const formatTime = (seconds: number) => {
  if (!seconds) return 'N/A'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}
</script>
