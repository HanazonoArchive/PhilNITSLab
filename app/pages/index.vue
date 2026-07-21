<template>
  <div class="space-y-20 py-12 relative animate-enter">
    <!-- Hero Section -->
    <section class="text-center space-y-6 max-w-3xl mx-auto pt-8">
      <h1 class="text-4xl md:text-5xl font-bold text-[var(--text-primary)] leading-tight tracking-tight">
        Master Your PhilNITS Review<br />
        <span class="text-[var(--accent)]">With Data-Driven Insights</span>
      </h1>
      
      <p class="text-[var(--text-secondary)] text-base max-w-xl mx-auto leading-relaxed">
        Pass the Fundamentals (FE) and Information Processing (IP) exams. Grade physical answer sheets with AI, track topics, and test your self-confidence calibration.
      </p>

      <div class="flex flex-col sm:flex-row justify-center items-center gap-3 pt-2">
        <template v-if="isAuthenticated">
          <NuxtLink to="/dashboard" class="w-full sm:w-auto">
            <UButton 
              size="lg" 
              class="w-full sm:w-auto bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--surface-base)] font-semibold px-7 py-2.5 rounded-lg cursor-pointer"
            >
              Go to Dashboard
            </UButton>
          </NuxtLink>
        </template>
        <template v-else>
          <NuxtLink to="/auth" class="w-full sm:w-auto">
            <UButton 
              size="lg" 
              class="w-full sm:w-auto bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--surface-base)] font-semibold px-7 py-2.5 rounded-lg cursor-pointer"
            >
              Get Started Free
            </UButton>
          </NuxtLink>
          <UButton 
            size="lg" 
            variant="outline"
            class="w-full sm:w-auto border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-raised)] px-7 py-2.5 rounded-lg cursor-pointer"
            @click="handleMockSignIn"
          >
            Try Reviewer Offline
          </UButton>
        </template>
      </div>
    </section>

    <!-- Key Features Grid -->
    <section class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto stagger-enter">
      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-3">
        <div class="w-9 h-9 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center">
          <UIcon name="i-heroicons-document-text" class="w-4.5 h-4.5 text-[var(--accent)]" />
        </div>
        <h3 class="text-sm font-semibold text-[var(--text-primary)]">Mock Exams</h3>
        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
          Interactive full-length practice exams structured exactly like the actual PhilNITS FE and IP papers.
        </p>
      </div>
      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-3">
        <div class="w-9 h-9 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center">
          <UIcon name="i-heroicons-camera" class="w-4.5 h-4.5 text-[var(--accent)]" />
        </div>
        <h3 class="text-sm font-semibold text-[var(--text-primary)]">AI Grading OMR</h3>
        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
          Snap a photo of your printed OMR bubble sheets and upload it. Get automatic grading results in seconds.
        </p>
      </div>
      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-3">
        <div class="w-9 h-9 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center">
          <UIcon name="i-heroicons-academic-cap" class="w-4.5 h-4.5 text-[var(--accent)]" />
        </div>
        <h3 class="text-sm font-semibold text-[var(--text-primary)]">Confidence Calibrator</h3>
        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
          Matches your self-rated certainty against actual accuracy to train you to know what you do and don't know.
        </p>
      </div>
      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-3">
        <div class="w-9 h-9 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center">
          <UIcon name="i-heroicons-presentation-chart-line" class="w-4.5 h-4.5 text-[var(--accent)]" />
        </div>
        <h3 class="text-sm font-semibold text-[var(--text-primary)]">Mastery Analytics</h3>
        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
          Comprehensive topic tracking that isolates weaknesses (e.g. database keys, networking layers) to guide study.
        </p>
      </div>
    </section>

    <!-- OMR Demo Section -->
    <section class="max-w-4xl mx-auto bg-[var(--surface-raised)] p-7 md:p-10 rounded-xl border border-[var(--border)] flex flex-col md:flex-row items-center gap-8">
      <div class="flex-1 space-y-4">
        <h2 class="text-xl md:text-2xl font-bold text-[var(--text-primary)] leading-tight">
          Double your review speed with OMR sheet uploads
        </h2>
        <p class="text-sm text-[var(--text-secondary)] leading-relaxed">
          Prefer studying on paper? Print out our OMR bubble sheets, answer at your desk, and take a photo when finished. Our backend binarization algorithm checks each choice bubble to calculate your stats.
        </p>
        <div class="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
          <span class="flex items-center gap-1.5">
            <UIcon name="i-heroicons-check" class="w-3.5 h-3.5 text-[var(--success)]" />
            Pure grayscale thresholding
          </span>
          <span class="flex items-center gap-1.5">
            <UIcon name="i-heroicons-check" class="w-3.5 h-3.5 text-[var(--success)]" />
            Dynamic grid alignment
          </span>
        </div>
      </div>
      <div class="flex-1 w-full bg-[var(--surface-sunken)] border border-[var(--border)] p-4 rounded-lg">
        <!-- OMR scanner mock -->
        <div class="w-full space-y-2.5 font-mono text-xs text-[var(--text-tertiary)]">
          <div class="text-[var(--accent)] border-b border-[var(--border-subtle)] pb-2 font-semibold flex justify-between text-xs">
            <span>OMR GRADERSCAN</span>
            <span>STATUS: ALIGNED</span>
          </div>
          <div class="flex justify-between items-center">
            <span>Q1: [ ● ] A  [   ] B  [   ] C  [   ] D</span>
            <span class="text-[var(--success)] bg-[var(--success-muted)] px-2 py-0.5 rounded text-xs">98% Match</span>
          </div>
          <div class="flex justify-between items-center">
            <span>Q2: [   ] A  [ ● ] B  [   ] C  [   ] D</span>
            <span class="text-[var(--success)] bg-[var(--success-muted)] px-2 py-0.5 rounded text-xs">94% Match</span>
          </div>
          <div class="flex justify-between items-center">
            <span>Q3: [   ] A  [   ] B  [ ● ] C  [   ] D</span>
            <span class="text-[var(--success)] bg-[var(--success-muted)] px-2 py-0.5 rounded text-xs">99% Match</span>
          </div>
          <div class="flex justify-between items-center text-[var(--text-tertiary)]/50">
            <span>Q4: [   ] A  [   ] B  [   ] C  [   ] D</span>
            <span class="text-[var(--warning)] bg-[var(--warning-muted)] px-2 py-0.5 rounded text-xs">Unanswered</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '~/composables/useAuth'

useHead({
  title: 'PhilNITS Lab - Interactive Exam Preparation & Analytics'
})

definePageMeta({
  layout: 'default'
})

const { isAuthenticated, signInWithMock } = useAuth()

const handleMockSignIn = () => {
  signInWithMock()
}
</script>
