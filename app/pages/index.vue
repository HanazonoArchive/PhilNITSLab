<template>
  <div class="space-y-16 py-10 relative animate-enter max-w-6xl mx-auto">
    <!-- Hero Section -->
    <section class="text-center space-y-6 max-w-3xl mx-auto pt-6">
      <div class="inline-flex items-center gap-2 px-3.5 py-1 bg-[var(--accent-muted)] border border-[var(--accent-border)] rounded-full text-xs font-bold text-[var(--accent)]">
        <UIcon name="i-heroicons-academic-cap" class="w-4 h-4" />
        <span>PhilNITS IP & FE Reviewer Portal</span>
      </div>

      <h1 class="text-4xl md:text-5xl font-black text-[var(--text-primary)] leading-tight tracking-tight">
        PhilNITS Exam Preparation,<br />
        <span class="text-[var(--accent)]">Simplified for Success</span>
      </h1>
      
      <p class="text-[var(--text-secondary)] text-sm md:text-base max-w-xl mx-auto leading-relaxed font-medium">
        Practice directly with official PhilNITS PDF exam documents, mark interactive answer sheets online, or grade printed OMR bubble sheets instantly.
      </p>

      <div class="flex flex-col sm:flex-row justify-center items-center gap-3 pt-2">
        <template v-if="isAuthenticated">
          <NuxtLink to="/dashboard" class="w-full sm:w-auto">
            <UButton 
              size="lg" 
              class="w-full sm:w-auto bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold px-8 py-3 rounded-xl cursor-pointer shadow-sm text-sm"
            >
              Go to Dashboard
            </UButton>
          </NuxtLink>
        </template>
        <template v-else>
          <NuxtLink to="/auth" class="w-full sm:w-auto">
            <UButton 
              size="lg" 
              class="w-full sm:w-auto bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold px-8 py-3 rounded-xl cursor-pointer shadow-sm text-sm"
            >
              Get Started Free
            </UButton>
          </NuxtLink>
          <UButton 
            size="lg" 
            variant="outline"
            class="w-full sm:w-auto border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--surface-raised)] font-bold px-8 py-3 rounded-xl cursor-pointer text-sm"
            @click="handleMockSignIn"
          >
            Try Reviewer Offline
          </UButton>
        </template>
      </div>
    </section>

    <!-- Key Features Grid -->
    <section class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 stagger-enter">
      <!-- Feature 1: Split PDF Viewer -->
      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-3 shadow-xs">
        <div class="w-10 h-10 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center border border-[var(--accent-border)]">
          <UIcon name="i-heroicons-document-duplicate" class="w-5 h-5 text-[var(--accent)]" />
        </div>
        <h3 class="text-sm font-bold text-[var(--text-primary)]">Split PDF Viewer</h3>
        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
          Read official exam PDFs on the left while marking choices A, B, C, or D on the digital answer sheet on the right.
        </p>
      </div>

      <!-- Feature 2: OMR Paper Practice -->
      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-3 shadow-xs">
        <div class="w-10 h-10 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center border border-[var(--accent-border)]">
          <UIcon name="i-heroicons-printer" class="w-5 h-5 text-[var(--accent)]" />
        </div>
        <h3 class="text-sm font-bold text-[var(--text-primary)]">Printable OMR Sheets</h3>
        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
          Print standardized A4 bubble sheets to practice under authentic board exam conditions on physical paper.
        </p>
      </div>

      <!-- Feature 3: Photo OMR Grading -->
      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-3 shadow-xs">
        <div class="w-10 h-10 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center border border-[var(--accent-border)]">
          <UIcon name="i-heroicons-camera" class="w-5 h-5 text-[var(--accent)]" />
        </div>
        <h3 class="text-sm font-bold text-[var(--text-primary)]">Automatic OMR Grading</h3>
        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
          Snap a photo of your completed paper answer sheet and upload it for instant computer vision scoring.
        </p>
      </div>

      <!-- Feature 4: Score Log & Detailed Review -->
      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-3 shadow-xs">
        <div class="w-10 h-10 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center border border-[var(--accent-border)]">
          <UIcon name="i-heroicons-table-cells" class="w-5 h-5 text-[var(--accent)]" />
        </div>
        <h3 class="text-sm font-bold text-[var(--text-primary)]">Score Cards & Review</h3>
        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
          Track completed attempt scores, view pass/fail metrics, and review question-by-question answer keys.
        </p>
      </div>
    </section>

    <!-- OMR Demo Callout Banner -->
    <section class="bg-[var(--surface-raised)] p-7 md:p-10 rounded-xl border border-[var(--border)] flex flex-col md:flex-row items-center gap-8 shadow-xs">
      <div class="flex-1 space-y-4">
        <div class="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
          <UIcon name="i-heroicons-camera" class="w-4 h-4" />
          <span>INSTANT CAMERA OMR SCANNING</span>
        </div>
        <h2 class="text-xl md:text-2xl font-bold text-[var(--text-primary)] leading-tight">
          Grade physical paper answer sheets in seconds
        </h2>
        <p class="text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed">
          Prefer practicing on physical paper? Print out our standard A4 OMR bubble sheets, shade your answers, and upload a photo when finished. Our backend computer vision engine automatically evaluates your sheet against official answer keys.
        </p>
        <div class="flex flex-wrap items-center gap-4 text-xs font-bold text-[var(--text-secondary)] pt-1">
          <span class="flex items-center gap-1.5">
            <UIcon name="i-heroicons-check-circle" class="w-4 h-4 text-[var(--success)]" />
            Grayscale Thresholding
          </span>
          <span class="flex items-center gap-1.5">
            <UIcon name="i-heroicons-check-circle" class="w-4 h-4 text-[var(--success)]" />
            Automatic Alignment
          </span>
          <span class="flex items-center gap-1.5">
            <UIcon name="i-heroicons-check-circle" class="w-4 h-4 text-[var(--success)]" />
            100-Item Matrix (A-D)
          </span>
        </div>
      </div>

      <div class="flex-1 w-full bg-[var(--surface-sunken)] border border-[var(--border)] p-4 rounded-xl shadow-inner">
        <!-- OMR scanner mock -->
        <div class="w-full space-y-3 font-mono text-xs text-[var(--text-tertiary)]">
          <div class="text-[var(--accent)] border-b border-[var(--border-subtle)] pb-2 font-bold flex justify-between text-xs">
            <span>OMR SCANNER ENGINE</span>
            <span>STATUS: READY</span>
          </div>
          <div class="flex justify-between items-center bg-[var(--surface-raised)] p-2 rounded border border-[var(--border-subtle)]">
            <span>Q01: [ ● ] A  [   ] B  [   ] C  [   ] D</span>
            <span class="text-[var(--success)] font-bold text-xs">A (Correct)</span>
          </div>
          <div class="flex justify-between items-center bg-[var(--surface-raised)] p-2 rounded border border-[var(--border-subtle)]">
            <span>Q02: [   ] A  [   ] B  [ ● ] C  [   ] D</span>
            <span class="text-[var(--success)] font-bold text-xs">C (Correct)</span>
          </div>
          <div class="flex justify-between items-center bg-[var(--surface-raised)] p-2 rounded border border-[var(--border-subtle)]">
            <span>Q03: [   ] A  [ ● ] B  [   ] C  [   ] D</span>
            <span class="text-[var(--error)] font-bold text-xs">B (Wrong)</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '~/composables/useAuth'

