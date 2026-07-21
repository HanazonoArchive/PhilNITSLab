<template>
  <div class="bg-[var(--surface-raised)] rounded-xl p-5 border border-[var(--border)] transition-all duration-200">
    <!-- Header info: Question index, Topic, Difficulty -->
    <div class="flex flex-wrap justify-between items-center gap-2 mb-5 border-b border-[var(--border)] pb-3.5">
      <div class="flex items-center gap-2.5">
        <span class="text-xs font-medium tracking-wider text-[var(--text-tertiary)] uppercase">Question {{ question.number }} of {{ total }}</span>
        <span class="text-xs px-2 py-0.5 bg-[var(--accent-muted)] text-[var(--accent)] rounded-md font-medium border border-[var(--accent-border)]">
          {{ question.topic }}
        </span>
        <span class="text-xs px-2 py-0.5 rounded-md font-medium" :class="difficultyClass">
          {{ question.difficulty }}
        </span>
      </div>
      <div v-if="timeSpent !== undefined" class="text-xs text-[var(--text-tertiary)] flex items-center gap-1.5 font-mono bg-[var(--surface-sunken)] px-2.5 py-1 rounded-md border border-[var(--border-subtle)]">
        <UIcon name="i-heroicons-clock" class="w-3.5 h-3.5 flex-shrink-0" />
        <span>{{ formatTime(timeSpent) }}</span>
      </div>
    </div>

    <!-- Question Markup -->
    <div class="prose prose-invert max-w-none text-[var(--text-primary)] mb-7 leading-relaxed text-sm">
      <div v-html="question.question"></div>
    </div>

    <!-- Multiple Choice Options (A, B, C, D) -->
    <div class="grid grid-cols-1 gap-2.5">
      <button
        v-for="option in question.options"
        :key="option.id"
        @click="selectOption(option.id)"
        class="w-full text-left p-3.5 rounded-lg border text-sm transition-all duration-150 flex items-center justify-between group"
        :class="[
          selected === option.id 
            ? 'border-[var(--accent)] bg-[var(--accent-muted)] text-[var(--accent)]' 
            : 'border-[var(--border)] hover:border-[var(--text-tertiary)] hover:bg-[var(--surface-overlay)] text-[var(--text-secondary)]',
          disabled && option.id === question.correctAnswer 
            ? 'border-[var(--success)]! bg-[var(--success-muted)]! text-[var(--success)]!' 
            : '',
          disabled && option.id === selected && selected !== question.correctAnswer 
            ? 'border-[var(--error)]! bg-[var(--error-muted)]! text-[var(--error)]!' 
            : '',
          disabled ? 'cursor-not-allowed' : 'cursor-pointer'
        ]"
        :disabled="disabled"
      >
        <span class="flex items-center gap-2.5">
          <span 
            class="w-6 h-6 rounded-md flex items-center justify-center text-xs font-mono font-medium"
            :class="[
              selected === option.id 
                ? 'bg-[var(--accent)] text-[var(--surface-base)]' 
                : 'bg-[var(--surface-overlay)] text-[var(--text-tertiary)] group-hover:bg-[var(--border)]'
            ]"
          >
            {{ option.id }}
          </span>
          <span>{{ option.text }}</span>
        </span>
        
        <!-- Validation Icons -->
        <span v-if="disabled && option.id === question.correctAnswer" class="text-[var(--success)] text-xs bg-[var(--success-muted)] px-2 py-1 rounded-md border border-[var(--success-border)] flex items-center gap-1">
          <UIcon name="i-heroicons-check-circle" class="w-3.5 h-3.5" />
          <span>Correct Answer</span>
        </span>
        <span v-else-if="disabled && option.id === selected && selected !== question.correctAnswer" class="text-[var(--error)] text-xs bg-[var(--error-muted)] px-2 py-1 rounded-md border border-[var(--error-border)] flex items-center gap-1">
          <UIcon name="i-heroicons-x-circle" class="w-3.5 h-3.5" />
          <span>Your Choice</span>
        </span>
      </button>
    </div>

    <!-- Confidence Level Assessment (active exam only) -->
    <div v-if="!disabled" class="mt-7 border-t border-[var(--border)] pt-5">
      <p class="text-xs font-medium text-[var(--text-tertiary)] tracking-wider uppercase mb-3">Self-Assessed Confidence Level</p>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="level in confidenceLevels"
          :key="level.value"
          @click="setConfidence(level.value)"
          class="px-3.5 py-2 rounded-lg text-xs font-medium transition-all duration-150 border cursor-pointer flex items-center gap-1.5"
          :class="[
            confidence === level.value 
              ? level.activeClass
              : 'bg-[var(--surface-sunken)] text-[var(--text-tertiary)] border-[var(--border-subtle)] hover:bg-[var(--surface-overlay)] hover:text-[var(--text-secondary)]'
          ]"
        >
          <UIcon :name="level.icon" class="w-3.5 h-3.5" />
          <span>{{ level.label }}</span>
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
      
      <div v-if="question.conceptTags.length > 0" class="flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-3">
        <span 
          v-for="tag in question.conceptTags" 
          :key="tag" 
          class="text-xs px-2 py-0.5 bg-[var(--surface-overlay)] text-[var(--text-tertiary)] border border-[var(--border)] rounded-md"
        >
          #{{ tag }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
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

const confidenceLevels = [
  { label: 'Guess', value: 2, icon: 'i-heroicons-variable', activeClass: 'bg-[var(--warning-muted)] text-[var(--warning)] border-[var(--warning-border)]' },
  { label: 'Heard of it', value: 3, icon: 'i-heroicons-cloud', activeClass: 'bg-[var(--accent-muted)] text-[var(--accent)] border-[var(--accent-border)]' },
  { label: 'Know it', value: 5, icon: 'i-heroicons-shield-check', activeClass: 'bg-[var(--success-muted)] text-[var(--success)] border-[var(--success-border)]' }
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
