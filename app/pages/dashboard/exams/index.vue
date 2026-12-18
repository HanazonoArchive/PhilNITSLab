<template>
  <div class="space-y-6 animate-enter max-w-6xl mx-auto">
    <!-- Header -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 class="text-xl font-bold text-[var(--text-primary)]">Practice Exams</h1>
        <p class="text-[var(--text-secondary)] text-sm">Select a mock exam paper to test your knowledge under real exam conditions.</p>
      </div>
      
      <div class="flex flex-wrap items-center gap-2">
        <!-- Filter Toggle -->
        <div class="flex bg-[var(--surface-raised)] p-1 rounded-lg border border-[var(--border)] gap-0.5">
          <button 
            @click="activeFilter = 'ALL'"
            class="px-4 py-1.5 min-w-[70px] rounded-md text-xs font-semibold transition cursor-pointer text-center"
            :class="activeFilter === 'ALL' ? 'bg-[var(--accent)] text-white font-bold' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
          >
            All
          </button>
          <button 
            @click="activeFilter = 'FE'"
            class="px-4 py-1.5 min-w-[70px] rounded-md text-xs font-semibold transition cursor-pointer text-center"
            :class="activeFilter === 'FE' ? 'bg-sky-600 text-white font-bold' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
          >
            FE
          </button>
          <button 
            @click="activeFilter = 'IP'"
            class="px-4 py-1.5 min-w-[70px] rounded-md text-xs font-semibold transition cursor-pointer text-center"
            :class="activeFilter === 'IP' ? 'bg-purple-600 text-white font-bold' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
          >
            IP
          </button>
        </div>

        <!-- View Mode Toggle -->
        <div class="flex bg-[var(--surface-raised)] p-1 rounded-lg border border-[var(--border)] gap-0.5">
          <button 
            @click="changeViewMode('card')"
            class="p-1.5 rounded-md transition cursor-pointer flex items-center justify-center"
            :class="viewMode === 'card' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
            title="Grid Card View"
          >
            <UIcon name="i-heroicons-squares-2x2" class="w-4 h-4" />
          </button>
          <button 
            @click="changeViewMode('table')"
            class="p-1.5 rounded-md transition cursor-pointer flex items-center justify-center"
            :class="viewMode === 'table' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
            title="List Table View"
          >
            <UIcon name="i-heroicons-bars-3" class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Tab Mode Bar & Search Input -->
    <div class="border-b border-[var(--border)] flex flex-wrap sm:flex-nowrap justify-between items-center gap-4">
      <!-- Tabs -->
      <div class="flex gap-6 text-sm font-semibold">
        <button 
          @click="changeActiveMode('online')"
          class="pb-2.5 transition-colors cursor-pointer border-b-2 flex items-center gap-2"
          :class="activeMode === 'online' ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
        >
          <UIcon name="i-heroicons-computer-desktop" class="w-4 h-4" />
          <span>Interactive Online Mode</span>
        </button>
        <button 
          @click="changeActiveMode('omr')"
          class="pb-2.5 transition-colors cursor-pointer border-b-2 flex items-center gap-2"
          :class="activeMode === 'omr' ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
        >
          <UIcon name="i-heroicons-document-text" class="w-4 h-4" />
          <span>OMR Paper Practice</span>
        </button>
      </div>

      <!-- Search Input -->
      <div class="relative pb-2.5 w-full sm:w-64">
        <UIcon name="i-heroicons-magnifying-glass" class="w-4 h-4 absolute left-3 top-2 text-[var(--text-tertiary)] pointer-events-none" />
        <input 
          v-model="searchQuery"
          type="text"
          placeholder="Search exams by title, year..."
          class="w-full bg-[var(--surface-raised)] border border-[var(--border)] rounded-lg pl-9 pr-8 py-1 text-xs text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent)] transition-colors"
        />
        <button 
          v-if="searchQuery" 
          @click="searchQuery = ''"
          class="absolute right-2.5 top-1.5 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
          title="Clear search"
        >
          <UIcon name="i-heroicons-x-mark" class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>

    <!-- OMR Mode Helper Banner -->
    <div v-if="activeMode === 'omr'" class="bg-[var(--surface-raised)] p-4 rounded-xl border border-[var(--border)] text-xs text-[var(--text-secondary)] leading-relaxed space-y-1 stagger-enter">
      <p class="font-bold text-[var(--text-primary)] uppercase tracking-wide flex items-center gap-1.5">
        <UIcon name="i-heroicons-printer" class="w-4 h-4 text-[var(--accent)]" />
        <span>How to Practice in Paper Mock Mode:</span>
      </p>
      <ol class="list-decimal list-inside pl-1 space-y-0.5">
        <li>Download and print the A4 bubble sheet from the OMR printable page.</li>
        <li>Start a mock exam below. A timer will run on screen, and all questions will be displayed in a single scrollable list.</li>
        <li>Read the questions on the screen and shade your answers directly on the printed paper sheet.</li>
        <li>Click <strong>"Finished"</strong> on the screen to submit the session.</li>
        <li>Go to the <strong>Upload Answer Sheet</strong> page, select this completed paper mock session from the dropdown list, upload a picture of your paper, and get graded instantly!</li>
      </ol>
    </div>

    <!-- Main Content List -->
    <div v-if="loading" class="py-12">
      <LoadingSpinner message="Scanning mock exam database..." />
    </div>
    
    <div v-else-if="filteredExams.length === 0" class="py-20 text-center flex flex-col items-center justify-center space-y-3 stagger-enter">
      <div class="p-3 rounded-xl bg-[var(--surface-sunken)] text-[var(--text-tertiary)] flex items-center justify-center border border-[var(--border-subtle)]">
        <UIcon name="i-heroicons-magnifying-glass" class="w-6 h-6" v-if="searchQuery" />
        <UIcon name="i-heroicons-inbox" class="w-6 h-6" v-else />
      </div>
      <div class="max-w-md space-y-1">
        <p class="font-bold text-base text-[var(--text-primary)]">
          {{ searchQuery ? 'No matching exam papers found' : 'No exam papers available' }}
        </p>
        <p class="text-xs text-[var(--text-tertiary)]">
          {{ searchQuery ? `No exams match "${searchQuery}". Try searching with a different keyword or year.` : 'Check back later for newly added PhilNITS exam papers.' }}
        </p>
      </div>
      <button 
        v-if="searchQuery" 
        @click="searchQuery = ''"
        class="btn-nuxt btn-nuxt-secondary text-xs px-3.5 py-1.5 font-semibold cursor-pointer mt-1"
      >
        Clear Search
      </button>
    </div>

    <!-- Layout 1: Grid Card Style (Default) -->
    <div v-else-if="viewMode === 'card'" class="grid grid-cols-1 md:grid-cols-2 gap-5 stagger-enter">
      <div 
        v-for="exam in filteredExams" 
        :key="exam.id" 
        class="bg-[var(--surface-raised)] rounded-xl p-5 border border-[var(--border)] flex flex-col justify-between group transition-colors hover:border-[var(--text-tertiary)]/30"
      >
        <div class="space-y-3.5">
          <!-- Metadata Tag -->
          <div class="flex justify-between items-start">
            <span 
              class="px-2.5 py-1 rounded-md font-semibold text-xs tracking-wider uppercase border transition-colors"
              :class="exam.examType === 'FE' 
                ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30' 
                : 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30'"
            >
              {{ exam.examType }} EXAM
            </span>
            
            <!-- Completion Status / Pending OMR Badge -->
            <span 
              v-if="activeMode === 'omr' && getPendingStatus(exam.id!)"
              class="px-2.5 py-1 rounded-md text-xs font-bold font-mono border bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse flex items-center gap-1.5"
            >
              <UIcon name="i-heroicons-clock" class="w-3.5 h-3.5 animate-spin" />
              <span>Pending OMR Upload</span>
            </span>
            <span 
              v-else-if="getCompletionStatus(exam.id!)"
              class="px-2.5 py-1 rounded-md text-xs font-semibold font-mono border"
              :class="getCompletionStatus(exam.id!)!.result.score >= 60 ? 'bg-[var(--success-muted)] text-[var(--success)] border-[var(--success-border)]' : 'bg-[var(--error-muted)] text-[var(--error)] border-[var(--error-border)]'"
            >
              Score: {{ Math.round(getCompletionStatus(exam.id!)!.result.score) }}%
            </span>
          </div>

          <!-- Exam Title & ID -->
          <div>
            <h3 class="text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors duration-200">
              {{ exam.title || `${exam.year} · ${exam.season} Session` }}
            </h3>
            <p class="text-xs text-[var(--text-tertiary)] mt-1 font-mono">ID: {{ exam.id }}</p>
          </div>

          <!-- Specifications -->
          <div class="grid grid-cols-2 gap-3 bg-[var(--surface-sunken)] p-3 rounded-lg border border-[var(--border-subtle)]">
            <div>
              <p class="text-xs text-[var(--text-tertiary)] font-bold uppercase tracking-wider">Questions</p>
              <p class="text-sm font-bold text-[var(--text-primary)] font-mono">{{ exam.totalQuestions }} items</p>
            </div>
            <div>
              <p class="text-xs text-[var(--text-tertiary)] font-bold uppercase tracking-wider">Time Limit</p>
              <p class="text-sm font-bold text-[var(--text-primary)] font-mono">{{ exam.timeLimit }} mins</p>
            </div>
          </div>

          <!-- Feature Badges -->
          <div class="flex flex-wrap gap-1.5 pt-1">
            <a
              :href="exam.officialArchiveUrl || exam.officialSourceUrl || 'https://itpec.org/pastexamqa/ip.html'"
              target="_blank"
              rel="noopener noreferrer"
              class="text-[10px] font-bold px-2 py-0.5 bg-[var(--accent-muted)] text-[var(--accent)] rounded border border-[var(--accent-border)] flex items-center gap-1 hover:underline"
            >
              <UIcon name="i-heroicons-arrow-top-right-on-square" class="w-3 h-3" />
              <span>Official ITPEC Source</span>
            </a>
            <span class="text-[10px] font-bold px-2 py-0.5 bg-[var(--surface-overlay)] text-[var(--text-secondary)] rounded border border-[var(--border)] flex items-center gap-1">
              <UIcon name="i-heroicons-check-circle" class="w-3 h-3 text-[var(--success)]" />
              <span>Instant Scoring</span>
            </span>
          </div>
        </div>

        <!-- Button Actions -->
        <div class="mt-5 pt-4 border-t border-[var(--border-subtle)] flex gap-3">
          <template v-if="activeMode === 'omr' && getPendingStatus(exam.id!)">
            <NuxtLink :to="`/dashboard/upload?id=${exam.id}`" class="flex-1">
              <UButton 
                block 
                class="bg-amber-500 hover:bg-amber-600 text-white font-bold py-1.5 rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 shadow-xs text-xs"
              >
                <UIcon name="i-heroicons-arrow-up-tray" class="w-3.5 h-3.5" />
                <span>Upload OMR</span>
              </UButton>
            </NuxtLink>
            <UButton 
              block
              variant="outline"
              class="flex-1 border-[var(--error-border)] hover:bg-[var(--error-muted)] text-[var(--error)] font-semibold py-1.5 rounded-lg transition cursor-pointer flex items-center justify-center text-xs"
              @click="cancelPendingAttempt(exam.id!)"
            >
              Cancel
            </UButton>
          </template>
          <template v-else>
            <NuxtLink :to="activeMode === 'omr' ? `/dashboard/exams/${exam.id}?mode=omr` : `/dashboard/exams/${exam.id}`" class="flex-1">
              <UButton 
                block 
                class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--surface-base)] font-bold py-1.5 rounded-lg transition cursor-pointer text-xs justify-center flex"
              >
                {{ activeMode === 'omr' ? 'Start Paper Exam' : (getCompletionStatus(exam.id!) ? 'Retake Exam' : 'Start Exam') }}
              </UButton>
            </NuxtLink>

            <NuxtLink v-if="activeMode === 'online' && getCompletionStatus(exam.id!)" :to="`/dashboard/results/${getCompletionStatus(exam.id!)!.id}`">
              <UButton 
                variant="outline"
                class="border-[var(--border)] hover:bg-[var(--surface-overlay)] text-[var(--text-secondary)] font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 text-xs"
                title="Review Attempt Details"
              >
                <UIcon name="i-heroicons-magnifying-glass" class="w-3.5 h-3.5" />
                <span>Review</span>
              </UButton>
            </NuxtLink>
          </template>
        </div>
      </div>
    </div>

    <!-- Layout 2: Row Table Style (Compact List) -->
    <div v-else-if="viewMode === 'table'" class="bg-[var(--surface-raised)] rounded-xl border border-[var(--border)] overflow-hidden shadow-2xs stagger-enter">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-[var(--surface-sunken)] border-b border-[var(--border)] text-[10px] text-[var(--text-tertiary)] font-bold uppercase tracking-wider">
              <th class="py-3 px-4">Exam Paper Title</th>
              <th class="py-3 px-4 w-28">Exam Type</th>
              <th class="py-3 px-4 w-32">Total Questions</th>
              <th class="py-3 px-4 w-32">Time Limit</th>
              <th class="py-3 px-4 w-40">Grades / Status</th>
              <th class="py-3 px-4 text-right w-48">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border-subtle)]/20 text-xs text-[var(--text-primary)] font-semibold">
            <tr v-for="exam in filteredExams" :key="exam.id" class="hover:bg-[var(--surface-sunken)]/50 transition duration-150">
              <!-- Title & ID -->
              <td class="py-3.5 px-4">
                <div class="font-bold text-sm text-[var(--text-primary)]">{{ exam.title || `${exam.year} · ${exam.season} Session` }}</div>
                <div class="text-[10px] text-[var(--text-tertiary)] font-mono mt-0.5">ID: {{ exam.id }}</div>
              </td>
              <!-- Type -->
              <td class="py-3.5 px-4">
                <span 
                  class="px-2 py-0.5 rounded text-[10px] font-bold uppercase border transition-colors"
                  :class="exam.examType === 'FE' 
                    ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30' 
                    : 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30'"
                >
                  {{ exam.examType }} Exam
                </span>
              </td>
              <!-- Questions -->
              <td class="py-3.5 px-4 font-mono text-[var(--text-secondary)]">
                {{ exam.totalQuestions }} questions
              </td>
              <!-- Time Limit -->
              <td class="py-3.5 px-4 font-mono text-[var(--text-secondary)]">
                {{ exam.timeLimit }} minutes
              </td>
              <!-- Graded Status -->
              <td class="py-3.5 px-4">
                <span 
                  v-if="activeMode === 'omr' && getPendingStatus(exam.id!)"
                  class="px-2 py-0.5 rounded font-mono text-[10px] font-bold border bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse inline-flex items-center gap-1"
                >
                  <UIcon name="i-heroicons-clock" class="w-3 h-3 animate-spin" />
                  <span>Pending OMR</span>
                </span>
                <span 
                  v-else-if="getCompletionStatus(exam.id!)"
                  class="px-2 py-0.5 rounded font-mono text-[10px] font-bold border"
                  :class="getCompletionStatus(exam.id!)!.result.score >= 60 ? 'bg-[var(--success-muted)] text-[var(--success)] border-[var(--success-border)]' : 'bg-[var(--error-muted)] text-[var(--error)] border-[var(--error-border)]'"
                >
                  Score: {{ Math.round(getCompletionStatus(exam.id!)!.result.score) }}%
                </span>
                <span v-else class="text-[10px] text-[var(--text-tertiary)] font-medium italic">No attempts yet</span>
              </td>
              <!-- Actions -->
              <td class="py-3.5 px-4 text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <template v-if="activeMode === 'omr' && getPendingStatus(exam.id!)">
                    <NuxtLink :to="`/dashboard/upload?id=${exam.id}`">
                      <UButton class="bg-amber-500 hover:bg-amber-600 text-white font-bold px-2 py-1 rounded-md cursor-pointer flex items-center gap-1 shadow-sm text-[10px]">
                        <UIcon name="i-heroicons-arrow-up-tray" class="w-3 h-3" />
                        <span>Upload OMR</span>
                      </UButton>
                    </NuxtLink>
                    <UButton 
                      variant="outline"
                      class="border-[var(--error-border)] hover:bg-[var(--error-muted)] text-[var(--error)] font-bold px-2 py-1 rounded-md cursor-pointer text-[10px]"
                      @click="cancelPendingAttempt(exam.id!)"
                    >
                      Cancel
                    </UButton>
                  </template>
                  <template v-else>
                    <NuxtLink :to="activeMode === 'omr' ? `/dashboard/exams/${exam.id}?mode=omr` : `/dashboard/exams/${exam.id}`">
                      <UButton class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold px-2 py-1 rounded-md cursor-pointer text-[10px]">
                        {{ activeMode === 'omr' ? 'Start Paper' : (getCompletionStatus(exam.id!) ? 'Retake' : 'Start Exam') }}
                      </UButton>
                    </NuxtLink>

                    <NuxtLink v-if="activeMode === 'online' && getCompletionStatus(exam.id!)" :to="`/dashboard/results/${getCompletionStatus(exam.id!)!.id}`">
                      <UButton 
                        variant="outline"
                        class="border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-overlay)] font-bold px-2 py-1 rounded-md cursor-pointer text-[10px]"
                      >
                        Review
                      </UButton>
                    </NuxtLink>
                  </template>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Cancel Paper Attempt Confirmation Modal -->
    <ConfirmationModal
      v-model="showCancelModal"
      title="Discard Paper Attempt?"
      message="Are you sure you want to cancel and delete this pending paper attempt? You will not be able to grade it."
      confirm-label="Discard Attempt"
      type="error"
      icon="i-heroicons-trash"
      @confirm="executeCancelAttempt"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useStorage } from '@vueuse/core'
