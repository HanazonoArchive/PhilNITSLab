<template>
  <div class="space-y-6 max-w-4xl mx-auto">
    <!-- Header -->
    <div>
      <h1 class="text-xl font-bold text-[var(--text-primary)]">AI Answer Sheet Grading</h1>
      <p class="text-[var(--text-secondary)] text-sm">Upload a photo of your printed OMR bubble sheet for instant automatic grading.</p>
    </div>

    <!-- OMR Session Selection (Always Visible) -->
    <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-4">
      <div class="space-y-1.5">
        <label class="text-xs text-[var(--text-tertiary)] font-medium uppercase tracking-wider block">1. Select Completed Paper Session</label>
        <div class="relative w-full">
          <select 
            v-model="targetSubmissionId" 
            :disabled="pendingAttempts.length === 0"
            class="w-full bg-[var(--surface-base)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition-colors duration-150 appearance-none cursor-pointer pr-10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="" disabled selected hidden v-if="!targetSubmissionId">
              Choose a completed paper mock attempt...
            </option>
            <option 
              v-for="opt in examOptions" 
              :key="opt.value" 
              :value="opt.value"
              class="bg-[var(--surface-raised)] text-[var(--text-primary)]"
            >
              {{ opt.label }}
            </option>
          </select>
          <!-- Custom Down Arrow Chevron -->
          <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[var(--text-secondary)]">
            <UIcon name="i-heroicons-chevron-down" class="w-4 h-4" />
          </div>
        </div>
        <p class="text-xs text-[var(--text-tertiary)]" v-if="pendingAttempts.length > 0">
          The grading engine will grade your OMR bubbles against this session's exam key.
        </p>
        <div class="p-4 bg-[var(--surface-sunken)] border border-[var(--border)] rounded-lg text-xs text-[var(--error)] flex items-center gap-2" v-else>
          <UIcon name="i-heroicons-exclamation-triangle" class="w-4 h-4 flex-shrink-0" />
          <span>No pending paper mock sessions found. Go to <NuxtLink to="/dashboard/exams" class="underline font-semibold text-[var(--accent)] hover:underline">Practice Exams</NuxtLink>, complete a paper exam session first, then come back here to grade it.</span>
        </div>
      </div>
    </div>

    <!-- Main Section: Upload Area or Processing/Preview (Enabled once session is selected) -->
    <div v-if="targetSubmissionId && pendingAttempts.length > 0" class="space-y-6 animate-enter">
      <!-- Upload area (if no file chosen yet) -->
      <div v-if="!selectedFile" class="space-y-5">
        <div class="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider pl-1">2. Upload Bubble Sheet Photo</div>
        <UploadArea @select="handleFileSelect" />
        
        <!-- Instructions Callout -->
        <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-4">
          <div class="space-y-3">
            <h4 class="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <UIcon name="i-heroicons-light-bulb" class="w-4.5 h-4.5 text-[var(--warning)]" />
              <span>How to prepare your answer sheet</span>
            </h4>
            <ul class="list-disc list-inside text-xs text-[var(--text-secondary)] space-y-1.5 leading-relaxed pl-1">
              <li>Ensure the page is flat, well-lit, and the entire sheet is within the photo frames.</li>
              <li>Mark bubbles cleanly using a dark pen or pencil. Avoid light markings or half-filled shapes.</li>
              <li>Double-check that the printed page corner registration marks are clearly visible.</li>
            </ul>
          </div>
          
          <div class="pt-3.5 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p class="text-xs text-[var(--text-secondary)]">Need a blank bubble sheet? Generate and print one directly from your browser.</p>
            <NuxtLink to="/print-omr" target="_blank">
              <UButton 
                icon="i-heroicons-printer"
                class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--surface-base)] font-semibold px-4 py-2 rounded-lg text-xs cursor-pointer flex items-center gap-1.5"
              >
                Print OMR Sheet
              </UButton>
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Preview & Action Panel (if file is chosen) -->
      <div v-else class="bg-[var(--surface-raised)] rounded-xl p-5 border border-[var(--border)] space-y-5">
        <div class="flex justify-between items-center border-b border-[var(--border)] pb-3.5">
          <h3 class="font-semibold text-[var(--text-primary)] text-sm">2. Grade Selected Bubble Sheet</h3>
          <UButton 
            variant="ghost" 
            class="text-[var(--error)] hover:bg-[var(--error-muted)] cursor-pointer text-xs"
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
                <label class="text-xs text-[var(--text-tertiary)] font-medium uppercase tracking-wider block">File Name</label>
                <p class="text-sm font-medium text-[var(--text-primary)] truncate">{{ selectedFile.name }}</p>
                <p class="text-xs text-[var(--text-tertiary)] font-mono">{{ formatBytes(selectedFile.size) }}</p>
              </div>
              
              <div class="space-y-1 bg-[var(--surface-sunken)] p-3 rounded-lg border border-[var(--border-subtle)]">
                <label class="text-xs text-[var(--text-tertiary)] font-medium uppercase tracking-wider block">Selected Attempt</label>
                <p class="text-sm font-semibold text-[var(--accent)]">{{ selectedAttemptLabel }}</p>
              </div>
            </div>

            <!-- Grade Button -->
            <div class="pt-3.5 border-t border-[var(--border)] flex flex-col gap-2">
              <UButton
                :loading="gradingInProgress"
                icon="i-heroicons-bolt"
                class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--surface-base)] font-semibold py-2.5 rounded-lg cursor-pointer w-full flex justify-center"
                @click="submitForGrading"
              >
                Grade This Sheet
              </UButton>
              
              <UButton
                variant="outline"
                class="border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg py-2.5 cursor-pointer w-full flex justify-center"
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

    <!-- Graded Result Card -->
    <div v-if="gradingResult && selectedExam" class="space-y-5 pt-5 border-t border-[var(--border)] animate-enter">
      <div class="bg-[var(--accent-muted)] border border-[var(--accent-border)] p-3.5 rounded-lg text-[var(--accent)] text-sm flex items-center gap-2">
        <UIcon name="i-heroicons-camera" class="w-4.5 h-4.5 flex-shrink-0" />
        <span>OMR Grading complete. (Scan Confidence: {{ Math.round(scanConfidence * 100) }}%)</span>
      </div>
      
      <ExamResults :result="gradingResult" :exam="selectedExam" />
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
import { examDataUtils } from '~/utils/exam-data'
import { useAnalyticsStore } from '~/stores/analytics'
import type { Exam, ExamResult } from '~/types/exam'

