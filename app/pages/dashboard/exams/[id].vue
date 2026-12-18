<template>
  <div class="space-y-5 max-w-7xl mx-auto">
    <!-- Loading State -->
    <div v-if="loading" class="py-16 bg-[var(--surface-raised)] rounded-xl border border-[var(--border)]">
      <LoadingSpinner message="Initializing examination session..." />
    </div>

    <!-- Active Exam Layout -->
    <div v-else-if="examStore.activeExam" class="space-y-5">
      
      <!-- Submission Graded Results Summary View -->
      <div v-if="examStore.submitted && examStore.result" class="space-y-5">
        <div class="bg-[var(--success-muted)] border border-[var(--success-border)] p-4 rounded-xl text-[var(--success)] text-sm flex items-center justify-between shadow-xs">
          <span class="flex items-center gap-2.5 font-semibold">
            <UIcon name="i-heroicons-check-circle" class="w-5 h-5 flex-shrink-0" />
            <span>Your examination session has been graded and recorded in your score log.</span>
          </span>
          <UButton 
            size="xs" 
            variant="ghost" 
            class="text-[var(--success)] hover:bg-[var(--success-border)]/20 cursor-pointer font-bold" 
            @click="showDetailedReview = !showDetailedReview"
          >
            {{ showDetailedReview ? 'Hide Review' : 'Review Answers' }}
          </UButton>
        </div>
        
        <!-- Clean Score Card Summary -->
        <ExamResults :result="examStore.result" :exam="examStore.activeExam" />

        <!-- Question-by-Question Detailed Answer Key Review -->
        <div v-if="showDetailedReview" class="space-y-5 border-t border-[var(--border)] pt-6 animate-enter">
          <div class="flex justify-between items-center">
            <h3 class="text-base font-bold text-[var(--text-primary)]">Question-by-Question Review</h3>
            <UButton 
              size="sm" 
              variant="ghost" 
              class="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer" 
              @click="showDetailedReview = false"
            >
              Close Review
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
          <div class="flex justify-between items-center bg-[var(--surface-raised)] p-3.5 rounded-lg border border-[var(--border)] shadow-xs">
            <UButton 
              :disabled="examStore.currentQuestionIndex === 0" 
              @click="examStore.previousQuestion()"
              variant="outline"
              icon="i-heroicons-arrow-left"
              class="border-[var(--border)] text-[var(--text-secondary)] cursor-pointer"
            >
              Previous
            </UButton>
            
            <div class="flex gap-1 overflow-x-auto max-w-md py-1">
              <button
                v-for="(q, idx) in examStore.activeExam.questions"
                :key="q.id"
                @click="examStore.goToQuestion(idx)"
                class="w-7 h-7 rounded text-xs font-mono font-bold transition cursor-pointer flex-shrink-0"
                :class="[
                  idx === examStore.currentQuestionIndex ? 'ring-2 ring-[var(--accent)]' : '',
                  examStore.result?.results[idx]?.isCorrect 
                    ? 'bg-[var(--success-muted)] text-[var(--success)] border border-[var(--success-border)]' 
                    : 'bg-[var(--error-muted)] text-[var(--error)] border border-[var(--error-border)]'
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
              class="bg-[var(--accent-muted)] text-[var(--accent)] border border-[var(--accent-border)] cursor-pointer font-bold"
            >
              Next
            </UButton>
          </div>
        </div>
      </div>

      <!-- Active Practice Session View -->
      <template v-else>
        <!-- Top Session Bar: Compact Header Bar -->
        <div class="bg-[var(--surface-raised)] rounded-xl py-2 px-4 border border-[var(--border)] shadow-sm flex flex-wrap md:flex-nowrap justify-between items-center gap-3 text-xs">
          <!-- Title -->
          <div class="flex items-center gap-2 truncate">
            <span class="px-2 py-0.5 bg-[var(--accent-muted)] text-[var(--accent)] font-mono font-bold rounded text-[10px] uppercase border border-[var(--accent-border)] flex-shrink-0">EXAM</span>
            <h1 class="text-xs font-bold text-[var(--text-primary)] truncate">
              {{ examStore.activeExam.title || `${examStore.activeExam.examType} ${examStore.activeExam.year} ${examStore.activeExam.season}` }}
            </h1>
          </div>
          
          <!-- Mode Tabs -->
          <div class="flex items-center bg-[var(--surface-sunken)] p-0.5 rounded-lg border border-[var(--border-subtle)] text-xs flex-shrink-0">
            <button 
              @click="activeViewMode = 'interactive'"
              class="px-2.5 py-1 rounded font-bold transition flex items-center gap-1 cursor-pointer text-[11px]"
              :class="activeViewMode === 'interactive' ? 'bg-[var(--accent)] text-white shadow-2xs' : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'"
            >
              <UIcon name="i-heroicons-document-duplicate" class="w-3.5 h-3.5" />
              <span>Interactive Online</span>
            </button>

            <button 
              @click="activeViewMode = 'omr'"
              class="px-2.5 py-1 rounded font-bold transition flex items-center gap-1 cursor-pointer text-[11px]"
              :class="activeViewMode === 'omr' ? 'bg-[var(--accent)] text-white shadow-2xs' : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'"
            >
              <UIcon name="i-heroicons-document-text" class="w-3.5 h-3.5" />
              <span>OMR Paper</span>
            </button>
          </div>

          <!-- Timer and Actions -->
          <div class="flex items-center gap-3 flex-shrink-0">
            <div class="flex items-center gap-1.5 bg-[var(--surface-sunken)] px-2 py-1 rounded border border-[var(--border-subtle)]">
              <span class="text-[10px] text-[var(--text-tertiary)] font-bold uppercase">Time:</span>
              <span 
                class="text-xs font-bold font-mono"
                :class="examStore.timeLeft < 120 ? 'text-[var(--error)] animate-pulse' : 'text-[var(--accent)]'"
              >
                {{ formatDuration(examStore.timeLeft) }}
              </span>
            </div>

            <div class="flex items-center gap-1.5">
              <UButton
                class="bg-[var(--error-muted)] text-[var(--error)] border border-[var(--error-border)] font-bold cursor-pointer text-[11px] py-1 px-2.5"
                size="xs"
                @click="confirmCancel"
              >
                Quit
              </UButton>
              
              <UButton
                v-if="activeViewMode === 'interactive'"
                class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold cursor-pointer shadow-2xs text-[11px] py-1 px-3"
                size="xs"
                @click="submitAttempt"
              >
                Submit Exam
              </UButton>

              <UButton
                v-else
                class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold cursor-pointer shadow-2xs text-[11px] py-1 px-3"
                size="xs"
                @click="submitPaperAttempt"
              >
                Finish Paper Attempt
              </UButton>
            </div>
          </div>
        </div>

        <!-- Mode 1: Interactive Online Mode (Left side PDF Viewer + Right side Answer Sheet) -->
        <template v-if="activeViewMode === 'interactive'">
          <PdfSplitViewer
            :exam="examStore.activeExam"
            :current-question="examStore.currentQuestion"
            :current-question-index="examStore.currentQuestionIndex"
            :answers="examStore.answers"
            :pdf-url="examStore.activeExam.pdfUrl"
            @select="handleSelectOption"
            @confidence="handleSetConfidence"
            @go-to="(idx) => examStore.goToQuestion(idx)"
            @previous="examStore.previousQuestion()"
            @next="examStore.nextQuestion()"
          />
        </template>

        <!-- Mode 2: OMR Paper Practice Mode (Full PDF Document display for paper practice) -->
        <template v-else-if="activeViewMode === 'omr'">
          <div class="bg-[var(--surface-sunken)] rounded-lg border border-[var(--border)] overflow-hidden shadow-sm flex flex-col h-[calc(100vh-190px)] min-h-[580px]">
            <div class="bg-[var(--surface-raised)] py-1.5 px-3 border-b border-[var(--border)] flex flex-wrap justify-between items-center gap-2 text-xs">
              <div class="flex items-center gap-2 font-bold text-[var(--text-primary)]">
                <UIcon name="i-heroicons-printer" class="w-4 h-4 text-[var(--accent)]" />
                <span>Paper Practice Mode — {{ localFileName || 'Load Official ITPEC Exam PDF' }}</span>
              </div>

              <div class="flex items-center gap-3">
                <!-- Zoom Controls for OMR Paper Mode -->
                <div class="flex items-center gap-1 bg-[var(--surface-sunken)] px-2 py-0.5 rounded border border-[var(--border-subtle)]">
                  <button
                    @click="zoomOmrOut"
                    class="w-5 h-5 flex items-center justify-center hover:bg-[var(--surface-overlay)] rounded font-bold cursor-pointer text-[var(--text-primary)]"
                    title="Zoom Out"
                  >
                    -
                  </button>
                  <button
                    @click="resetOmrZoom"
                    class="font-mono px-1 font-bold text-[11px] hover:text-[var(--accent)] cursor-pointer"
                    title="Reset Zoom to 100%"
                  >
                    {{ omrZoom }}%
                  </button>
                  <button
                    @click="zoomOmrIn"
                    class="w-5 h-5 flex items-center justify-center hover:bg-[var(--surface-overlay)] rounded font-bold cursor-pointer text-[var(--text-primary)]"
                    title="Zoom In"
                  >
                    +
                  </button>
                </div>

                <label class="text-[var(--text-secondary)] hover:text-[var(--accent)] flex items-center gap-1 font-bold text-[11px] cursor-pointer">
                  <UIcon name="i-heroicons-folder-open" class="w-3.5 h-3.5" />
                  <span>{{ activePdfUrl ? 'Switch Local PDF' : 'Open Local PDF' }}</span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    class="hidden"
                    @change="loadLocalPdf"
                  >
                </label>

                <button
                  v-if="isLocalPdf"
                  type="button"
                  class="text-[var(--text-tertiary)] hover:text-[var(--error)] font-bold text-[11px] cursor-pointer"
                  @click="clearLocalPdf"
                >
                  Clear
                </button>

                <a
                  :href="officialArchiveUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-[var(--accent)] hover:underline flex items-center gap-1 font-bold text-[11px]"
                >
                  <UIcon name="i-heroicons-arrow-top-right-on-square" class="w-3.5 h-3.5" />
                  <span>Official ITPEC Archive</span>
                </a>
              </div>
            </div>

            <iframe
              v-if="activePdfUrl"
              :key="`${activePdfUrl}-${omrZoom}`"
              :src="`${activePdfUrl}#toolbar=0&navpanes=0&zoom=${omrZoom}`"
              class="w-full h-full border-0 bg-white"
              title="PhilNITS Exam Paper PDF"
            ></iframe>

            <div v-else class="flex flex-col items-center justify-center h-full p-8 text-center space-y-4 max-w-lg mx-auto">
              <UIcon name="i-heroicons-document-text" class="w-12 h-12 text-[var(--accent)]" />
              <div class="space-y-2">
                <h3 class="text-sm font-bold text-[var(--text-primary)]">Paper Practice Mode</h3>
                <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Download the official exam booklet directly from ITPEC (copyrights are retained by ITPEC), then open your downloaded PDF locally or answer on a printed OMR bubble sheet.
                </p>
                <p v-if="examStore.activeExam.sourceAttribution" class="text-[11px] font-mono text-[var(--text-tertiary)]">
                  {{ examStore.activeExam.sourceAttribution }}
                </p>
              </div>

              <div class="flex flex-wrap items-center justify-center gap-2.5">
                <a
                  :href="officialArchiveUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold transition-colors"
                >
                  <UIcon name="i-heroicons-arrow-down-tray" class="w-4 h-4" />
                  <span>Download Official ZIP from ITPEC</span>
                </a>
                <label class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] hover:bg-[var(--surface-overlay)] text-[var(--text-primary)] text-xs font-bold cursor-pointer transition-colors">
                  <UIcon name="i-heroicons-folder-open" class="w-4 h-4" />
                  <span>Open Downloaded PDF</span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    class="hidden"
                    @change="loadLocalPdf"
                  >
                </label>
              </div>
            </div>
          </div>
        </template>
      </template>

    </div>

    <!-- Not found state -->
    <div v-else class="py-16 text-center bg-[var(--surface-raised)] rounded-xl border border-[var(--border)] max-w-md mx-auto">
      <UIcon name="i-heroicons-exclamation-triangle" class="w-10 h-10 text-[var(--error)] mx-auto mb-3" />
      <h3 class="text-[var(--text-secondary)] font-semibold">Exam document not found</h3>
      <p class="text-xs text-[var(--text-tertiary)] mt-1.5">The requested exam ID is invalid or missing.</p>
      <NuxtLink to="/dashboard/exams" class="inline-block mt-5">
        <UButton class="bg-[var(--accent)] text-white font-bold cursor-pointer">Return to Practice Exams</UButton>
      </NuxtLink>
    </div>

    <!-- Quit Confirmation Modal -->
    <ConfirmationModal
      v-model="showQuitModal"
      title="Quit Exam?"
      message="Are you sure you want to quit the exam session? Unsaved progress will be discarded."
      confirm-label="Quit Exam"
      type="error"
      icon="i-heroicons-exclamation-triangle"
      @confirm="executeQuit"
    />

    <!-- Submit Confirmation Modal -->
    <ConfirmationModal
      v-model="showSubmitModal"
      title="Submit Exam for Grading?"
      :message="submitMessage"
      confirm-label="Grade Answers"
      :type="examStore.unansweredCount > 0 ? 'error' : 'success'"
      :icon="examStore.unansweredCount > 0 ? 'i-heroicons-exclamation-triangle' : 'i-heroicons-check-circle'"
      @confirm="executeSubmit"
    />

    <!-- OMR Paper Submit Confirmation Modal -->
    <ConfirmationModal
      v-model="showPaperSubmitModal"
      title="Finish Paper Practice?"
      message="This will save your paper attempt as a pending session so you can upload your OMR answer sheet photo for instant grading."
      confirm-label="Complete Paper Session"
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
import { examDataUtils } from '~/utils/exam-data'
import { useLocalExamPdf } from '~/composables/useLocalExamPdf'

