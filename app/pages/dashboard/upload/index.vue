<template>
  <div class="space-y-6 animate-enter max-w-6xl mx-auto">
    <!-- Header -->
    <div>
      <h1 class="text-xl font-bold text-[var(--text-primary)]">OMR Answer Sheet Grading</h1>
      <p class="text-[var(--text-secondary)] text-sm">Upload a photo of your printed OMR answer sheet to grade it instantly.</p>
    </div>

    <!-- Exam Select Dropdown (Hidden when results are shown) -->
    <div v-if="!gradingResult" class="space-y-2">
      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-4 shadow-xs">
        <div class="space-y-1.5">
          <label class="text-xs font-bold text-[var(--text-tertiary)] uppercase tracking-wider pl-1">
            1. Select Practice Exam Target
          </label>
          <div class="relative w-full">
            <select 
              v-model="selectedExamId" 
              class="w-full bg-[var(--surface-base)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition-colors duration-150 appearance-none cursor-pointer pr-10"
            >
              <option value="" disabled selected hidden>
                Select an exam paper to grade...
              </option>

              <!-- Pending Paper Sessions Group -->
              <optgroup v-if="pendingAttempts.length > 0" label="Active Session Attempts">
                <option 
                  v-for="s in pendingAttempts" 
                  :key="s.id" 
                  :value="s.examId"
                  class="bg-[var(--surface-raised)] text-[var(--text-primary)] font-bold"
                >
                  Active Attempt: {{ getExamLabel(s.examId) }}
                </option>
              </optgroup>

              <!-- All Available Exams Group -->
              <optgroup label="Available Practice Exams">
                <option 
                  v-for="exam in availableExams" 
                  :key="exam.id" 
                  :value="exam.id"
                  class="bg-[var(--surface-raised)] text-[var(--text-primary)]"
                >
                  {{ exam.title || `${exam.examType} Exam, ${exam.season} ${exam.year}` }}
                </option>
              </optgroup>
            </select>
            
            <!-- Custom Chevron Arrow -->
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[var(--text-secondary)]">
              <UIcon name="i-heroicons-chevron-down" class="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Section: Upload Area or Processing/Preview -->
    <div v-if="selectedExamId && !gradingResult" class="space-y-6 animate-enter">
      <!-- Upload area (if no file chosen yet) -->
      <div v-if="!selectedFile" class="space-y-3">
        <div class="text-xs font-bold text-[var(--text-tertiary)] uppercase tracking-wider pl-1">2. Upload Bubble Sheet Photo</div>
        <UploadArea @select="handleFileSelect" />
      </div>

      <!-- Preview & Action Panel (if file is chosen) -->
      <div v-else class="bg-[var(--surface-raised)] rounded-xl p-5 border border-[var(--border)] space-y-5">
        <div class="flex justify-between items-center border-b border-[var(--border)] pb-3.5">
          <h3 class="font-bold text-[var(--text-primary)] text-sm">2. Grade Selected Bubble Sheet</h3>
          <UButton 
            variant="ghost" 
            class="text-[var(--error)] hover:bg-[var(--error-muted)] cursor-pointer text-xs font-bold"
            @click="resetUploader"
          >
            Remove File
          </UButton>
        </div>

        <div class="flex flex-col md:flex-row gap-5">
          <!-- Image Preview Column -->
          <div class="flex-1 bg-[var(--surface-sunken)] rounded-lg border border-[var(--border-subtle)] overflow-hidden flex items-center justify-center p-4">
            <img 
              :src="imagePreviewUrl" 
              alt="Uploaded Bubble Sheet" 
              class="max-h-96 w-auto object-contain rounded"
            />
          </div>

          <!-- Configurations Column -->
          <div class="flex-1 space-y-5 justify-between flex flex-col">
            <div class="space-y-4">
              <div class="space-y-1">
                <label class="text-xs text-[var(--text-tertiary)] font-bold uppercase tracking-wider block">File Name</label>
                <p class="text-sm font-bold text-[var(--text-primary)] truncate">{{ selectedFile.name }}</p>
                <p class="text-xs text-[var(--text-tertiary)] font-mono">{{ formatBytes(selectedFile.size) }}</p>
              </div>
              
              <div class="space-y-1 bg-[var(--surface-sunken)] p-3 rounded-lg border border-[var(--border-subtle)]">
                <label class="text-xs text-[var(--text-tertiary)] font-bold uppercase tracking-wider block">Selected Exam Target</label>
                <p class="text-sm font-bold text-[var(--accent)]">{{ selectedExamLabel }}</p>
              </div>
            </div>

            <!-- Grade Button -->
            <div class="pt-3.5 border-t border-[var(--border)] flex flex-col gap-2">
              <UButton
                :loading="gradingInProgress"
                icon="i-heroicons-bolt"
                class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold py-2.5 rounded-lg cursor-pointer w-full flex justify-center shadow-xs"
                @click="submitForGrading"
              >
                Grade This Sheet Now
              </UButton>
              
              <UButton
                variant="outline"
                class="border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-bold rounded-lg py-2.5 cursor-pointer w-full flex justify-center"
                @click="resetUploader"
                :disabled="gradingInProgress"
              >
                Cancel
              </UButton>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Graded Result Card (Prominently displayed at top when completed) -->
    <div v-if="gradingResult && selectedExam" class="space-y-5 animate-enter">
      <div class="bg-[var(--accent-muted)] border border-[var(--accent-border)] p-4 rounded-xl text-[var(--accent)] text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <span class="flex items-center gap-2 font-bold">
          <UIcon name="i-heroicons-camera" class="w-5 h-5 flex-shrink-0 animate-bounce" />
          <span>OMR Scanning Complete (Accuracy Confidence: {{ Math.round(scanConfidence * 100) }}%)</span>
        </span>
        <div class="flex items-center gap-2">
          <UButton 
            size="xs" 
            variant="outline"
            class="border-[var(--accent-border)] text-[var(--accent)] hover:bg-[var(--accent-border)]/20 font-bold px-3 py-1.5 rounded-lg cursor-pointer transition duration-150"
            @click="resetUploader"
          >
            Grade Another Sheet
          </UButton>
          <NuxtLink v-if="activeSubmissionId" :to="`/dashboard/results/${activeSubmissionId}`">
            <UButton size="xs" class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold px-3 py-1.5 rounded-lg cursor-pointer transition duration-150">
              Review Answers
            </UButton>
          </NuxtLink>
        </div>
      </div>
      
      <ExamResults :result="gradingResult" :exam="selectedExam" />
    </div>

    <!-- Instructions Callout (ALWAYS VISIBLE AT ALL TIMES) -->
    <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-4 shadow-xs">
      <div class="space-y-3">
        <h4 class="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <UIcon name="i-heroicons-light-bulb" class="w-4.5 h-4.5 text-[var(--warning)]" />
          <span>How to prepare your answer sheet</span>
        </h4>
        <ul class="list-disc list-inside text-xs text-[var(--text-secondary)] space-y-1.5 leading-relaxed pl-1">
          <li>Ensure the page is flat, well-lit, and the entire sheet is inside the photo frame.</li>
          <li>Shade bubbles completely using a dark pen or pencil. Avoid light markings.</li>
          <li>Make sure the four black corner registration marks are clearly visible.</li>
        </ul>
      </div>
      
      <div class="pt-3.5 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p class="text-xs text-[var(--text-secondary)]">Need a blank bubble sheet? Generate and print one directly from your browser.</p>
        <NuxtLink to="/print-omr" target="_blank">
          <UButton 
            icon="i-heroicons-printer"
            class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold px-4 py-2 rounded-lg text-xs cursor-pointer flex items-center gap-1.5 shadow-xs"
          >
            Print OMR Sheet
          </UButton>
        </NuxtLink>
      </div>
    </div>
    
    <!-- Error Alert Modal -->
    <ConfirmationModal
      v-model="showErrorModal"
      title="Grading Failed"
      message="Please make sure the uploaded image is flat, well-lit, and matches the correct template, then try again."
      confirm-label="Okay"
      :show-cancel="false"
      type="error"
      icon="i-heroicons-x-circle"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { examDataUtils } from '~/utils/exam-data'
