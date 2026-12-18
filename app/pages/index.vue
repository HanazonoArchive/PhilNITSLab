<template>
  <div class="space-y-16 py-8 relative animate-enter max-w-6xl mx-auto">
    <!-- Hero Section (Full Viewport Centered Focus) -->
    <section class="min-h-[calc(100vh-8rem)] flex flex-col justify-center items-center text-center space-y-6 max-w-3xl mx-auto py-12">
      <div class="inline-flex items-center gap-2 px-3.5 py-1 bg-[var(--accent-muted)] border border-[var(--accent-border)] rounded-full text-xs font-bold text-[var(--accent)]">
        <UIcon name="i-heroicons-academic-cap" class="w-4 h-4" />
        <span>Official PhilNITS IP & FE Reviewer Portal</span>
      </div>

      <h1 class="text-4xl md:text-5xl lg:text-6xl font-black text-[var(--text-primary)] leading-tight tracking-tight">
        PhilNITS Exam Preparation,<br />
        <span class="text-[var(--accent)]">Simplified for Success</span>
      </h1>
      
      <p class="text-[var(--text-secondary)] text-sm md:text-base max-w-xl mx-auto leading-relaxed font-medium">
        Practice with official ITPEC/PhilNITS exam links, load your downloaded PDF in the split viewer, mark interactive answer sheets online, or grade printed OMR bubble sheets.
      </p>

      <div class="flex flex-col sm:flex-row justify-center items-center gap-3 pt-2 w-full max-w-md mx-auto">
        <template v-if="isAuthenticated">
          <NuxtLink to="/dashboard" class="w-full sm:w-auto">
            <button 
              class="btn-nuxt btn-nuxt-primary w-full sm:w-auto font-bold px-8 py-3.5 rounded-xl text-sm shadow-md"
            >
              <UIcon name="i-heroicons-squares-2x2" class="w-4.5 h-4.5" />
              <span>Go to Dashboard</span>
            </button>
          </NuxtLink>
        </template>
        <template v-else>
          <NuxtLink to="/auth" class="w-full sm:w-auto">
            <button 
              class="btn-nuxt btn-nuxt-primary w-full sm:w-auto font-bold px-8 py-3.5 rounded-xl text-sm shadow-md"
            >
              <span>Get Started Free</span>
              <UIcon name="i-heroicons-arrow-right" class="w-4.5 h-4.5" />
            </button>
          </NuxtLink>
          <button 
            class="btn-nuxt btn-nuxt-secondary w-full sm:w-auto font-bold px-8 py-3.5 rounded-xl text-sm cursor-pointer"
            @click="handleMockSignIn"
          >
            <UIcon name="i-heroicons-bolt" class="w-4.5 h-4.5 text-amber-500" />
            <span>Try Reviewer Offline</span>
          </button>
        </template>
      </div>

      <!-- Scroll Indicator Cue -->
      <div class="pt-10 text-[var(--text-tertiary)] animate-bounce flex flex-col items-center gap-1 text-[11px] font-semibold opacity-70 hover:opacity-100 transition-opacity">
        <span>Scroll to Explore</span>
        <UIcon name="i-heroicons-chevron-down" class="w-4 h-4" />
      </div>
    </section>

    <!-- Trust & Performance Stats Banner -->
    <section class="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-[var(--border-subtle)] py-6 bg-[var(--surface-sunken)]/60 rounded-xl px-4 text-center">
      <div class="space-y-1">
        <p class="text-xl md:text-2xl font-black text-[var(--accent)] font-mono">100% FREE</p>
        <p class="text-xs text-[var(--text-tertiary)] font-medium">Open access community reviewer</p>
      </div>
      <div class="space-y-1 border-t sm:border-t-0 sm:border-l border-[var(--border-subtle)] pt-3 sm:pt-0">
        <p class="text-xl md:text-2xl font-black text-[var(--text-primary)] font-mono">FE & IP EXAMS</p>
        <p class="text-xs text-[var(--text-tertiary)] font-medium">Official ITPEC aligned exam papers</p>
      </div>
      <div class="space-y-1 border-t sm:border-t-0 sm:border-l border-[var(--border-subtle)] pt-3 sm:pt-0">
        <p class="text-xl md:text-2xl font-black text-[var(--success)] font-mono">INSTANT GRADING</p>
        <p class="text-xs text-[var(--text-tertiary)] font-medium">Online & camera OMR photo scoring</p>
      </div>
    </section>

    <!-- Certification Track Selector Section (FE vs. IP) -->
    <section class="space-y-6">
      <div class="text-center space-y-2 max-w-2xl mx-auto">
        <h2 class="text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">Choose Your Certification Path</h2>
        <p class="text-xs md:text-sm text-[var(--text-secondary)]">Understand the two primary PhilNITS examination standards and select the paper suited for your career goals.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- FE Certification Card -->
        <div class="bg-[var(--surface-raised)] rounded-2xl p-6 border border-sky-500/30 shadow-xs flex flex-col justify-between space-y-5 hover:border-sky-500/60 transition-colors">
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <span class="px-3 py-1 bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/30 rounded-lg text-xs font-bold uppercase tracking-wider">
                FE Certification
              </span>
              <span class="text-xs font-bold text-[var(--text-tertiary)] flex items-center gap-1 font-mono">
                <UIcon name="i-heroicons-check-circle" class="w-4 h-4 text-[var(--success)]" />
                60% Pass Rate
              </span>
            </div>
            
            <div class="space-y-1.5">
              <h3 class="text-lg font-bold text-[var(--text-primary)]">Fundamentals Examination (FE)</h3>
              <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
                Designed for software engineers, developers, and computer science graduates. Tests core technical engineering depth.
              </p>
            </div>

            <ul class="space-y-2 text-xs text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-4">
              <li class="flex items-center gap-2">
                <UIcon name="i-heroicons-cpu-chip" class="w-4 h-4 text-sky-500 flex-shrink-0" />
                <span>Computer Architecture, OS & Hardware</span>
              </li>
              <li class="flex items-center gap-2">
                <UIcon name="i-heroicons-code-bracket" class="w-4 h-4 text-sky-500 flex-shrink-0" />
                <span>Algorithms, Data Structures & Logic</span>
              </li>
              <li class="flex items-center gap-2">
                <UIcon name="i-heroicons-server-stack" class="w-4 h-4 text-sky-500 flex-shrink-0" />
                <span>Networking, SQL Databases & Security</span>
              </li>
            </ul>
          </div>

          <NuxtLink to="/dashboard/exams">
            <button class="w-full py-2.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 font-bold text-xs border border-sky-500/30 transition cursor-pointer flex items-center justify-center gap-2">
              <span>Practice FE Exam Papers</span>
              <UIcon name="i-heroicons-arrow-right" class="w-3.5 h-3.5" />
            </button>
          </NuxtLink>
        </div>

        <!-- IP Certification Card -->
        <div class="bg-[var(--surface-raised)] rounded-2xl p-6 border border-purple-500/30 shadow-xs flex flex-col justify-between space-y-5 hover:border-purple-500/60 transition-colors">
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <span class="px-3 py-1 bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/30 rounded-lg text-xs font-bold uppercase tracking-wider">
                IP Certification
              </span>
              <span class="text-xs font-bold text-[var(--text-tertiary)] flex items-center gap-1 font-mono">
                <UIcon name="i-heroicons-check-circle" class="w-4 h-4 text-[var(--success)]" />
                60% Pass Rate
              </span>
            </div>
            
            <div class="space-y-1.5">
              <h3 class="text-lg font-bold text-[var(--text-primary)]">Information Processing (IP)</h3>
              <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
                Geared towards IT project managers, system planners, and business analysts. Evaluates strategy and management.
              </p>
            </div>

            <ul class="space-y-2 text-xs text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-4">
              <li class="flex items-center gap-2">
                <UIcon name="i-heroicons-chart-bar" class="w-4 h-4 text-purple-500 flex-shrink-0" />
                <span>IT Corporate Strategy & Management</span>
              </li>
              <li class="flex items-center gap-2">
                <UIcon name="i-heroicons-briefcase" class="w-4 h-4 text-purple-500 flex-shrink-0" />
                <span>Project Execution & System Analysis</span>
              </li>
              <li class="flex items-center gap-2">
                <UIcon name="i-heroicons-lock-closed" class="w-4 h-4 text-purple-500 flex-shrink-0" />
                <span>Information Governance & Security Policy</span>
              </li>
            </ul>
          </div>

          <NuxtLink to="/dashboard/exams">
            <button class="w-full py-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-400 font-bold text-xs border border-purple-500/30 transition cursor-pointer flex items-center justify-center gap-2">
              <span>Practice IP Exam Papers</span>
              <UIcon name="i-heroicons-arrow-right" class="w-3.5 h-3.5" />
            </button>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- How It Works Step-by-Step -->
    <section class="space-y-6">
      <div class="text-center space-y-2 max-w-2xl mx-auto">
        <h2 class="text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">How PhilNITS Lab Works</h2>
        <p class="text-xs md:text-sm text-[var(--text-secondary)]">Three simple steps to test your knowledge and track your exam readiness.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-[var(--surface-raised)] p-6 rounded-2xl border border-[var(--border)] space-y-3 shadow-xs relative">
          <span class="w-8 h-8 rounded-lg bg-[var(--accent-muted)] text-[var(--accent)] font-extrabold text-sm flex items-center justify-center border border-[var(--accent-border)]">
            1
          </span>
          <h3 class="text-base font-bold text-[var(--text-primary)]">Select Mock Paper</h3>
          <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
            Choose a PhilNITS FE or IP exam session and download the official booklet directly from ITPEC.
          </p>
        </div>

        <div class="bg-[var(--surface-raised)] p-6 rounded-2xl border border-[var(--border)] space-y-3 shadow-xs relative">
          <span class="w-8 h-8 rounded-lg bg-[var(--accent-muted)] text-[var(--accent)] font-extrabold text-sm flex items-center justify-center border border-[var(--accent-border)]">
            2
          </span>
          <h3 class="text-base font-bold text-[var(--text-primary)]">Practice Online or On Paper</h3>
          <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
            Open your downloaded PDF in our Split PDF Viewer on screen or print standard A4 OMR bubble sheets to practice on paper.
          </p>
        </div>

        <div class="bg-[var(--surface-raised)] p-6 rounded-2xl border border-[var(--border)] space-y-3 shadow-xs relative">
          <span class="w-8 h-8 rounded-lg bg-[var(--accent-muted)] text-[var(--accent)] font-extrabold text-sm flex items-center justify-center border border-[var(--accent-border)]">
            3
          </span>
          <h3 class="text-base font-bold text-[var(--text-primary)]">Instant Score & Answer Keys</h3>
          <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
            Upload your OMR photo or submit your online sheet to receive instant grading (Pass/Fail at 60%) and question breakdown.
          </p>
        </div>
      </div>
    </section>

    <!-- Key Features Grid -->
    <section class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 stagger-enter">
      <!-- Feature 1: Split PDF Viewer -->
      <div class="card-nuxt p-5 space-y-3">
        <div class="w-10 h-10 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center border border-[var(--accent-border)]">
          <UIcon name="i-heroicons-document-duplicate" class="w-5 h-5 text-[var(--accent)]" />
        </div>
        <h3 class="text-sm font-bold text-[var(--text-primary)]">Split PDF Viewer</h3>
        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
          Open your downloaded official ITPEC exam PDF on the left while marking choices A, B, C, or D on the digital answer sheet on the right.
        </p>
      </div>

      <!-- Feature 2: OMR Paper Practice -->
      <div class="card-nuxt p-5 space-y-3">
        <div class="w-10 h-10 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center border border-[var(--accent-border)]">
          <UIcon name="i-heroicons-printer" class="w-5 h-5 text-[var(--accent)]" />
        </div>
        <h3 class="text-sm font-bold text-[var(--text-primary)]">Printable OMR Sheets</h3>
        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
          Print standardized A4 bubble sheets to practice under authentic board exam conditions on physical paper.
        </p>
      </div>

      <!-- Feature 3: Photo OMR Grading -->
      <div class="card-nuxt p-5 space-y-3">
        <div class="w-10 h-10 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center border border-[var(--accent-border)]">
          <UIcon name="i-heroicons-camera" class="w-5 h-5 text-[var(--accent)]" />
        </div>
        <h3 class="text-sm font-bold text-[var(--text-primary)]">Automatic OMR Grading</h3>
        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
          Snap a photo of your completed paper answer sheet and upload it for instant computer vision scoring.
        </p>
      </div>

      <!-- Feature 4: Score Log & Detailed Review -->
      <div class="card-nuxt p-5 space-y-3">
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
    <section class="card-nuxt p-7 md:p-10 flex flex-col md:flex-row items-center gap-8 shadow-xs">
      <div class="flex-1 space-y-4">
        <div class="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
          <UIcon name="i-heroicons-camera" class="w-4 h-4" />
          <span>INSTANT CAMERA OMR SCANNING</span>
        </div>
        <h2 class="text-xl md:text-2xl font-bold text-[var(--text-primary)] leading-tight">
          Grade physical paper answer sheets in seconds
        </h2>
        <p class="text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed">
          Prefer practicing on physical paper? Print out our standard A4 OMR bubble sheets, shade your answers, and upload a photo when finished. Our TypeScript answer sheet scanner locates the four corner marks, straightens the photo, and reads your filled bubbles against the answer key.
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
          <div class="flex justify-between items-center bg-[var(--surface-raised)] p-2.5 rounded-lg border border-[var(--border-subtle)]">
            <span>Q01: [ ● ] A  [   ] B  [   ] C  [   ] D</span>
            <span class="text-[var(--success)] font-bold text-xs">A (Correct)</span>
          </div>
          <div class="flex justify-between items-center bg-[var(--surface-raised)] p-2.5 rounded-lg border border-[var(--border-subtle)]">
            <span>Q02: [   ] A  [   ] B  [ ● ] C  [   ] D</span>
            <span class="text-[var(--success)] font-bold text-xs">C (Correct)</span>
          </div>
          <div class="flex justify-between items-center bg-[var(--surface-raised)] p-2.5 rounded-lg border border-[var(--border-subtle)]">
            <span>Q03: [   ] A  [ ● ] B  [   ] C  [   ] D</span>
            <span class="text-[var(--error)] font-bold text-xs">B (Wrong)</span>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ Accordion Section -->
    <section class="space-y-6">
      <div class="text-center space-y-2 max-w-2xl mx-auto">
        <h2 class="text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">Frequently Asked Questions</h2>
        <p class="text-xs md:text-sm text-[var(--text-secondary)]">Everything you need to know about PhilNITS examinations and our preparation tools.</p>
      </div>

      <div class="max-w-3xl mx-auto space-y-3">
        <div 
          v-for="(faq, index) in faqs" 
          :key="index"
          class="bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl overflow-hidden shadow-xs transition-colors"
        >
          <button 
            @click="toggleFaq(index)"
            class="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-[var(--text-primary)] hover:bg-[var(--surface-overlay)]/50 transition cursor-pointer"
          >
            <span>{{ faq.question }}</span>
            <UIcon 
              name="i-heroicons-chevron-down" 
              class="w-4 h-4 text-[var(--text-tertiary)] transition-transform duration-200"
              :class="{ 'rotate-180 text-[var(--accent)]': openFaqIndex === index }"
            />
          </button>
          <div 
            v-if="openFaqIndex === index"
            class="px-5 pb-4 pt-1 text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed border-t border-[var(--border-subtle)]/50 bg-[var(--surface-sunken)]/30 animate-enter"
          >
            {{ faq.answer }}
          </div>
        </div>
      </div>
    </section>

    <!-- Bottom Action CTA Banner -->
    <section class="bg-gradient-to-r from-[var(--surface-raised)] via-[var(--surface-sunken)] to-[var(--surface-raised)] border border-[var(--accent-border)] p-8 md:p-10 rounded-2xl text-center space-y-4 shadow-sm relative overflow-hidden">
      <div class="space-y-2 max-w-xl mx-auto">
        <h2 class="text-2xl font-extrabold text-[var(--text-primary)]">Ready to Start Your Review?</h2>
        <p class="text-xs md:text-sm text-[var(--text-secondary)]">Jump straight into official mock papers, test your knowledge online, or print standard A4 OMR sheets.</p>
      </div>

      <div class="flex flex-col sm:flex-row justify-center items-center gap-3 pt-2">
        <NuxtLink to="/dashboard/exams">
          <button class="btn-nuxt btn-nuxt-primary font-bold px-8 py-3 rounded-xl text-xs md:text-sm shadow-md">
            <span>Browse Practice Exams</span>
            <UIcon name="i-heroicons-arrow-right" class="w-4 h-4" />
          </button>
        </NuxtLink>
        <NuxtLink to="/about">
          <button class="btn-nuxt btn-nuxt-secondary font-bold px-6 py-3 rounded-xl text-xs md:text-sm">
            <span>Learn About Certification</span>
          </button>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuth } from '~/composables/useAuth'