definePageMeta({
  layout: 'dashboard'
})

useHead({
  title: 'Upload Answer Sheet - PhilNITS Lab'
})

const selectedFile = ref<File | null>(null)
const imagePreviewUrl = ref('')
const targetSubmissionId = ref('')
const gradingInProgress = ref(false)
const gradingResult = ref<ExamResult | null>(null)
const selectedExam = ref<Exam | null>(null)
const scanConfidence = ref(0)
const showErrorModal = ref(false)

const analyticsStore = useAnalyticsStore()

const pendingAttempts = computed(() => {
  return analyticsStore.pendingSubmissions
})

onMounted(async () => {
  try {
    await analyticsStore.fetchSubmissions()
    const route = useRoute()
    const queryId = route.query.id as string
    if (queryId && pendingAttempts.value.some(p => p.id === queryId)) {
      targetSubmissionId.value = queryId
    } else if (pendingAttempts.value.length > 0) {
      targetSubmissionId.value = pendingAttempts.value[0]?.id || ''
    }
  } catch (err) {
    console.error('Failed to load pending submissions for OMR config:', err)
  }
})

const examOptions = computed(() => {
  if (pendingAttempts.value.length === 0) {
    return []
  }
  return pendingAttempts.value.map(s => ({
    value: s.id,
    label: `${s.examType} ${s.year} ${s.season} (Completed ${formatDate(s.completedAt)})`
  }))
})

const selectedAttemptLabel = computed(() => {
  const target = pendingAttempts.value.find(s => s.id === targetSubmissionId.value)
  if (!target) return ''
  return `${target.examType} ${target.year} ${target.season}`
})

const handleFileSelect = (file: File) => {
  selectedFile.value = file
  imagePreviewUrl.value = URL.createObjectURL(file)
  gradingResult.value = null
  selectedExam.value = null
}

const resetUploader = () => {
  selectedFile.value = null
  imagePreviewUrl.value = ''
  gradingResult.value = null
  selectedExam.value = null
}

const submitForGrading = async () => {
  if (!selectedFile.value || !targetSubmissionId.value) return
  
  const targetSubmission = analyticsStore.submissions.find(s => s.id === targetSubmissionId.value)
  if (!targetSubmission) return
  const examId = targetSubmission.examId
  
  gradingInProgress.value = true
  gradingResult.value = null
  
  const formData = new FormData()
  formData.append('file', selectedFile.value)
  formData.append('examId', examId)

  try {
    const data: any = await $fetch('/api/grade', {
      method: 'POST',
      body: formData
    })

    gradingResult.value = data.result
    scanConfidence.value = data.confidence

    const fullExam = await examDataUtils.getExamById(examId)
    selectedExam.value = fullExam

    if (data.result && fullExam) {
      // Update local submission item directly
      targetSubmission.result = data.result
      targetSubmission.answers = data.answers
      targetSubmission.completedAt = new Date().toISOString()
      
      const authStore = useAuthStore()
      if (authStore.isAuthenticated && !authStore.isMock) {
        try {
          const supabase = useSupabaseClient()
          const { data: { session } } = await supabase.auth.getSession()
          const headers: Record<string, string> = {}
          if (session?.access_token) {
            headers.Authorization = `Bearer ${session.access_token}`
          }

          await $fetch('/api/submissions', {
            method: 'PUT',
            headers,
            body: {
              submissionId: targetSubmission.id,
              score: data.result.score,
              correctCount: data.result.correct,
              wrongCount: data.result.wrong,
              answers: data.answers,
              topicBreakdown: data.result.topicBreakdown
            }
          })
        } catch (dbErr) {
          console.error('Failed to save graded submission in DB:', dbErr)
        }
      }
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
