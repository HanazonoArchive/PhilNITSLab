<template>
  <div class="space-y-6 max-w-4xl mx-auto">
    <!-- Header -->
    <div>
      <h1 class="text-xl font-bold text-[var(--text-primary)]">OMR Answer Sheet Grading</h1>
      <p class="text-[var(--text-secondary)] text-sm">Upload a photo of your printed OMR bubble sheet for instant automatic grading.</p>
    </div>

    <!-- OMR Session / Exam Selection Card -->
    <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-4">
      <div class="space-y-1.5">
        <label class="text-xs text-[var(--text-tertiary)] font-bold uppercase tracking-wider block">1. Select Exam Target</label>
        <div class="relative w-full">
          <select 
            v-model="selectedExamId" 
            class="w-full bg-[var(--surface-base)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition-colors duration-150 appearance-none cursor-pointer pr-10"
          >
            <option value="" disabled selected hidden>
              Select an exam paper to grade...
            </option>

            <!-- Pending Paper Sessions Group -->
            <optgroup v-if="pendingAttempts.length > 0" label="Pending Paper Sessions">
              <option 
                v-for="s in pendingAttempts" 
                :key="s.id" 
                :value="s.examId"
                class="bg-[var(--surface-raised)] text-[var(--text-primary)] font-bold"
              >
                [Pending Session] {{ s.examType }} {{ s.year }} {{ s.season }} (Started {{ formatDate(s.completedAt) }})
              </option>
            </optgroup>

            <!-- All Available Exams Group -->
            <optgroup label="All Practice Exams">
              <option 
                v-for="exam in availableExams" 
                :key="exam.id" 
                :value="exam.id"
                class="bg-[var(--surface-raised)] text-[var(--text-primary)]"
              >
                {{ exam.title || `${exam.examType} ${exam.year} ${exam.season}` }} (ID: {{ exam.id }})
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

    <!-- Main Section: Upload Area or Processing/Preview -->
    <div v-if="selectedExamId" class="space-y-6 animate-enter">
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

    <!-- Graded Result Card -->
    <div v-if="gradingResult && selectedExam" class="space-y-5 pt-5 border-t border-[var(--border)] animate-enter">
      <div class="bg-[var(--accent-muted)] border border-[var(--accent-border)] p-3.5 rounded-lg text-[var(--accent)] text-sm flex items-center justify-between">
        <span class="flex items-center gap-2 font-bold">
          <UIcon name="i-heroicons-camera" class="w-4.5 h-4.5 flex-shrink-0" />
          <span>OMR Scanning Complete (Accuracy Confidence: {{ Math.round(scanConfidence * 100) }}%)</span>
        </span>
        <NuxtLink :to="`/dashboard/exams/${selectedExam.id}`">
          <UButton size="xs" variant="ghost" class="text-[var(--accent)] font-bold cursor-pointer">
            Review Questions
          </UButton>
        </NuxtLink>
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
import { useRoute } from 'vue-router'
import { examDataUtils } from '~/utils/exam-data'
import { useAnalyticsStore } from '~/stores/analytics'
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
  const ex = availableExams.value.find(e => e.id === selectedExamId.value)
  if (!ex) return selectedExamId.value
  return ex.title || `${ex.examType} ${ex.year} ${ex.season}`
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
  if (!selectedFile.value || !selectedExamId.value) return
  
  gradingInProgress.value = true
  gradingResult.value = null
  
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
      // Record completed submission into analytics store
      await analyticsStore.recordSubmission(
        fullExam,
        data.answers,
        data.result,
        0
      )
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