import { examDataUtils } from '~/utils/exam-data'
import { useAnalyticsStore } from '~/stores/analytics'
import { useAuthStore } from '~/stores/auth'
import type { Exam } from '~/types/exam'

definePageMeta({
  layout: 'dashboard'
})

useHead({
  title: 'Practice Exams - PhilNITS Lab'
})

const loading = ref(true)
const exams = ref<Partial<Exam>[]>([])
const searchQuery = ref('')
const activeFilter = ref<'ALL' | 'FE' | 'IP'>('ALL')
const activeMode = ref<'online' | 'omr'>('online')
const viewMode = ref<'card' | 'table'>('card')

const analyticsStore = useAnalyticsStore()

onMounted(async () => {
  try {
    exams.value = await examDataUtils.getAvailableExams()
    await analyticsStore.fetchSubmissions()

    // Restore persistent states on client side to avoid hydration mismatch
    const savedViewMode = safeLocalStorage.getItem('philnits_exams_view_mode')
    if (savedViewMode === 'card' || savedViewMode === 'table') {
      viewMode.value = savedViewMode
    }
    
    const savedActiveMode = safeLocalStorage.getItem('philnits_exams_active_mode')
    if (savedActiveMode === 'online' || savedActiveMode === 'omr') {
      activeMode.value = savedActiveMode
    }
  } catch (err) {
    console.error('Failed to load exams index:', err)
  } finally {
    loading.value = false
  }
})