import { useAnalyticsStore } from '~/stores/analytics'
import { useAuthStore } from '~/stores/auth'
import type { Exam, ExamResult } from '~/types/exam'

definePageMeta({
  layout: 'dashboard'
})

useHead({
  title: 'Upload Answer Sheet - PhilNITS Lab'
})

const route = useRoute()
const analyticsStore = useAnalyticsStore()

const availableExams = ref<Partial<Exam>[]>([])
const selectedExamId = ref('')
const selectedFile = ref<File | null>(null)
const imagePreviewUrl = ref('')
const gradingInProgress = ref(false)
const gradingResult = ref<ExamResult | null>(null)
const selectedExam = ref<Exam | null>(null)
const scanConfidence = ref(0)
const showErrorModal = ref(false)
const activeSubmissionId = ref('')

const pendingAttempts = computed(() => {
  return analyticsStore.pendingSubmissions
})

onMounted(async () => {
  try {
    const list = await examDataUtils.getAvailableExams()
    availableExams.value = list
    await analyticsStore.fetchSubmissions()

    const queryId = route.query.id as string
    if (queryId) {
      const matchSubmission = analyticsStore.submissions.find(s => s.id === queryId)
      if (matchSubmission) {
        selectedExamId.value = matchSubmission.examId
      } else {
        selectedExamId.value = queryId
      }
    } else if (pendingAttempts.value.length > 0) {
      selectedExamId.value = pendingAttempts.value[0]?.examId || ''
    } else if (list.length > 0) {
      selectedExamId.value = list[0]?.id || ''
    }
  } catch (err) {
    console.error('Failed to load available exams for OMR config:', err)
  }
})

