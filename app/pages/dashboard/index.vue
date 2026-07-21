<template>
  <div class="space-y-7 animate-enter max-w-6xl mx-auto">
    <!-- Top Greeting & Quick Action Hero Header -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[var(--surface-raised)] p-6 rounded-xl border border-[var(--border)] shadow-xs">
      <div class="space-y-1">
        <h1 class="text-xl font-bold text-[var(--text-primary)]">
          Welcome back, <span class="text-[var(--accent)]">{{ userName }}</span>
        </h1>
        <p class="text-[var(--text-secondary)] text-sm">PhilNITS IP & FE Exam Preparation Portal.</p>
      </div>

      <!-- Quick Action buttons -->
      <div class="flex flex-wrap gap-2.5">
        <NuxtLink to="/dashboard/exams">
          <UButton 
            icon="i-heroicons-document-text"
            class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold px-4 py-2.5 rounded-lg text-xs cursor-pointer shadow-xs"
          >
            Start Practice Exam
          </UButton>
        </NuxtLink>
        <NuxtLink to="/dashboard/upload">
          <UButton 
            variant="outline"
            icon="i-heroicons-camera"
            class="border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--surface-overlay)] font-semibold px-4 py-2.5 rounded-lg text-xs cursor-pointer"
          >
            Upload OMR Sheet
          </UButton>
        </NuxtLink>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="py-12">
      <LoadingSpinner message="Loading exam records..." />
    </div>

    <template v-else>
      <!-- Key Statistics Widgets -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] shadow-xs">
          <p class="text-xs text-[var(--text-tertiary)] font-bold uppercase tracking-wider mb-1">Exams Completed</p>
          <p class="text-2xl font-bold text-[var(--text-primary)] font-mono">{{ totalPapers }}</p>
          <span class="text-xs text-[var(--accent)] font-semibold">PhilNITS IP & FE Attempts</span>
        </div>

        <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] shadow-xs">
          <p class="text-xs text-[var(--text-tertiary)] font-bold uppercase tracking-wider mb-1">Total Questions Answered</p>
          <p class="text-2xl font-bold text-[var(--text-primary)] font-mono">{{ totalQuestions }}</p>
          <span class="text-xs text-[var(--text-secondary)] font-medium">Practiced items</span>
        </div>

        <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] shadow-xs">
          <p class="text-xs text-[var(--text-tertiary)] font-bold uppercase tracking-wider mb-1">Average Accuracy Score</p>
          <p class="text-2xl font-bold font-mono" :class="averageScoreColor">
            {{ totalPapers === 0 ? '—' : Math.round(averageScore) + '%' }}
          </p>
          <span class="text-xs font-semibold" :class="totalPapers === 0 ? 'text-[var(--text-tertiary)]' : averageScore >= 60 ? 'text-[var(--success)]' : 'text-[var(--error)]'">
            {{ totalPapers === 0 ? 'No completed sessions' : averageScore >= 60 ? 'Passing Range (≥60%)' : 'Below Passing (<60%)' }}
          </span>
        </div>
      </div>

      <!-- Recent Exam Attempts Table -->
      <div class="bg-[var(--surface-raised)] rounded-xl border border-[var(--border)] overflow-hidden shadow-xs">
        <div class="p-5 border-b border-[var(--border)] flex justify-between items-center bg-[var(--surface-sunken)]">
          <h3 class="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <UIcon name="i-heroicons-clock" class="w-4 h-4 text-[var(--accent)]" />
            <span>Recent Exam Activity</span>
          </h3>
          <NuxtLink to="/dashboard/analytics" class="text-xs text-[var(--accent)] font-bold hover:underline flex items-center gap-1">
            <span>View All History</span>
            <UIcon name="i-heroicons-arrow-right" class="w-3.5 h-3.5" />
          </NuxtLink>
        </div>
        
        <div v-if="recentSubmissions.length === 0" class="p-12 text-center text-sm text-[var(--text-tertiary)] space-y-3">
          <UIcon name="i-heroicons-document-text" class="w-10 h-10 mx-auto text-[var(--text-tertiary)]" />
          <p class="font-medium">No exam history recorded yet. Start your first practice exam to begin!</p>
          <NuxtLink to="/dashboard/exams" class="inline-block mt-2">
            <UButton class="bg-[var(--accent)] text-white font-bold text-xs cursor-pointer">Browse Practice Papers</UButton>
          </NuxtLink>
        </div>

        <div v-else class="divide-y divide-[var(--border-subtle)]">
          <div 
            v-for="sub in recentSubmissions" 
            :key="sub.id"
            class="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[var(--surface-overlay)] transition-colors duration-150"
          >
            <div class="space-y-0.5">
              <div class="flex items-center gap-2">
                <span class="text-sm font-bold text-[var(--text-primary)]">
                  {{ sub.examType }} {{ sub.year }} {{ sub.season }}
                </span>
              </div>
              <p class="text-xs text-[var(--text-tertiary)]">
                Completed on {{ formatDate(sub.completedAt) }} · Took {{ formatTime(sub.timeTaken) }}
              </p>
            </div>
            
            <div class="flex items-center justify-between md:justify-end gap-5">
              <!-- Pending OMR State -->
              <template v-if="(sub.result.topicBreakdown as any)?.__status === 'pending_grading'">
                <div class="text-right">
                  <span class="text-xs font-semibold text-[var(--warning)] flex items-center gap-1">
                    <UIcon name="i-heroicons-clock" class="w-3.5 h-3.5 flex-shrink-0 animate-pulse" />
                    <span>Pending OMR Scan</span>
                  </span>
                  <p class="text-[10px] text-[var(--text-tertiary)] mt-0.5">Requires answer sheet photo</p>
                </div>

                <NuxtLink :to="`/dashboard/upload?id=${sub.id}`">
                  <UButton 
                    size="xs"
                    class="bg-[var(--accent)] text-white font-bold rounded-lg cursor-pointer text-xs"
                  >
                    Upload Photo
                  </UButton>
                </NuxtLink>
              </template>

              <!-- Graded State -->
              <template v-else>
                <div class="text-right">
                  <p 
                    class="text-sm font-bold font-mono"
                    :class="sub.result.score >= 60 ? 'text-[var(--success)]' : 'text-[var(--error)]'"
                  >
                    {{ Math.round(sub.result.score) }}%
                  </p>
                  <p class="text-xs text-[var(--text-tertiary)] font-mono">
                    {{ sub.result.correct }}/{{ sub.result.totalQuestions }} correct
                  </p>
                </div>

                <NuxtLink :to="`/dashboard/exams/${sub.examId}`">
                  <UButton 
                    size="xs"
                    variant="outline"
                    class="border-[var(--border)] hover:border-[var(--accent)] text-[var(--text-primary)] rounded-lg cursor-pointer font-bold"
                  >
                    Review Exam
                  </UButton>
                </NuxtLink>
              </template>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useAnalyticsStore } from '~/stores/analytics'
