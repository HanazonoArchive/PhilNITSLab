<template>
  <div class="space-y-6 animate-enter max-w-6xl mx-auto">
    <!-- Header -->
    <div class="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
      <div>
        <NuxtLink to="/dashboard" class="text-xs text-[var(--accent)] hover:underline flex items-center gap-1">
          <UIcon name="i-heroicons-arrow-left" class="w-3 h-3" />
          <span>Back to Dashboard</span>
        </NuxtLink>
        <h1 class="text-lg font-bold text-[var(--text-primary)] mt-1">Review Exam Attempt</h1>
      </div>
      <div v-if="correctedSubmission" class="text-xs text-[var(--text-tertiary)] font-mono">
        Completed on {{ formatDate(correctedSubmission.completedAt) }}
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="py-12 bg-[var(--surface-raised)] rounded-xl border border-[var(--border)]">
      <LoadingSpinner message="Loading historical submission details..." />
    </div>

    <!-- Submission Details -->
    <div v-else-if="correctedSubmission && exam" class="space-y-7">
      <ExamResults :result="correctedSubmission.result" :exam="exam" />
      <!-- Detailed Question-by-Question Review (Two Columns) -->
      <div class="space-y-4">
        <div class="border-b border-[var(--border-subtle)] pb-2 flex justify-between items-center">
          <h3 class="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
            <UIcon name="i-heroicons-clipboard-document-check" class="w-4.5 h-4.5 text-[var(--accent)]" />
            <span>Answer Sheet Review</span>
          </h3>
        </div>

        <div class="grid grid-cols-12 gap-5 items-stretch">
          <!-- Left Column: Navigation & Legend (7/12 width) -->
          <div class="col-span-12 md:col-span-7 flex flex-col space-y-4 h-full">
            <!-- Color Legend Box -->
            <div class="bg-[var(--surface-raised)] p-3.5 rounded-xl border border-[var(--border)] text-xs space-y-2.5 shadow-2xs flex-shrink-0">
              <span class="font-bold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">Color Key Legend</span>
              <div class="grid grid-cols-3 gap-2">
                <div class="flex items-center gap-1.5 bg-[var(--surface-sunken)] p-1.5 rounded border border-[var(--border-subtle)]">
                  <span class="w-2.5 h-2.5 rounded-full bg-[var(--success)] flex-shrink-0"></span>
                  <span class="text-[var(--text-secondary)] font-semibold text-[10.5px]">Correct</span>
                </div>
                <div class="flex items-center gap-1.5 bg-[var(--surface-sunken)] p-1.5 rounded border border-[var(--border-subtle)]">
                  <span class="w-2.5 h-2.5 rounded-full bg-[var(--error)] flex-shrink-0"></span>
                  <span class="text-[var(--text-secondary)] font-semibold text-[10.5px]">Wrong</span>
                </div>
                <div class="flex items-center gap-1.5 bg-[var(--surface-sunken)] p-1.5 rounded border border-[var(--border-subtle)]">
                  <span class="w-2.5 h-2.5 rounded-full bg-slate-400 flex-shrink-0"></span>
                  <span class="text-[var(--text-secondary)] font-semibold text-[10.5px]">Empty</span>
                </div>
              </div>
            </div>

            <!-- Question Selector Grid (10-column layout, fills remaining vertical space) -->
            <div class="bg-[var(--surface-raised)] p-4 rounded-xl border border-[var(--border)] shadow-2xs space-y-3 flex-1 flex flex-col min-h-[460px]">
              <div class="flex justify-between items-center border-b border-[var(--border-subtle)] pb-1.5 flex-shrink-0">
                <span class="text-[10px] text-[var(--text-secondary)] font-bold uppercase tracking-wider">Answer Grid</span>
                <span class="text-[10px] text-[var(--text-tertiary)] font-bold">Select a question to inspect</span>
              </div>
              <div class="grid grid-cols-10 gap-1.5 overflow-y-auto flex-1 p-1">
                <button
                  v-for="(q, idx) in exam.questions"
                  :key="q.id"
                  @click="currentQuestionIndex = idx"
                  class="h-8 rounded-md text-xs font-semibold font-mono transition border cursor-pointer flex flex-col items-center justify-center relative shadow-2xs"
                  :class="getGridButtonClass(q.id, idx)"
                >
                  <span class="leading-none text-[9.5px] font-bold">{{ idx + 1 }}</span>
                  <span class="text-[7.5px] leading-none mt-0.5 font-extrabold">
                    {{ getQuestionResult(q.id)?.selected || '-' }}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <!-- Right Column: Correct Answer Display (5/12 width, thinner card) -->
          <div class="col-span-12 md:col-span-5 flex flex-col h-full">
            <div v-if="activeQuestion" class="animate-enter flex-1 flex flex-col">
              <QuestionCard
                :question="activeQuestion"
                :total="exam.questions.length"
                :selected="getQuestionResult(activeQuestion.id)?.selected"
                :confidence="getQuestionResult(activeQuestion.id)?.confidence"
                :disabled="true"
                class="h-full flex flex-col flex-1"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else class="py-14 text-center bg-[var(--surface-raised)] rounded-xl border border-[var(--border)] max-w-md mx-auto">
      <UIcon name="i-heroicons-exclamation-triangle" class="w-10 h-10 text-[var(--error)] mx-auto mb-3" />
      <h3 class="text-[var(--text-secondary)] font-semibold">Submission Not Found</h3>
      <p class="text-xs text-[var(--text-tertiary)] mt-1.5">The requested result log could not be loaded.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAnalyticsStore } from '~/stores/analytics'