const selectedExamLabel = computed(() => {
  return getExamLabel(selectedExamId.value)
})

const getExamLabel = (examId: string) => {
  const ex = availableExams.value.find(e => e.id === examId)
  if (!ex) return examId
  return ex.title || `${ex.examType} ${ex.season} ${ex.year}`
}

const handleFileSelect = (file: File) => {
  if (imagePreviewUrl.value) {
    URL.revokeObjectURL(imagePreviewUrl.value)
  }
  selectedFile.value = file
  imagePreviewUrl.value = URL.createObjectURL(file)
  gradingResult.value = null
  selectedExam.value = null
}

const resetUploader = () => {
  if (imagePreviewUrl.value) {
    URL.revokeObjectURL(imagePreviewUrl.value)
  }
  selectedFile.value = null
  imagePreviewUrl.value = ''
  gradingResult.value = null
  selectedExam.value = null
}

const submitForGrading = async () => {
  if (!selectedFile.value || !selectedExamId.value) return
  
  gradingInProgress.value = true
  gradingResult.value = null
  activeSubmissionId.value = ''
  
  const formData = new FormData()
  formData.append('file', selectedFile.value)
  formData.append('examId', selectedExamId.value)

  try {
    const data: any = await $fetch('/api/grade', {
      method: 'POST',
      body: formData
    })

    gradingResult.value = data.result
    scanConfidence.value = data.confidence

    const fullExam = await examDataUtils.getExamById(selectedExamId.value)
    selectedExam.value = fullExam

    if (data.result && fullExam) {
      const authStore = useAuthStore()
      const pendingAttempt = pendingAttempts.value.find(s => s.examId === selectedExamId.value)
      let createdSubmissionId = ''

      if (authStore.isAuthenticated && !authStore.isMock) {
        try {
          const supabase = useSupabaseClient()
          const { data: { session } } = await supabase.auth.getSession()
          const headers: Record<string, string> = {}
          if (session?.access_token) {
            headers.Authorization = `Bearer ${session.access_token}`
          }

          if (pendingAttempt) {
            // Update existing pending session attempt (PUT)
            await $fetch('/api/submissions', {
              method: 'PUT',
              headers,
              body: {
                submissionId: pendingAttempt.id,
                score: data.result.score,
                correctCount: data.result.correct,
                wrongCount: data.result.wrong,
                answers: data.answers,
                topicBreakdown: data.result.topicBreakdown
              }
            })
            createdSubmissionId = pendingAttempt.id
          } else {
            // Create a brand new submission (POST)
            const res = await $fetch<any>('/api/submissions', {
              method: 'POST',
              headers,
              body: {
                examId: selectedExamId.value,
                score: data.result.score,
                correctCount: data.result.correct,
                wrongCount: data.result.wrong,
                totalQuestions: data.result.totalQuestions,
                timeTaken: 300,
                answers: data.answers,
                topicBreakdown: data.result.topicBreakdown
              }
            })
            if (res.success && res.data) {
              createdSubmissionId = res.data.id
            }
          }
        } catch (dbErr) {
          console.error('Failed to persist OMR results to Supabase:', dbErr)
        }
      }

      if (!createdSubmissionId) {
        createdSubmissionId = pendingAttempt?.id || Math.random().toString(36).substring(7)
      }

      activeSubmissionId.value = createdSubmissionId

      // Record completed submission locally (updates local reactive analytics store submissions array)
      const finalSubmission = {
        id: createdSubmissionId,
        userId: authStore.user?.id || 'guest',
        examId: fullExam.id,
        examType: fullExam.examType,
        year: fullExam.year,
        season: fullExam.season,
        answers: data.answers,
        result: data.result,
        completedAt: new Date().toISOString(),
        timeTaken: 300
      }

      analyticsStore.submissions = analyticsStore.submissions.filter(s => !(s.examId === fullExam.id && (s.result.topicBreakdown as any)?.__status === 'pending_grading'))
      analyticsStore.submissions.push(finalSubmission)
    }
  } catch (err) {
    console.error('OMR grading call failed:', err)
    showErrorModal.value = true
  } finally {
    gradingInProgress.value = false
  }
}

const formatBytes = (bytes: number) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr)
  return d.toLocaleString([], { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}
</script>
