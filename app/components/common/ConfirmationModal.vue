<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-slate-950/70 backdrop-blur-xs" @click="handleCancel"></div>
        
        <!-- Modal Card -->
        <div class="relative w-full max-w-sm bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl shadow-2xl p-5 space-y-4 animate-enter">
          <div class="flex items-start gap-3">
            <div 
              class="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
              :class="iconBgClass"
            >
              <UIcon :name="icon" class="w-5 h-5" :class="iconTextClass" />
            </div>
            <div class="space-y-1 flex-1">
              <h3 class="text-sm font-bold text-[var(--text-primary)]">{{ title }}</h3>
              <p class="text-xs text-[var(--text-secondary)] leading-relaxed">{{ message }}</p>
            </div>
          </div>
          
          <div class="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <button 
              v-if="showCancel"
              class="btn-nuxt btn-nuxt-secondary px-3.5 py-1.5 rounded-md text-xs font-semibold"
              @click="handleCancel"
            >
              {{ cancelLabel }}
            </button>
            <button 
              class="btn-nuxt px-3.5 py-1.5 rounded-md text-xs font-bold"
              :class="confirmButtonClass"
              @click="handleConfirm"
            >
              {{ confirmLabel }}
            </button>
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
      return 'bg-[var(--error)] hover:opacity-95 text-white shadow-xs'
    case 'success':
      return 'bg-[var(--success)] hover:opacity-95 text-white shadow-xs'
    default:
      return 'btn-nuxt-primary'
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