import { examDataUtils } from '~/utils/exam-data'
import type { Exam, ExamSubmission } from '~/types/exam'
import { format } from 'date-fns'

definePageMeta({
  layout: 'dashboard'
})

const route = useRoute()
const submissionId = route.params.id as string

const loading = ref(true)
const submission = ref<ExamSubmission | null>(null)
const exam = ref<Exam | null>(null)
const currentQuestionIndex = ref(0)

const correctedSubmission = computed<ExamSubmission | null>(() => {
  const sub = submission.value
  const ex = exam.value
  if (!sub || !ex) return sub
  
  // Re-calculate results on-the-fly to correct any type mismatches in historical entries
  const answers = sub.answers || []
  const userAnswers = answers.length > 0 ? answers : sub.result.results.map(r => ({
    questionId: Number(r.questionId),
    selected: r.selected,
    confidence: r.confidence as any,
    timeSpent: 0
  }))

  const result = examDataUtils.calculateScore(userAnswers, ex.questions)
  
  return {
    ...sub,
    result
  }
})

const resultTitle = computed(() => {
  const sub = correctedSubmission.value
  if (!sub) return 'Exam Review - PhilNITS Lab'
  return `Review: ${sub.examType} ${sub.year} ${sub.season} - PhilNITS Lab`
})

useHead({
  title: resultTitle
})

const analyticsStore = useAnalyticsStore()

onMounted(async () => {
  try {
    await analyticsStore.fetchSubmissions()
    const sub = analyticsStore.submissions.find(s => s.id === submissionId)
    
    if (sub) {
      submission.value = sub
      const examData = await examDataUtils.getExamById(sub.examId)
      if (examData) {
        exam.value = examData
      }
    }
  } catch (err) {
    console.error('Failed to load past submission:', err)
  } finally {
    loading.value = false
  }
})

const activeQuestion = computed(() => {
  if (!exam.value) return null
  return exam.value.questions[currentQuestionIndex.value]
})

const getQuestionResult = (questionId: number) => {
  if (!correctedSubmission.value) return null
  return correctedSubmission.value.result.results.find(r => String(r.questionId) === String(questionId))
}

const getGridButtonClass = (qId: number, idx: number) => {
  const isCurrent = idx === currentQuestionIndex.value
  const res = getQuestionResult(qId)
  
  let baseClass = ''
  
  if (!res || !res.selected) {
    baseClass = 'bg-[var(--surface-sunken)] text-[var(--text-tertiary)] border-[var(--border-subtle)] hover:bg-[var(--surface-overlay)]/40'
  } else if (res.isCorrect) {
    baseClass = 'bg-[var(--success-muted)] text-[var(--success)] border-[var(--success-border)] hover:bg-[var(--success-muted)]/80 font-bold'
  } else {
    baseClass = 'bg-[var(--error-muted)] text-[var(--error)] border-[var(--error-border)] hover:bg-[var(--error-muted)]/80 font-bold'
  }
  
  if (isCurrent) {
    return `${baseClass} ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--surface-base)] font-bold scale-[1.02] z-10`
  }
  return baseClass
}

const formatDate = (isoStr: string) => {
  try {
    return format(new Date(isoStr), 'MMM dd, yyyy h:mm a')
  } catch (e) {
    return isoStr
  }
}
</script>
