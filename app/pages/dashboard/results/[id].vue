<template>
  <div class="space-y-6 max-w-4xl mx-auto">
    <!-- Header -->
    <div class="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
      <div>
        <NuxtLink to="/dashboard" class="text-xs text-[var(--accent)] hover:underline flex items-center gap-1">
          <UIcon name="i-heroicons-arrow-left" class="w-3 h-3" />
          <span>Back to Dashboard</span>
        </NuxtLink>
        <h1 class="text-lg font-bold text-[var(--text-primary)] mt-1">Review Exam Attempt</h1>
      </div>
      <div v-if="submission" class="text-xs text-[var(--text-tertiary)] font-mono">
        Completed on {{ formatDate(submission.completedAt) }}
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="py-12 bg-[var(--surface-raised)] rounded-xl border border-[var(--border)]">
      <LoadingSpinner message="Loading historical submission details..." />
    </div>

    <!-- Submission Details -->
    <div v-else-if="submission && exam" class="space-y-7">
      <ExamResults :result="submission.result" :exam="exam" />

      <!-- Detailed Question-by-Question Review -->
      <div class="space-y-5">
        <div class="flex justify-between items-center">
          <h3 class="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <UIcon name="i-heroicons-clipboard-document-check" class="w-4.5 h-4.5 text-[var(--accent)]" />
            <span>Answer Sheet Review</span>
          </h3>
          <span class="text-xs text-[var(--text-tertiary)]">Click a question number below to view explanations.</span>
        </div>

        <!-- Question selector grid -->
        <div class="bg-[var(--surface-raised)] p-4 rounded-xl border border-[var(--border)] flex flex-wrap gap-2">
          <button
            v-for="(q, idx) in exam.questions"
            :key="q.id"
            @click="currentQuestionIndex = idx"
            class="w-10 h-10 rounded-lg text-sm font-medium font-mono transition border cursor-pointer flex flex-col items-center justify-center relative"
            :class="[
              idx === currentQuestionIndex 
                ? 'ring-1.5 ring-[var(--accent)] bg-[var(--accent-muted)] text-[var(--accent)]' 
                : getQuestionResult(q.id)?.isCorrect 
                ? 'bg-[var(--success-muted)] text-[var(--success)] border-[var(--success-border)]' 
                : 'bg-[var(--error-muted)] text-[var(--error)] border-[var(--error-border)]'
            ]"
          >
            <span>{{ idx + 1 }}</span>
            <span class="text-[9px] absolute bottom-0.5 leading-none">
              {{ getQuestionResult(q.id)?.selected || '-' }}
            </span>
          </button>
        </div>

        <!-- Single Selected Question View -->
        <div v-if="activeQuestion" class="space-y-4">
          <QuestionCard
            :question="activeQuestion"
            :total="exam.questions.length"
            :selected="getQuestionResult(activeQuestion.id)?.selected"
            :confidence="getQuestionResult(activeQuestion.id)?.confidence"
            :disabled="true"
          />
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

const resultTitle = computed(() => {
  const sub = submission.value
  if (!sub) return 'Exam Review - PhilNITS Lab'
  return `Review: ${sub.examType} ${sub.year} ${sub.season} - PhilNITS Lab`
})

useHead({
  title: resultTitle
})

const route = useRoute()
const submissionId = route.params.id as string

const loading = ref(true)
const submission = ref<ExamSubmission | null>(null)
const exam = ref<Exam | null>(null)
const currentQuestionIndex = ref(0)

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
  if (!submission.value) return null
  return submission.value.result.results.find(r => r.questionId === questionId)
}

const formatDate = (isoStr: string) => {
  try {
    return format(new Date(isoStr), 'MMM dd, yyyy h:mm a')
  } catch (e) {
    return isoStr
  }
}
</script>
