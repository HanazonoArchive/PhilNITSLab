<template>
  <div 
    class="border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 relative"
    :class="[
      isDragging 
        ? 'border-[var(--accent)] bg-[var(--accent-muted)]' 
        : 'border-[var(--border)] hover:border-[var(--text-tertiary)] hover:bg-[var(--surface-raised)]'
    ]"
    @dragover.prevent="isDragging = true"
    @dragleave.prevent="isDragging = false"
    @drop.prevent="handleDrop"
    @click="triggerFileSelect"
  >
    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      class="hidden"
      @change="handleFileChange"
    />
    
    <div class="space-y-3 cursor-pointer">
      <div class="w-14 h-14 bg-[var(--accent-muted)] text-[var(--accent)] border border-[var(--accent-border)] rounded-xl flex items-center justify-center mx-auto">
        <UIcon name="i-heroicons-camera" class="w-6 h-6" />
      </div>
      <div>
        <p class="text-sm font-semibold text-[var(--text-primary)]">Upload filled bubble sheet</p>
        <p class="text-xs text-[var(--text-secondary)] mt-1 max-w-sm mx-auto leading-relaxed">
          Drop your answer sheet scan or image here, or select from your device to grade instantly.
        </p>
      </div>
      <div class="flex justify-center gap-3 pt-1">
        <UButton 
          icon="i-heroicons-camera" 
          class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--surface-base)] font-semibold px-4 py-2 rounded-lg cursor-pointer"
        >
          Select File
        </UButton>
      </div>
      <p class="text-xs text-[var(--text-tertiary)] font-mono">Supports JPG, PNG, WebP · Max 10MB</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  (e: 'select', file: File): void
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)

const triggerFileSelect = () => {
  fileInput.value?.click()
}

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    emit('select', file)
  }
}

const handleDrop = (event: DragEvent) => {
  isDragging.value = false
  const file = event.dataTransfer?.files?.[0]
  if (file) {
    emit('select', file)
  }
}
</script>