const changeViewMode = (mode: 'card' | 'table') => {
  viewMode.value = mode
  safeLocalStorage.setItem('philnits_exams_view_mode', mode)
}

const changeActiveMode = (mode: 'online' | 'omr') => {
  activeMode.value = mode
  safeLocalStorage.setItem('philnits_exams_active_mode', mode)
}

const filteredExams = computed(() => {
  let list = exams.value

  if (activeFilter.value !== 'ALL') {
    list = list.filter(e => e.examType === activeFilter.value)
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim()
    list = list.filter(e => {
      const title = (e.title || '').toLowerCase()
      const year = String(e.year || '')
      const season = (e.season || '').toLowerCase()
      const examType = (e.examType || '').toLowerCase()
      const id = (e.id || '').toLowerCase()

      return title.includes(q) || year.includes(q) || season.includes(q) || examType.includes(q) || id.includes(q)
    })
  }

  return list
})

const getCompletionStatus = (examId: string) => {
  const matching = analyticsStore.submissions.filter(s => s.examId === examId && (s.result.topicBreakdown as any)?.__status !== 'pending_grading')
  if (matching.length === 0) return null
  return matching.sort((a, b) => b.result.score - a.result.score)[0]
}

const getPendingStatus = (examId: string) => {
  return analyticsStore.pendingSubmissions.find(s => s.examId === examId)
}

const showCancelModal = ref(false)
const examIdToCancel = ref('')

const cancelPendingAttempt = (examId: string) => {
  examIdToCancel.value = examId
  showCancelModal.value = true
}

const executeCancelAttempt = async () => {
  if (!examIdToCancel.value) return
  
  const authStore = useAuthStore()
  const pendingSubmission = analyticsStore.pendingSubmissions.find(s => s.examId === examIdToCancel.value)
  
  if (pendingSubmission) {
    // Local delete
    analyticsStore.submissions = analyticsStore.submissions.filter(s => s.id !== pendingSubmission.id)
    
    // Remote delete if authenticated
    if (authStore.isAuthenticated && !authStore.isMock) {
      try {
        const supabase = useSupabaseClient()
        const { data: { session } } = await supabase.auth.getSession()
        const headers: Record<string, string> = {}
        if (session?.access_token) {
          headers.Authorization = `Bearer ${session.access_token}`
        }
        
        await $fetch(`/api/submissions`, {
          method: 'DELETE',
          headers,
          query: { id: pendingSubmission.id }
        })
      } catch (err) {
        console.error('Failed to delete pending submission from backend:', err)
      }
    }
  }
  
  showCancelModal.value = false
  examIdToCancel.value = ''
}
</script>
