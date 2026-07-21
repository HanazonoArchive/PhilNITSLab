<template>
  <div class="bg-[var(--surface-raised)] rounded-xl p-5 border border-[var(--border)] shadow-sm transition-all duration-200">
    <!-- Header info: Question index, Topic, Difficulty, Diagram Type Badge -->
    <div class="flex flex-wrap justify-between items-center gap-2 mb-5 border-b border-[var(--border)] pb-3.5">
      <div class="flex items-center gap-2.5 flex-wrap">
        <span class="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">Question {{ question.number }} of {{ total }}</span>
        <span class="text-xs px-2.5 py-0.5 bg-[var(--accent-muted)] text-[var(--accent)] rounded-md font-bold border border-[var(--accent-border)]">
          {{ question.topic && question.topic !== 'General IT' ? question.topic : 'PhilNITS Exam' }}
        </span>
        <span class="text-xs px-2.5 py-0.5 rounded-md font-bold" :class="difficultyClass">
          {{ question.difficulty }}
        </span>
        <span v-if="question.diagramType" class="text-xs px-2 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-md font-semibold flex items-center gap-1">
          <UIcon name="i-heroicons-photo" class="w-3.5 h-3.5" />
          <span>{{ formatDiagramType(question.diagramType) }}</span>
        </span>
      </div>
      <div v-if="timeSpent !== undefined" class="text-xs text-[var(--text-primary)] flex items-center gap-1.5 font-mono bg-[var(--surface-sunken)] px-2.5 py-1 rounded-md border border-[var(--border)]">
        <UIcon name="i-heroicons-clock" class="w-3.5 h-3.5 flex-shrink-0 text-[var(--accent)]" />
        <span class="font-bold">{{ formatTime(timeSpent) }}</span>
      </div>
    </div>

    <!-- Question Markup -->
    <div class="prose prose-invert max-w-none text-[var(--text-primary)] mb-5 leading-relaxed text-sm font-medium">
      <div v-html="question.question"></div>
    </div>

    <!-- Embedded Exam Diagram / Image Figures -->
    <div v-if="question.images && question.images.length > 0" class="mb-7 space-y-4">
      <div 
        v-for="(img, idx) in question.images" 
        :key="idx"
        class="bg-[var(--surface-sunken)] rounded-xl border border-[var(--border-subtle)] p-3 overflow-hidden shadow-inner group relative"
      >
        <div class="flex items-center justify-between text-xs text-[var(--text-tertiary)] mb-2 px-1 font-medium">
          <span class="flex items-center gap-1.5">
            <UIcon name="i-heroicons-document-magnifying-glass" class="w-4 h-4 text-[var(--accent)]" />
            <span>{{ img.caption || `Figure ${idx + 1}` }}</span>
          </span>
          <button 
            @click="openLightbox(img.url, img.caption || `Figure ${idx + 1}`)"
            class="text-[var(--accent)] hover:underline flex items-center gap-1 font-bold cursor-pointer text-xs"
          >
            <UIcon name="i-heroicons-magnifying-glass-plus" class="w-4 h-4" />
            <span>Zoom & Inspect Scale</span>
          </button>
        </div>

        <div 
          class="relative flex justify-center items-center bg-black/40 rounded-lg p-2 overflow-auto max-h-[420px] cursor-pointer"
          @click="openLightbox(img.url, img.caption || `Figure ${idx + 1}`)"
        >
          <img 
            :src="img.url" 
            :alt="img.alt || `Exam diagram Q${question.number}`"
            class="max-w-full h-auto object-contain rounded transition-transform duration-200 group-hover:scale-[1.01]"
          />
          <div class="absolute bottom-3 right-3 bg-[var(--surface-base)]/90 backdrop-blur-xs text-[var(--text-primary)] px-2.5 py-1 rounded-md text-xs border border-[var(--border)] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 shadow-md">
            <UIcon name="i-heroicons-arrows-pointing-out" class="w-3.5 h-3.5" />
            <span>Click to Enlarge</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Multiple Choice Options (A, B, C, D) -->
    <div class="grid grid-cols-1 gap-2.5">
      <button
        v-for="option in question.options"
        :key="option.id"
        @click="selectOption(option.id)"
        class="w-full text-left p-3.5 rounded-lg text-sm transition-all duration-150 flex items-center justify-between group shadow-2xs"
        :class="[
          selected === option.id 
            ? 'border-2 border-[var(--accent)] bg-[var(--accent-muted)] text-[var(--accent)] font-bold shadow-sm' 
            : 'border border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--surface-overlay)] text-[var(--text-primary)] font-semibold',
          disabled && option.id === question.correctAnswer 
            ? 'border-2 border-[var(--success)]! bg-[var(--success-muted)]! text-[var(--success)]! font-bold' 
            : '',
          disabled && option.id === selected && selected !== question.correctAnswer 
            ? 'border-2 border-[var(--error)]! bg-[var(--error-muted)]! text-[var(--error)]! font-bold' 
            : '',
          disabled ? 'cursor-not-allowed' : 'cursor-pointer'
        ]"
        :disabled="disabled"
      >
        <span class="flex items-center gap-3">
          <span 
            class="w-6.5 h-6.5 rounded-md flex items-center justify-center text-xs font-mono font-bold border"
            :class="[
              selected === option.id 
                ? 'bg-[var(--accent)] text-white border-[var(--accent)]' 
                : 'bg-[var(--surface-overlay)] text-[var(--text-primary)] border-[var(--border)] group-hover:border-[var(--accent)]'
            ]"
          >
            {{ option.id }}
          </span>
          <span class="font-semibold">{{ option.text }}</span>
        </span>
        
        <!-- Validation Icons -->
        <span v-if="disabled && option.id === question.correctAnswer" class="text-[var(--success)] text-xs bg-[var(--success-muted)] px-2 py-1 rounded-md border border-[var(--success-border)] flex items-center gap-1 font-bold">
          <UIcon name="i-heroicons-check-circle" class="w-3.5 h-3.5" />
          <span>Correct Answer</span>
        </span>
        <span v-else-if="disabled && option.id === selected && selected !== question.correctAnswer" class="text-[var(--error)] text-xs bg-[var(--error-muted)] px-2 py-1 rounded-md border border-[var(--error-border)] flex items-center gap-1 font-bold">
          <UIcon name="i-heroicons-x-circle" class="w-3.5 h-3.5" />
          <span>Your Choice</span>
        </span>
      </button>
    </div>

    <!-- Confidence Level Assessment (active exam only) -->
    <div v-if="!disabled" class="mt-7 border-t border-[var(--border)] pt-5">
      <div class="flex items-center justify-between mb-3">
        <p class="text-xs font-bold text-[var(--text-primary)] tracking-wider uppercase">Self-Assessed Confidence Level</p>
        <span class="text-xs text-[var(--text-tertiary)] font-medium" v-if="!confidence">Select one level:</span>
        <span class="text-xs text-[var(--success)] font-bold flex items-center gap-1" v-else>
          <UIcon name="i-heroicons-check-circle" class="w-3.5 h-3.5" />
          <span>Recorded</span>
        </span>
      </div>
      <div class="flex flex-wrap gap-2.5">
        <button
          v-for="level in confidenceLevels"
          :key="level.value"
          @click="setConfidence(level.value)"
          class="px-4 py-2.5 rounded-lg text-xs transition-all duration-150 border-2 cursor-pointer flex items-center gap-2 shadow-xs"
          :class="[
            confidence === level.value 
              ? level.activeClass
              : 'bg-[var(--surface-sunken)] text-[var(--text-secondary)] border-[var(--border)] hover:bg-[var(--surface-overlay)] hover:border-[var(--accent)] font-semibold'
          ]"
        >
          <UIcon :name="level.icon" class="w-4 h-4" />
          <span class="font-bold">{{ level.label }}</span>
          <UIcon v-if="confidence === level.value" name="i-heroicons-check" class="w-4 h-4 ml-1" />
        </button>
      </div>
    </div>

    <!-- Explanation & Concept Tags (revealed after submission) -->
    <div 
      v-if="disabled" 
      class="mt-7 p-5 bg-[var(--surface-sunken)] rounded-lg border border-[var(--border-subtle)] animate-enter"
    >
      <div class="flex items-center gap-2 mb-2.5">
        <UIcon name="i-heroicons-light-bulb" class="w-4.5 h-4.5 text-[var(--accent)] flex-shrink-0" />
        <h4 class="text-sm font-semibold text-[var(--accent)] uppercase tracking-wide">Explanation & Rationale</h4>
      </div>
      <p class="text-sm text-[var(--text-secondary)] leading-relaxed mb-3.5" v-html="question.explanation"></p>
      
      <div v-if="question.conceptTags && question.conceptTags.length > 0" class="flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-3">
        <span 
          v-for="tag in question.conceptTags" 
          :key="tag" 
          class="text-xs px-2 py-0.5 bg-[var(--surface-overlay)] text-[var(--text-tertiary)] border border-[var(--border)] rounded-md"
        >
          #{{ tag }}
        </span>
      </div>
    </div>

    <!-- Diagram Scale Lightbox Modal -->
    <Teleport to="body">
      <div 
        v-if="lightboxOpen" 
        class="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
        @click.self="closeLightbox"
      >
        <div class="relative max-w-5xl w-full bg-[var(--surface-raised)] border border-[var(--border)] rounded-2xl p-5 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
          <!-- Lightbox Header -->
          <div class="flex justify-between items-center border-b border-[var(--border)] pb-3">
            <h3 class="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
              <UIcon name="i-heroicons-magnifying-glass-plus" class="w-5 h-5 text-[var(--accent)]" />
              <span>{{ lightboxTitle }} — High-Resolution Scale Viewer</span>
            </h3>
            <button 
              @click="closeLightbox"
              class="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] p-1.5 rounded-lg hover:bg-[var(--surface-overlay)] cursor-pointer"
            >
              <UIcon name="i-heroicons-x-mark" class="w-6 h-6" />
            </button>
          </div>

          <!-- Lightbox Image Viewport with Zoom -->
          <div class="flex-1 bg-black/60 rounded-xl border border-[var(--border-subtle)] overflow-auto p-4 flex items-center justify-center min-h-[300px]">
            <img 
              :src="lightboxUrl" 
              :alt="lightboxTitle" 
              class="object-contain max-h-[70vh] w-auto rounded transition-transform duration-200"
              :style="{ transform: `scale(${zoomScale})` }"
            />
          </div>

          <!-- Lightbox Zoom Toolbar -->
          <div class="flex justify-between items-center pt-2">
            <span class="text-xs text-[var(--text-tertiary)] font-mono">Zoom Scale: {{ Math.round(zoomScale * 100) }}%</span>
            <div class="flex items-center gap-2">
              <button 
                @click="zoomOut" 
                class="px-3 py-1.5 bg-[var(--surface-overlay)] hover:bg-[var(--surface-sunken)] border border-[var(--border)] rounded-lg text-xs font-semibold cursor-pointer text-[var(--text-primary)]"
              >
                - Zoom Out
              </button>
              <button 
                @click="resetZoom" 
                class="px-3 py-1.5 bg-[var(--surface-overlay)] hover:bg-[var(--surface-sunken)] border border-[var(--border)] rounded-lg text-xs font-semibold cursor-pointer text-[var(--text-primary)]"
              >
                100% Reset
              </button>
              <button 
                @click="zoomIn" 
                class="px-3 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-lg text-xs font-semibold cursor-pointer shadow-sm"
              >
                + Zoom In
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Question } from '~/types/exam'

