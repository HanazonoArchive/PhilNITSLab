<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-[#0e0d12]/85 backdrop-blur-xs" @click="handleCancel"></div>
        
        <!-- Modal Card -->
        <div class="relative w-full max-w-sm bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl shadow-xl p-5 space-y-4 animate-enter">
          <div class="flex items-start gap-3">
            <div 
              class="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
              :class="iconBgClass"
            >
              <UIcon :name="icon" class="w-5 h-5" :class="iconTextClass" />
            </div>
            <div class="space-y-1 flex-1">
              <h3 class="text-sm font-semibold text-[var(--text-primary)]">{{ title }}</h3>
              <p class="text-xs text-[var(--text-secondary)] leading-relaxed">{{ message }}</p>
            </div>
          </div>
          
          <div class="flex justify-end gap-2 pt-1">
            <UButton 
              v-if="showCancel"
              variant="outline"
              class="border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-overlay)] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
              @click="handleCancel"
            >
              {{ cancelLabel }}
            </UButton>
            <UButton 
              class="font-semibold px-3.5 py-1.5 rounded-lg text-xs cursor-pointer"
              :class="confirmButtonClass"
              @click="handleConfirm"
            >
              {{ confirmLabel }}
            </UButton>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  modelValue: boolean
  title?: string
  message?: string
  icon?: string
  type?: 'warning' | 'info' | 'success' | 'error'
  confirmLabel?: string
  cancelLabel?: string
  showCancel?: boolean
}>(), {
  title: 'Confirm Action',
  message: 'Are you sure you want to proceed?',
  icon: 'i-heroicons-exclamation-triangle',
  type: 'warning',
  confirmLabel: 'Confirm',
  cancelLabel: 'Cancel',
  showCancel: true
})

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()

const handleConfirm = () => {
  emit('update:modelValue', false)
  emit('confirm')
}

const handleCancel = () => {
  emit('update:modelValue', false)
  emit('cancel')
}

const iconBgClass = computed(() => {
  switch (props.type) {
    case 'success':
      return 'bg-[var(--success-muted)] border border-[var(--success-border)]'
    case 'error':
      return 'bg-[var(--error-muted)] border border-[var(--error-border)]'
    case 'warning':
      return 'bg-[var(--warning-muted)] border border-[var(--warning-border)]'
    default:
      return 'bg-[var(--accent-muted)] border border-[var(--accent-border)]'
  }
})

const iconTextClass = computed(() => {
  switch (props.type) {
    case 'success':
      return 'text-[var(--success)]'
    case 'error':
      return 'text-[var(--error)]'
    case 'warning':
      return 'text-[var(--warning)]'
    default:
      return 'text-[var(--accent)]'
  }
})

const confirmButtonClass = computed(() => {
  switch (props.type) {
    case 'error':
      return 'bg-[var(--error)] hover:bg-[var(--error)]/90 text-white'
    case 'success':
      return 'bg-[var(--success)] hover:bg-[var(--success)]/90 text-white'
    default:
      return 'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--surface-base)]'
  }
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
