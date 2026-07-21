<template>
  <div class="bg-[var(--surface-raised)] rounded-xl p-7 border border-[var(--border)] space-y-5">
    <!-- Header -->
    <div class="text-center space-y-2.5">
      <div class="inline-flex p-2.5 bg-[var(--accent-muted)] border border-[var(--accent-border)] rounded-xl mb-1">
        <img src="~/assets/images/logo.svg" alt="PhilNITS Lab Logo" class="w-9 h-9" />
      </div>
      <h1 class="text-xl font-bold text-[var(--text-primary)]">Access PhilNITS Lab</h1>
      <p class="text-xs text-[var(--text-secondary)] max-w-xs mx-auto leading-relaxed">
        Log in to track interactive scores, grade OMR paper bubble sheets, and unlock full performance analytics.
      </p>
    </div>

    <!-- Actions -->
    <div class="space-y-3 pt-3">
      <!-- GitHub Sign In -->
      <UButton
        block
        icon="i-simple-icons-github"
        class="bg-[#24292e] hover:bg-[#2f363d] text-white border border-[#3f4448] font-semibold py-2.5 rounded-lg cursor-pointer flex justify-center items-center gap-2.5 transition duration-150"
        @click="handleGitHubSignIn"
        :loading="loading"
      >
        Sign In with GitHub
      </UButton>
      
      <!-- Mock Sign In -->
      <UButton
        block
        variant="outline"
        icon="i-heroicons-key"
        class="border-[var(--border)] hover:bg-[var(--surface-overlay)] text-[var(--text-secondary)] font-semibold py-2.5 rounded-lg cursor-pointer flex justify-center items-center gap-2 transition duration-150"
        @click="handleMockSignIn"
        :disabled="loading"
      >
        Try Mock Reviewer (Offline)
      </UButton>
    </div>

    <!-- Footer -->
    <div class="text-center text-xs text-[var(--text-tertiary)] border-t border-[var(--border-subtle)] pt-3.5">
      By continuing, you agree to local storage cookies for session persistence.
    </div>
    <!-- Auth Error Alert Modal -->
    <ConfirmationModal
      v-model="showAuthErrorModal"
      title="GitHub Sign-in Failed"
      message="We encountered an authentication error. The system is falling back to offline mock reviewer mode."
      confirm-label="Proceed"
      :show-cancel="false"
      type="error"
      icon="i-heroicons-exclamation-circle"
      @confirm="handleMockSignIn"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuth } from '~/composables/useAuth'

useHead({
  title: 'Sign In - PhilNITS Lab'
})

definePageMeta({
  layout: 'auth'
})

const { signInWithGitHub, signInWithMock, loading } = useAuth()
const showAuthErrorModal = ref(false)

const handleGitHubSignIn = async () => {
  try {
    await signInWithGitHub()
  } catch (err) {
    showAuthErrorModal.value = true
  }
}

const handleMockSignIn = () => {
  signInWithMock()
}
</script>
