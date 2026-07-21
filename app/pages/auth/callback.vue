<template>
  <div class="min-h-screen bg-[var(--surface-base)] flex items-center justify-center text-[var(--text-primary)] animate-enter">
    <div class="text-center space-y-4">
      <LoadingSpinner message="Securing authentication handshake..." />
    </div>
  </div>
</template>

<script setup lang="ts">
import { watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '~/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const supabaseUser = useSupabaseUser()

// Watch for the Supabase user ref to be populated by the callback handler
watch(supabaseUser, async (user) => {
  if (user) {
    try {
      await authStore.init()
      router.push('/dashboard')
    } catch (e) {
      console.error('Callback error:', e)
      router.push('/auth')
    }
  }
}, { immediate: true })

onMounted(() => {
  // Fallback safety timeout if oauth fails or returns no user within 6 seconds
  setTimeout(() => {
    if (!supabaseUser.value) {
      router.push('/auth')
    }
  }, 6000)
})
</script>
