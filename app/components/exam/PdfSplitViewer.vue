<template>
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[calc(100vh-140px)] min-h-[580px] overflow-hidden">
    <!-- Left Pane: Official PDF Document Viewer (8 cols on lg - 2/3 width) -->
    <div class="lg:col-span-8 bg-[var(--surface-sunken)] rounded-lg border border-[var(--border)] overflow-hidden flex flex-col h-full shadow-sm">
      <!-- PDF Header Bar -->
      <div class="bg-[var(--surface-raised)] border-b border-[var(--border)] px-3 py-1.5 flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <div class="flex items-center gap-2 font-bold text-[var(--text-primary)] truncate">
          <UIcon name="i-heroicons-document-text" class="w-4 h-4 text-[var(--accent)] flex-shrink-0" />
          <span class="truncate text-[11px]">{{ localFileName || exam.title || `${exam.examType} ${exam.year} ${exam.season} Official Exam Document` }}</span>
        </div>

        <div class="flex items-center gap-3 flex-shrink-0">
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
            v-if="officialDownloadUrl"
            :href="officialDownloadUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-[var(--accent)] hover:underline flex items-center gap-1 font-bold text-[11px]"
          >
            <UIcon name="i-heroicons-arrow-top-right-on-square" class="w-3.5 h-3.5" />
            <span>Official ITPEC Archive</span>
          </a>
        </div>
      </div>

      <!-- Viewer Frame Container -->
      <div class="flex-1 bg-neutral-950 overflow-auto p-0.5 flex justify-center items-start relative h-full">
        <iframe
          v-if="activePdfUrl"
          :src="`${activePdfUrl}#toolbar=0&navpanes=0&view=FitH`"
          class="w-full h-full border-0 rounded bg-white"
          title="PhilNITS Official Exam Document"
        ></iframe>

        <!-- Official Source Link & Local PDF Loader -->
        <div v-else class="flex flex-col items-center justify-center h-full text-center p-6 space-y-4 max-w-lg my-auto text-neutral-300">
          <div class="w-12 h-12 bg-[var(--surface-overlay)] text-[var(--accent)] rounded-lg flex items-center justify-center border border-[var(--border)] shadow-md">
            <UIcon name="i-heroicons-document-magnifying-glass" class="w-6 h-6" />
          </div>
          <div class="space-y-2">
            <h4 class="text-sm font-bold text-white">Official Exam Booklet Hosted by ITPEC</h4>
            <p class="text-xs text-neutral-300 leading-relaxed">
              Past examination PDFs remain copyrighted by ITPEC (copyrights are not waived), so PhilNITS Lab links directly to the official source rather than rehosting the files.
            </p>
            <p v-if="exam.sourceAttribution" class="text-[11px] font-mono text-neutral-400">
              {{ exam.sourceAttribution }}
            </p>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <a
              v-if="officialDownloadUrl"
              :href="officialDownloadUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold transition-colors"
            >
              <UIcon name="i-heroicons-arrow-down-tray" class="w-4 h-4" />
              <span>Download Official ZIP from ITPEC</span>
            </a>

            <label class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-neutral-600 hover:border-neutral-400 bg-neutral-900 text-neutral-100 text-xs font-bold cursor-pointer transition-colors">
              <UIcon name="i-heroicons-folder-open" class="w-4 h-4" />
              <span>Open Downloaded PDF Here</span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                class="hidden"
                @change="loadLocalPdf"
              />
            </label>
          </div>

          <div class="flex items-center gap-4 text-[11px] text-neutral-400 pt-1">
            <a
              :href="officialPageUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:text-white underline"
            >
              ITPEC Past Exams Index
            </a>
            <span>&middot;</span>
            <a
              href="https://philnits.org/review"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:text-white underline"
            >
              PhilNITS Official Review Links
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- Right Pane: Digital Answer Sheet (4 cols on lg - 1/3 width) -->
    <div class="lg:col-span-4 flex flex-col justify-between gap-3 h-full overflow-hidden">
      <!-- Active Question Input Card (Compact UI) -->
      <div class="bg-[var(--surface-raised)] rounded-xl p-3.5 border border-[var(--border)] shadow-sm space-y-3 flex-shrink-0">
        <!-- Question Indicator & Topic Tag (Smaller text) -->
        <div class="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
          <div class="flex items-center gap-1.5">
            <span class="text-[11px] font-mono font-bold text-[var(--accent)] uppercase bg-[var(--accent-muted)] px-2 py-0.5 rounded border border-[var(--accent-border)]">
              Q{{ currentQuestionIndex + 1 }}
            </span>
            <span class="text-[11px] text-[var(--text-tertiary)] font-semibold">of {{ exam.questions.length }}</span>
          </div>

          <span class="text-[11px] px-2 py-0.5 bg-[var(--surface-sunken)] text-[var(--text-secondary)] rounded font-bold border border-[var(--border-subtle)] truncate max-w-[170px]">
            {{ currentQuestion?.topic && currentQuestion.topic !== 'General IT' ? currentQuestion.topic : `PhilNITS ${exam.examType} Exam` }}
          </span>
        </div>

        <!-- Answer Options Choices (A, B, C, D - Compact) -->
        <div class="space-y-1.5">
          <div class="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-wider">Select Answer Choice:</div>

          <div class="grid grid-cols-1 gap-1.5">
            <button
              v-for="choice in ['A', 'B', 'C', 'D']"
              :key="choice"
              @click="emit('select', choice)"
              class="w-full py-1.5 px-3 rounded-lg text-xs font-bold transition-all duration-150 flex items-center justify-between border cursor-pointer group"
              :class="[
                answers[currentQuestionIndex]?.selected === choice
                  ? 'border-2 border-[var(--accent)] bg-[var(--accent-muted)] text-[var(--accent)] shadow-2xs'
                  : 'border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--surface-overlay)] text-[var(--text-primary)] font-semibold'
              ]"
              :disabled="disabled"
            >
              <div class="flex items-center gap-2.5">
                <span 
                  class="w-5 h-5 rounded flex items-center justify-center text-[10px] font-mono font-bold border"
                  :class="[
                    answers[currentQuestionIndex]?.selected === choice
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--surface-overlay)] text-[var(--text-primary)] border-[var(--border)] group-hover:border-[var(--accent)]'
                  ]"
                >
                  {{ choice }}
                </span>
                <span class="text-xs font-bold">Option {{ choice }}</span>
              </div>

              <UIcon 
                v-if="answers[currentQuestionIndex]?.selected === choice" 
                name="i-heroicons-check-circle" 
                class="w-4 h-4 text-[var(--accent)]" 
              />
            </button>
          </div>
        </div>

        <!-- Navigation Controls (Moved to TOP of Confidence Level - Compact) -->
        <div v-if="!disabled" class="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
          <UButton
            :disabled="currentQuestionIndex === 0"
            @click="handlePrevious"
            variant="outline"
            icon="i-heroicons-arrow-left"
            class="border-[var(--border)] text-[var(--text-primary)] font-bold cursor-pointer text-xs flex-1 justify-center py-1 px-2.5"
          >
            Previous
          </UButton>

          <UButton
            :disabled="currentQuestionIndex === exam.questions.length - 1"
            @click="handleNext"
            icon="i-heroicons-arrow-right"
            trailing
            class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold cursor-pointer shadow-xs text-xs flex-1 justify-center py-1 px-2.5"
          >
            Next Question
          </UButton>
        </div>

      </div>

      <!-- Quick Navigator Grid (Compact & Fits Screen) -->
      <div class="bg-[var(--surface-raised)] p-3 rounded-xl border border-[var(--border)] shadow-sm flex-1 flex flex-col justify-between min-h-0 overflow-hidden">
        <div class="flex justify-between items-center border-b border-[var(--border-subtle)] pb-1.5 flex-shrink-0">
          <span class="text-[10px] text-[var(--text-secondary)] font-bold uppercase tracking-wider">Answer Grid Navigator</span>
          <span class="text-[11px] font-mono font-bold text-[var(--accent)]">
            {{ answeredCount }} / {{ exam.questions.length }} Answered
          </span>
        </div>

        <!-- Scrollable 10-column Grid (Compact h-7 button height) -->
        <div class="grid grid-cols-5 sm:grid-cols-10 gap-1 overflow-y-auto flex-1 min-h-0 p-0.5 my-1">
          <button
            v-for="(q, idx) in exam.questions"
            :key="q.id"
            @click="emit('goTo', idx)"
            class="h-7 rounded text-[10px] font-mono font-bold transition cursor-pointer flex flex-col items-center justify-between py-0.5 relative shadow-2xs"
            :class="getGridButtonClass(idx)"
          >
            <span class="leading-none text-[9.5px] font-bold">{{ idx + 1 }}</span>
            <span v-if="answers[idx]?.selected" class="text-[8px] font-black font-sans leading-none pb-0.5">
              {{ answers[idx]?.selected }}
            </span>
            <span v-else class="h-1"></span>
          </button>
        </div>

        <!-- Navigator Color Legend (Compact) -->
        <div class="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[9px] font-mono text-[var(--text-tertiary)] pt-1 border-t border-[var(--border-subtle)] flex-shrink-0">
          <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-blue-400"></span> Answered</span>
          <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-rose-500"></span> Skipped</span>
          <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-neutral-600"></span> Unanswered</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import type { Exam, Question, UserAnswer } from '~/types/exam'
