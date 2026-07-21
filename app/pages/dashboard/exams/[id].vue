<template>
  <div class="space-y-6 max-w-4xl mx-auto">
    <!-- Loading State -->
    <div v-if="loading" class="py-12 bg-[var(--surface-raised)] rounded-xl border border-[var(--border)]">
      <LoadingSpinner message="Initializing examination session..." />
    </div>

    <!-- Active Exam Layout -->
    <div v-else-if="examStore.activeExam" class="space-y-5">
      
      <!-- Submissions Results Inline View (if graded) -->
      <div v-if="examStore.submitted && examStore.result" class="space-y-5">
        <div class="bg-[var(--success-muted)] border border-[var(--success-border)] p-3.5 rounded-lg text-[var(--success)] text-sm flex items-center justify-between">
          <span class="flex items-center gap-2">
            <UIcon name="i-heroicons-check-circle" class="w-4.5 h-4.5 flex-shrink-0" />
            <span>Your exam has been successfully graded and saved to your analytics log.</span>
          </span>
          <UButton size="xs" variant="ghost" class="text-[var(--success)] cursor-pointer" @click="showDetailedReview = true" v-if="!showDetailedReview">
            Review Answers
          </UButton>
        </div>
        
        <ExamResults :result="examStore.result" :exam="examStore.activeExam" />

        <!-- Detailed Review section -->
        <div v-if="showDetailedReview" class="space-y-5 border-t border-[var(--border)] pt-6">
          <div class="flex justify-between items-center">
            <h3 class="text-base font-semibold text-[var(--text-primary)]">Review Detailed Questions</h3>
            <UButton size="sm" variant="ghost" class="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer" @click="showDetailedReview = false">
              Hide Review
            </UButton>
          </div>
          
          <QuestionCard
            :question="examStore.currentQuestion!"
            :total="examStore.activeExam.questions.length"
            :selected="examStore.answers[examStore.currentQuestionIndex]?.selected"
            :confidence="examStore.answers[examStore.currentQuestionIndex]?.confidence"
            :disabled="true"
          />

          <!-- Detailed review navigation -->
          <div class="flex justify-between items-center bg-[var(--surface-raised)] p-3.5 rounded-lg border border-[var(--border)]">
            <UButton 
              :disabled="examStore.currentQuestionIndex === 0" 
              @click="examStore.previousQuestion()"
              variant="outline"
              icon="i-heroicons-arrow-left"
              class="border-[var(--border)] text-[var(--text-secondary)] cursor-pointer"
            >
              Previous Question
            </UButton>
            
            <div class="flex gap-1.5">
              <button
                v-for="(q, idx) in examStore.activeExam.questions"
                :key="q.id"
                @click="examStore.goToQuestion(idx)"
                class="w-7 h-7 rounded-md text-xs font-medium font-mono transition-all cursor-pointer"
                :class="[
                idx === examStore.currentQuestionIndex ? 'ring-1.5 ring-[var(--accent)] bg-[var(--accent-muted)] text-[var(--accent)]' : '',
                examStore.result?.results[idx]?.isCorrect ? 'bg-[var(--success-muted)] text-[var(--success)] border border-[var(--success-border)]' : 'bg-[var(--error-muted)] text-[var(--error)] border border-[var(--error-border)]'
                ]"
              >
                {{ idx + 1 }}
              </button>
            </div>

            <UButton 
              :disabled="examStore.isLastQuestion" 
              @click="examStore.nextQuestion()"
              icon="i-heroicons-arrow-right"
              trailing
              class="bg-[var(--accent-muted)] text-[var(--accent)] border border-[var(--accent-border)] hover:bg-[var(--accent-border)] cursor-pointer"
            >
              Next Question
            </UButton>
          </div>
        </div>
      </div>

      <!-- Practice Session view -->
      <template v-else>
        <!-- Header: Timer, Title, Progress bar -->
        <div class="bg-[var(--surface-raised)] rounded-xl p-5 border border-[var(--border)] flex flex-col md:flex-row justify-between items-center gap-4">
          <div class="space-y-0.5 text-center md:text-left">
            <span class="text-xs text-[var(--text-tertiary)] font-medium uppercase tracking-wider">Active Exam Attempt</span>
            <h1 class="text-lg font-bold text-[var(--text-primary)]">
              {{ examStore.activeExam.examType }} {{ examStore.activeExam.year }} {{ examStore.activeExam.season }}
            </h1>
          </div>
          
          <!-- Timer and Progress -->
          <div class="flex items-center gap-5">
            <div class="text-right">
              <span class="text-xs text-[var(--text-tertiary)] font-medium uppercase tracking-wider block">Time Remaining</span>
              <span 
                class="text-lg font-semibold font-mono"
                :class="examStore.timeLeft < 120 ? 'text-[var(--error)] animate-pulse' : 'text-[var(--accent)]'"
              >
                {{ formatDuration(examStore.timeLeft) }}
              </span>
            </div>

            <div class="w-px h-7 bg-[var(--border)]"></div>

            <div class="text-center">
              <span class="text-xs text-[var(--text-tertiary)] font-medium uppercase tracking-wider block">Answered</span>
              <span class="text-base font-semibold text-[var(--text-primary)] font-mono">
                {{ examStore.activeExam.questions.length - examStore.unansweredCount }} / {{ examStore.activeExam.questions.length }}
              </span>
            </div>
          </div>
        </div>

        <!-- Question Card & Nav Controls (Interactive Mode) -->
        <template v-if="!isOMRMode">
          <!-- Question Card -->
          <QuestionCard
            v-slot:default
            v-if="examStore.currentQuestion"
            :question="examStore.currentQuestion"
            :total="examStore.activeExam.questions.length"
            :selected="examStore.answers[examStore.currentQuestionIndex]?.selected"
            :confidence="examStore.answers[examStore.currentQuestionIndex]?.confidence"
            :time-spent="examStore.answers[examStore.currentQuestionIndex]?.timeSpent"
            @select="handleSelectOption"
            @confidence="handleSetConfidence"
          />

          <!-- Nav Controls -->
          <div class="flex justify-between items-center bg-[var(--surface-raised)] p-3.5 rounded-lg border border-[var(--border)]">
            <UButton
              :disabled="examStore.currentQuestionIndex === 0"
              @click="examStore.previousQuestion()"
              variant="outline"
              icon="i-heroicons-arrow-left"
              class="border-[var(--border)] text-[var(--text-secondary)] cursor-pointer"
            >
              Previous
            </UButton>

            <div class="flex items-center gap-2">
              <UButton
                class="bg-[var(--error-muted)] text-[var(--error)] hover:bg-[var(--error-border)] border border-[var(--error-border)] cursor-pointer"
                size="sm"
                @click="confirmCancel"
              >
                Quit
              </UButton>
              <UButton
                class="bg-[var(--accent)] text-[var(--surface-base)] font-semibold cursor-pointer"
                size="sm"
                @click="submitAttempt"
              >
                Submit Exam
              </UButton>
            </div>

            <UButton
              :disabled="examStore.isLastQuestion"
              @click="examStore.nextQuestion()"
              icon="i-heroicons-arrow-right"
              trailing
              class="bg-[var(--accent-muted)] text-[var(--accent)] border border-[var(--accent-border)] hover:bg-[var(--accent-border)] cursor-pointer"
            >
              Next
            </UButton>
          </div>

          <!-- Navigator Grid -->
          <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-3">
            <span class="text-xs text-[var(--text-tertiary)] font-medium uppercase tracking-wider block">Question Navigator</span>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="(ans, idx) in examStore.answers"
                :key="idx"
                @click="examStore.goToQuestion(idx)"
                class="w-10 h-10 rounded-lg text-sm font-medium font-mono transition duration-150 border cursor-pointer flex flex-col items-center justify-center relative"
                :class="[
                  idx === examStore.currentQuestionIndex 
                    ? 'ring-1.5 ring-[var(--accent)] bg-[var(--accent-muted)] border-[var(--accent-border)] text-[var(--accent)]' 
                    : ans.selected 
                    ? 'bg-[var(--accent-muted)]/50 text-[var(--accent)] border-[var(--accent-border)]' 
                    : 'bg-[var(--surface-sunken)] text-[var(--text-tertiary)] border-[var(--border-subtle)] hover:bg-[var(--surface-overlay)]'
                ]"
              >
                <span>{{ idx + 1 }}</span>
                <span 
                  v-if="ans.selected" 
                  class="text-[9px] text-[var(--accent)] absolute bottom-0.5 font-sans leading-none"
                >
                  {{ ans.selected }}
                </span>
              </button>
            </div>
          </div>
        </template>

        <!-- OMR Paper Mock Scroll View (OMR Paper Practice Mode) -->
        <template v-else>
          <div class="space-y-5 max-h-[70vh] overflow-y-auto pr-2 border border-[var(--border)] rounded-xl p-5 bg-[var(--surface-sunken)]">
            <div 
              v-for="q in examStore.activeExam.questions" 
              :key="q.id"
              class="bg-[var(--surface-raised)] rounded-xl p-5 border border-[var(--border)] space-y-3.5"
            >
              <div class="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                <span class="text-xs font-semibold text-[var(--text-tertiary)] uppercase">Question {{ q.number }}</span>
                <span class="text-xs px-2 py-0.5 bg-[var(--accent-muted)] text-[var(--accent)] rounded-md font-medium border border-[var(--accent-border)]">{{ q.topic }}</span>
              </div>
              <div class="prose prose-invert max-w-none text-[var(--text-primary)] text-sm leading-relaxed" v-html="q.question"></div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-[var(--text-secondary)] font-medium">
                <div v-for="opt in q.options" :key="opt.id" class="p-2.5 border border-[var(--border-subtle)] rounded-lg bg-[var(--surface-sunken)] flex gap-2">
                  <span class="font-bold text-[var(--accent)]">{{ opt.id }}.</span>
                  <span>{{ opt.text }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Bottom controls -->
          <div class="flex justify-between items-center bg-[var(--surface-raised)] p-3.5 rounded-lg border border-[var(--border)]">
            <UButton
              variant="outline"
              class="border-[var(--border)] text-[var(--text-secondary)] cursor-pointer"
              size="sm"
              @click="confirmCancel"
            >
              Quit Session
            </UButton>
            <UButton
              class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--surface-base)] font-semibold cursor-pointer"
              size="sm"
              @click="submitPaperAttempt"
            >
              Finished Paper Exam
            </UButton>
          </div>
        </template>
      </template>

    </div>

    <!-- Not found state -->
    <div v-else class="py-14 text-center bg-[var(--surface-raised)] rounded-xl border border-[var(--border)] max-w-md mx-auto">
      <UIcon name="i-heroicons-exclamation-triangle" class="w-10 h-10 text-[var(--error)] mx-auto mb-3" />
      <h3 class="text-[var(--text-secondary)] font-semibold">Exam papers could not be parsed</h3>
      <p class="text-xs text-[var(--text-tertiary)] mt-1.5">The requested exam ID is invalid or missing.</p>
      <NuxtLink to="/dashboard/exams" class="inline-block mt-5">
        <UButton class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--surface-base)] cursor-pointer">Return to Exams List</UButton>
      </NuxtLink>
    </div>
    <!-- Quit Confirmation Modal -->
    <ConfirmationModal
      v-model="showQuitModal"
      title="Quit Exam?"
      message="Are you sure you want to quit the exam? Your current progress will be lost."
      confirm-label="Quit Exam"
      type="error"
      icon="i-heroicons-exclamation-triangle"
      @confirm="executeQuit"
    />

    <!-- Submit Confirmation Modal -->
    <ConfirmationModal
      v-model="showSubmitModal"
      title="Submit Exam?"
      :message="submitMessage"
      confirm-label="Submit"
      :type="examStore.unansweredCount > 0 ? 'error' : 'success'"
      :icon="examStore.unansweredCount > 0 ? 'i-heroicons-exclamation-triangle' : 'i-heroicons-check-circle'"
      @confirm="executeSubmit"
    />

    <!-- OMR Submit Confirmation Modal -->
    <ConfirmationModal
      v-model="showPaperSubmitModal"
      title="Finish Paper Exam?"
      message="Are you sure you have completed shading your answers on paper? This will create a pending session where you can upload the OMR photo to get graded."
      confirm-label="Finish Exam"
      type="warning"
      icon="i-heroicons-check-circle"
      @confirm="executePaperSubmit"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useExamStore } from '~/stores/exam'