definePageMeta({
  layout: 'dashboard'
})

const route = useRoute()
const router = useRouter()
const examStore = useExamStore()
const examId = route.params.id as string

const examTitle = computed(() => {
  const active = examStore.activeExam
  if (!active) return 'Active Exam Session - PhilNITS Lab'
  return `${active.examType} ${active.year} ${active.season} - PhilNITS Lab`
})

useHead({
  title: examTitle
})

const loading = ref(true)
const showDetailedReview = ref(false)

const isOMRMode = computed(() => route.query.mode === 'omr')
const activeViewMode = ref<'interactive' | 'omr'>(isOMRMode.value ? 'omr' : 'interactive')

const { activePdfUrl, isLocalPdf, localFileName, loadLocalPdf, clearLocalPdf } = useLocalExamPdf(() => examStore.activeExam?.pdfUrl)
const officialArchiveUrl = computed(() => {
  const active = examStore.activeExam
  if (!active) return 'https://itpec.org/pastexamqa/ip.html'
  return active.officialArchiveUrl || active.officialSourceUrl || (active.examType === 'FE' ? 'https://itpec.org/pastexamqa/fe.html' : 'https://itpec.org/pastexamqa/ip.html')
})

import { useStorage } from '@vueuse/core'

const omrZoom = useStorage('philnits_omr_zoom_pref', 100)
const zoomOmrIn = () => {
  if (omrZoom.value < 200) omrZoom.value += 10
}
const zoomOmrOut = () => {
  if (omrZoom.value > 45) omrZoom.value -= 10
}
const resetOmrZoom = () => {
  omrZoom.value = 100
}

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
    submitMessage.value = 'Are you ready to grade your exam session?'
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