import { useLocalExamPdf } from '~/composables/useLocalExamPdf'

const props = defineProps<{
  exam: Exam
  currentQuestion: Question | null | undefined
  currentQuestionIndex: number
  answers: UserAnswer[]
  pdfUrl?: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'select', optionId: string): void
  (e: 'confidence', level: number): void
  (e: 'goTo', index: number): void
  (e: 'previous'): void
  (e: 'next'): void
}>()

const { activePdfUrl, isLocalPdf, localFileName, loadLocalPdf, clearLocalPdf } = useLocalExamPdf(() => props.pdfUrl)

const officialPageUrl = computed(() =>
  props.exam.officialSourceUrl ||
  (props.exam.examType === 'FE' ? 'https://itpec.org/pastexamqa/fe.html' : 'https://itpec.org/pastexamqa/ip.html')
)
const officialDownloadUrl = computed(() => props.exam.officialArchiveUrl || officialPageUrl.value)

// Track question indices that user has navigated past / skipped
const visitedQuestions = shallowRef<Set<number>>(new Set())

const handlePrevious = () => {
  emit('previous')
}

const handleNext = () => {
  // Mark current question index as visited when pressing Next
  const nextSet = new Set(visitedQuestions.value)
  nextSet.add(props.currentQuestionIndex)
  visitedQuestions.value = nextSet
  emit('next')
}

const answeredCount = computed(() => {
  return props.answers.filter(a => !!a.selected).length
})

const getGridButtonClass = (idx: number) => {
  const ans = props.answers[idx]
  const hasAnswer = !!ans?.selected
  const isVisited = visitedQuestions.value.has(idx)

  let colorStyle = ''

  if (hasAnswer) {
    // Answered -> BLUE
    colorStyle = 'bg-[var(--accent-muted)] text-[var(--accent)] border border-[var(--accent-border)] font-bold'
  } else if (!hasAnswer && isVisited) {
    // Skipped -> RED
    colorStyle = 'bg-[var(--error-muted)] text-[var(--error)] border border-[var(--error-border)] font-bold'
  } else {
    // Default Unanswered -> GRAY
    colorStyle = 'bg-[var(--surface-sunken)] text-[var(--text-secondary)] border border-[var(--border)] font-semibold'
  }

  // Highlight Active Question Index
  if (idx === props.currentQuestionIndex) {
    colorStyle += ' ring-2 ring-[var(--accent)] shadow-sm font-black'
  }

  return colorStyle
}
</script>
