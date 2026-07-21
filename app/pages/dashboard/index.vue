<template>
  <div class="space-y-7 animate-enter">
    <!-- Top Greeting Header -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)]">
      <div class="space-y-1">
        <h1 class="text-xl font-bold text-[var(--text-primary)]">
          Welcome, <span class="text-[var(--accent)]">{{ userName }}</span>
        </h1>
        <p class="text-[var(--text-secondary)] text-sm">Ready to master your PhilNITS FE and IP review? Here is your study health report.</p>
      </div>

      <!-- Quick Action buttons -->
      <div class="flex gap-2">
        <NuxtLink to="/dashboard/exams">
          <UButton 
            icon="i-heroicons-document-text"
            class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--surface-base)] font-semibold px-4 py-2 rounded-lg text-xs cursor-pointer"
          >
            Start Timed Exam
          </UButton>
        </NuxtLink>
        <NuxtLink to="/dashboard/upload">
          <UButton 
            variant="outline"
            icon="i-heroicons-arrow-up-tray"
            class="border-[var(--border)] hover:bg-[var(--surface-overlay)] text-[var(--text-secondary)] font-medium px-4 py-2 rounded-lg text-xs cursor-pointer"
          >
            Upload Answer Sheet
          </UButton>
        </NuxtLink>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="py-12">
      <LoadingSpinner message="Calculating study performance matrices..." />
    </div>

    <template v-else>
      <!-- Key Statistics Summary Widgets -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 stagger-enter">
        <div class="bg-[var(--surface-raised)] p-4 rounded-xl border border-[var(--border)]">
          <p class="text-xs text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-1">Mock Papers Taken</p>
          <p class="text-2xl font-bold text-[var(--text-primary)] font-mono">{{ totalPapers }}</p>
          <span class="text-xs text-[var(--accent)]">FE & IP Sessions</span>
        </div>
        <div class="bg-[var(--surface-raised)] p-4 rounded-xl border border-[var(--border)]">
          <p class="text-xs text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-1">Questions Attempted</p>
          <p class="text-2xl font-bold text-[var(--text-primary)] font-mono">{{ totalQuestions }}</p>
          <span class="text-xs text-[var(--text-tertiary)]">Practiced items</span>
        </div>
        <div class="bg-[var(--surface-raised)] p-4 rounded-xl border border-[var(--border)]">
          <p class="text-xs text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-1">Average Score</p>
          <p class="text-2xl font-bold font-mono" :class="averageScoreColor">
            {{ totalPapers === 0 ? '—' : Math.round(averageScore) + '%' }}
          </p>
          <span class="text-xs" :class="totalPapers === 0 ? 'text-[var(--text-tertiary)]' : averageScore >= 60 ? 'text-[var(--success)]' : 'text-[var(--error)]'">
            {{ totalPapers === 0 ? 'No sessions' : averageScore >= 60 ? 'Passing Range' : 'Below Passing' }}
          </span>
        </div>
        <div class="bg-[var(--surface-raised)] p-4 rounded-xl border border-[var(--border)]">
          <p class="text-xs text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-1">Calibration Quality</p>
          <p class="text-2xl font-bold text-[var(--accent)] font-mono">{{ calibrationLabel }}</p>
          <span class="text-xs text-[var(--text-tertiary)]">Confidence matching</span>
        </div>
      </div>

      <!-- Charts & Insights Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div>
          <PassProbability />
        </div>
        <div>
          <TopicRadar />
        </div>
        <div>
          <WeakTopicsList />
        </div>
      </div>

      <!-- Recent Exam Attempts Logs -->
      <div class="bg-[var(--surface-raised)] rounded-xl border border-[var(--border)] overflow-hidden">
        <div class="p-5 border-b border-[var(--border)] flex justify-between items-center">
          <h3 class="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <UIcon name="i-heroicons-clock" class="w-4 h-4 text-[var(--accent)]" />
            <span>Recent Activity</span>
          </h3>
          <NuxtLink to="/dashboard/analytics" class="text-xs text-[var(--accent)] hover:underline flex items-center gap-1">
            <span>View Analytics Insights</span>
            <UIcon name="i-heroicons-arrow-right" class="w-3 h-3" />
          </NuxtLink>
        </div>
        
        <div v-if="recentSubmissions.length === 0" class="p-10 text-center text-sm text-[var(--text-tertiary)]">
          No mock exam history found. Try taking an exam to get started!
        </div>
        <div v-else class="divide-y divide-[var(--border-subtle)]">
          <div 
            v-for="sub in recentSubmissions" 
            :key="sub.id"
            class="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[var(--surface-sunken)] transition-colors duration-150"
          >
            <div class="space-y-0.5">
              <div class="flex items-center gap-2">
                <span class="text-sm font-semibold text-[var(--text-primary)]">
                  {{ sub.examType }} {{ sub.year }} {{ sub.season }}
                </span>
                <span 
                  class="text-xs font-mono px-2 py-0.5 rounded border"
                  :class="sub.id.startsWith('mock_') ? 'bg-[var(--surface-overlay)] text-[var(--text-tertiary)] border-[var(--border)]' : 'bg-[var(--accent-muted)] text-[var(--accent)] border-[var(--accent-border)]'"
                >
                  {{ sub.id.startsWith('mock_') ? 'Sample' : 'Actual' }}
                </span>
              </div>
              <p class="text-xs text-[var(--text-tertiary)]">
                Completed on {{ formatDate(sub.completedAt) }} · Took {{ formatTime(sub.timeTaken) }}
              </p>
            </div>
            
            <div class="flex items-center justify-between md:justify-end gap-5">
              <!-- Pending Grading State -->
              <template v-if="(sub.result.topicBreakdown as any)?.__status === 'pending_grading'">
                <div class="text-right">
                  <span class="text-xs font-semibold text-[var(--warning)] flex items-center gap-1">
                    <UIcon name="i-heroicons-clock" class="w-3.5 h-3.5 flex-shrink-0 animate-pulse" />
                    <span>Pending Grading</span>
                  </span>
                  <p class="text-[10px] text-[var(--text-tertiary)] mt-0.5">Requires OMR upload</p>
                </div>

                <NuxtLink :to="`/dashboard/upload?id=${sub.id}`">
                  <UButton 
                    size="sm"
                    class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--surface-base)] font-semibold rounded-lg cursor-pointer text-xs flex items-center gap-1"
                  >
                    <UIcon name="i-heroicons-arrow-up-tray" class="w-3.5 h-3.5" />
                    <span>Upload Sheet</span>
                  </UButton>
                </NuxtLink>
              </template>

              <!-- Graded State -->
              <template v-else>
                <div class="text-right">
                  <p 
                    class="text-sm font-semibold font-mono"
                    :class="sub.result.score >= 60 ? 'text-[var(--success)]' : 'text-[var(--error)]'"
                  >
                    {{ Math.round(sub.result.score) }}%
                  </p>
                  <p class="text-xs text-[var(--text-tertiary)] font-mono">
                    {{ sub.result.correct }}/{{ sub.result.totalQuestions }} correct
                  </p>
                </div>

                <NuxtLink :to="`/dashboard/results/${sub.id}`">
                  <UButton 
                    size="sm"
                    variant="outline"
                    class="border-[var(--border)] hover:bg-[var(--surface-overlay)] text-[var(--text-secondary)] rounded-lg cursor-pointer text-xs"
                  >
                    Review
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

// Calibration Diagnosis rating
const calibrationLabel = computed(() => {
  const data = analyticsStore.confidenceCalibration
  const hasLogs = analyticsStore.gradedSubmissions.length > 0
  if (!hasLogs) return 'N/A'
  
  let totalError = 0
  let count = 0
  data.forEach(d => {
    if (d.count > 0 || d.accuracy > 0) {
      totalError += Math.abs(d.confidence * 20 - d.accuracy)
      count++
    }
  })
  
  const avgError = count > 0 ? totalError / count : 20
  
  if (avgError < 10) return 'High Accuracy'
  if (avgError < 22) return 'Moderate'
  return 'Mismatched'
})

const recentSubmissions = computed(() => {
  return [...analyticsStore.submissions]
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
    .slice(0, 4)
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