const props = defineProps<{
  question: Question
  total: number
  selected?: string
  confidence?: number
  disabled?: boolean
  timeSpent?: number
}>()

const emit = defineEmits<{
  (e: 'select', optionId: string): void
  (e: 'confidence', level: number): void
}>()

const lightboxOpen = ref(false)
const lightboxUrl = ref('')
const lightboxTitle = ref('')
const zoomScale = ref(1.0)

const openLightbox = (url: string, title: string) => {
  lightboxUrl.value = url
  lightboxTitle.value = title
  zoomScale.value = 1.0
  lightboxOpen.value = true
}

const closeLightbox = () => {
  lightboxOpen.value = false
  lightboxUrl.value = ''
  zoomScale.value = 1.0
}

const zoomIn = () => {
  if (zoomScale.value < 2.5) zoomScale.value += 0.25
}

const zoomOut = () => {
  if (zoomScale.value > 0.5) zoomScale.value -= 0.25
}

const resetZoom = () => {
  zoomScale.value = 1.0
}

const formatDiagramType = (type?: string) => {
  switch (type) {
    case 'flowchart': return 'Flowchart / Trace'
    case 'logic_circuit': return 'Logic Gates Circuit'
    case 'network_topology': return 'Network Topology'
    case 'er_diagram': return 'ER Diagram / DB Schema'
    case 'data_table': return 'Data Table'
    case 'code_snippet': return 'Pseudocode / Program'
    default: return 'Diagram Figure'
  }
}