const siteUrl = useRuntimeConfig().public.siteUrl || 'https://philnitslab.vercel.app'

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

const openFaqIndex = ref<number | null>(0)

const toggleFaq = (index: number) => {
  openFaqIndex.value = openFaqIndex.value === index ? null : index
}

const faqs = [
  {
    question: 'Is PhilNITS certification recognized in Japan and ASEAN?',
    answer: 'Yes! The Philippine National IT Standards (PhilNITS) examinations are officially accredited under the ITPEC (IT Professionals Examination Council) framework and recognized by Japan\'s Ministry of Economy, Trade and Industry (METI). Passing the FE or IP examination grants certified status valued by international IT employers.'
  },
  {
    question: 'Do I need an account to practice exam papers?',
    answer: 'No registration is required to start reviewing! You can use our Offline / Guest Mode immediately to practice online split PDF exams and generate instant score reports.'
  },
  {
    question: 'How does the automatic OMR photo grading work?',
    answer: 'You can print our standardized A4 OMR bubble sheet, answer questions with a pencil or pen on paper, and snap a picture with your camera or phone. Our TypeScript scanner finds the four corner marks, straightens the photo, reads the shaded bubbles using Sharp for image loading, and checks your answers against the answer key.'
  },
  {
    question: 'Is PhilNITS Lab completely free?',
    answer: 'Yes, 100% free! PhilNITS Lab was created as an open community platform to help Filipino IT students, software engineers, and IT professionals prepare effectively for board certification without paywalls.'
  }
]
</script>