import { format } from 'date-fns'

definePageMeta({
  layout: 'dashboard'
})

useHead({
  title: 'Dashboard - PhilNITS Lab'
})

const { userName } = useAuth()
const analyticsStore = useAnalyticsStore()
const loading = ref(true)

onMounted(async () => {
  try {
    await analyticsStore.fetchSubmissions()
  } catch (err) {
    console.error('Failed to load dashboard data:', err)
  } finally {
    loading.value = false
  }
})

const totalPapers = computed(() => analyticsStore.gradedSubmissions.length)

const totalQuestions = computed(() => {
  return analyticsStore.gradedSubmissions.reduce((sum, s) => sum + s.result.totalQuestions, 0)
})

const averageScore = computed(() => {
  const list = analyticsStore.gradedSubmissions
  if (list.length === 0) return 0
  const sum = list.reduce((acc, s) => acc + s.result.score, 0)
  return sum / list.length
})

const averageScoreColor = computed(() => {
  if (totalPapers.value === 0) return 'text-[var(--text-tertiary)]'
  if (averageScore.value >= 75) return 'text-[var(--success)]'
  if (averageScore.value >= 60) return 'text-[var(--accent)]'
  return 'text-[var(--error)]'
})

const recentSubmissions = computed(() => {
  return [...analyticsStore.submissions]
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
    .slice(0, 5)
})

const formatDate = (isoStr: string) => {
  try {
    return format(new Date(isoStr), 'MMM dd, yyyy')
  } catch (e) {
    return isoStr
  }
}

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}
</script>