const siteUrl = useRuntimeConfig().public.siteUrl || 'https://philnitslab.netlify.app'

useSeoMeta({
  title: 'PhilNITS Lab - FE & IP Exam Reviewer & OMR Grading Portal',
  description: 'Practice with official PhilNITS FE & IP exam papers, mark interactive answer sheets online, and grade printed OMR bubble sheets instantly.',
  ogTitle: 'PhilNITS Lab - FE & IP Exam Reviewer & OMR Grading Portal',
  ogDescription: 'Practice with official PhilNITS FE & IP exam papers, mark interactive answer sheets online, and grade printed OMR bubble sheets instantly.',
  ogImage: `${siteUrl}/logo.svg`,
  ogUrl: siteUrl,
  twitterCard: 'summary_large_image'
})

useHead({
  script: [
    {
      type: 'application/ld+json' as any,
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': `${siteUrl}/#website`,
            'url': siteUrl,
            'name': 'PhilNITS Lab',
            'description': 'Comprehensive exam preparation platform for PhilNITS FE and IP certification exams with automatic OMR sheet grading.',
            'publisher': {
              '@type': 'Organization',
              'name': 'PhilNITS Lab',
              'logo': `${siteUrl}/logo.svg`
            }
          },
          {
            '@type': 'EducationalOrganization',
            '@id': `${siteUrl}/#organization`,
            'name': 'PhilNITS Lab',
            'url': siteUrl,
            'logo': `${siteUrl}/logo.svg`,
            'description': 'Online review portal and interactive practice platform for PhilNITS certification exams.'
          }
        ]
      })
    }
  ]
})

definePageMeta({
  layout: 'default'
})

const { isAuthenticated, signInWithMock } = useAuth()

const handleMockSignIn = () => {
  signInWithMock()
}
</script>