import { useAnalyticsStore } from '~/stores/analytics'
import { examDataUtils } from '~/utils/exam-data'

definePageMeta({
  layout: 'dashboard'
})

const examTitle = computed(() => {
  const active = examStore.activeExam
  if (!active) return 'Active Exam - PhilNITS Lab'
  return `${active.examType} ${active.year} ${active.season} - PhilNITS Lab`
})

useHead({
  title: examTitle
})

const route = useRoute()
const router = useRouter()
const examId = route.params.id as string

const loading = ref(true)
const showDetailedReview = ref(false)
const examStore = useExamStore()

const isOMRMode = computed(() => route.query.mode === 'omr')

const showQuitModal = ref(false)
const showSubmitModal = ref(false)
const showPaperSubmitModal = ref(false)
const submitMessage = ref('')

onMounted(async () => {
  examStore.reset()
  const exam = await examDataUtils.getExamById(examId)
  if (exam) {
    examStore.startExam(exam)
  }
  loading.value = false
})

onUnmounted(() => {
  examStore.stopTimer()
})

const handleSelectOption = (optionId: string) => {
  examStore.selectOption(optionId)
}

const handleSetConfidence = (level: number) => {
  examStore.setConfidence(level)
}

const formatDuration = (seconds: number) => {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

const confirmCancel = () => {
  showQuitModal.value = true
}

const executeQuit = () => {
  examStore.reset()
  router.push('/dashboard/exams')
}

const submitAttempt = () => {
  const count = examStore.unansweredCount
  if (count > 0) {
    submitMessage.value = `WARNING: You have ${count} unanswered questions. Are you sure you want to submit?`
  } else {
    submitMessage.value = 'Are you ready to submit and grade your answers?'
  }
  showSubmitModal.value = true
}

const executeSubmit = async () => {
  await examStore.submitExam()
}

const submitPaperAttempt = () => {
  showPaperSubmitModal.value = true
}

const executePaperSubmit = async () => {
  await examStore.submitPaperExam()
  examStore.reset()
  router.push('/dashboard/exams')
}
</script>