const confidenceLevels = [
  { label: 'Guess', value: 2, icon: 'i-heroicons-variable', activeClass: 'bg-amber-500 text-white border-amber-600 font-bold shadow-sm ring-2 ring-amber-500/20' },
  { label: 'Heard of it', value: 3, icon: 'i-heroicons-cloud', activeClass: 'bg-blue-600 text-white border-blue-700 font-bold shadow-sm ring-2 ring-blue-500/20' },
  { label: 'Know it', value: 5, icon: 'i-heroicons-shield-check', activeClass: 'bg-emerald-600 text-white border-emerald-700 font-bold shadow-sm ring-2 ring-emerald-500/20' }
]

const difficultyClass = computed(() => {
  switch (props.question.difficulty) {
    case 'Easy':
      return 'bg-[var(--success-muted)] text-[var(--success)] border border-[var(--success-border)]'
    case 'Medium':
      return 'bg-[var(--warning-muted)] text-[var(--warning)] border border-[var(--warning-border)]'
    case 'Hard':
      return 'bg-[var(--error-muted)] text-[var(--error)] border border-[var(--error-border)]'
    default:
      return 'bg-[var(--surface-overlay)] text-[var(--text-tertiary)] border border-[var(--border)]'
  }
})

const selectOption = (optionId: string) => {
  if (!props.disabled) {
    emit('select', optionId)
  }
}

const setConfidence = (level: number) => {
  if (!props.disabled) {
    emit('confidence', level)
  }
}

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}
</script>
