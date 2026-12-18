<template>
  <div class="space-y-10 max-w-4xl mx-auto py-6 animate-enter">
    <!-- Header -->
    <div class="space-y-1.5 border-b border-[var(--border-subtle)] pb-4">
      <h1 class="text-2xl font-bold text-[var(--text-primary)]">About PhilNITS Lab</h1>
      <p class="text-[var(--text-secondary)] text-sm">Learn about our mission, platform purpose, and the Philippine National IT Standards certification.</p>
    </div>

    <!-- Platform Purpose & Mission Hero Section -->
    <section class="bg-gradient-to-br from-[var(--surface-raised)] to-[var(--surface-sunken)] rounded-xl p-6 border border-[var(--accent-border)] space-y-4 shadow-sm relative overflow-hidden">
      <div class="absolute -right-6 -bottom-6 w-32 h-32 bg-[var(--accent-muted)] rounded-full blur-2xl pointer-events-none"></div>
      
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-lg bg-[var(--accent-muted)] text-[var(--accent)] border border-[var(--accent-border)] flex items-center justify-center flex-shrink-0">
          <UIcon name="i-heroicons-rocket-launch" class="w-5 h-5" />
        </div>
        <div>
          <h2 class="text-base font-extrabold text-[var(--text-primary)] tracking-tight">Our Purpose & Mission</h2>
          <p class="text-xs text-[var(--text-tertiary)] font-medium">Empowering IT candidates in the Philippines</p>
        </div>
      </div>

      <div class="space-y-3 text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed">
        <p>
          <strong class="text-[var(--text-primary)]">PhilNITS Lab</strong> was built with a single goal: to provide Filipino IT students, software engineers, and IT professionals with a modern, free, and realistic preparation portal for the official <strong class="text-[var(--text-primary)]">PhilNITS FE (Fundamental IT Engineer)</strong> and <strong class="text-[var(--text-primary)]">IP (IT Passport)</strong> examinations.
        </p>
        <p>
          By combining <strong class="text-[var(--text-primary)]">interactive online mock exams</strong> with <strong class="text-[var(--text-primary)]">printable A4 OMR bubble sheet photo grading</strong>, PhilNITS Lab helps candidates build confidence, master exam pacing, and achieve internationally recognized certifications valid in Japan and across ASEAN.
        </p>
      </div>

      <!-- Key Pillars -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[var(--border-subtle)]/60 text-xs">
        <div class="flex items-start gap-2">
          <UIcon name="i-heroicons-check-circle" class="w-4 h-4 text-[var(--accent)] flex-shrink-0 mt-0.5" />
          <div>
            <strong class="text-[var(--text-primary)] block font-semibold">100% Free Access</strong>
            <span class="text-[var(--text-tertiary)] text-[11px]">Free practice tools for all examinees.</span>
          </div>
        </div>
        <div class="flex items-start gap-2">
          <UIcon name="i-heroicons-check-circle" class="w-4 h-4 text-[var(--accent)] flex-shrink-0 mt-0.5" />
          <div>
            <strong class="text-[var(--text-primary)] block font-semibold">Real Exam Conditions</strong>
            <span class="text-[var(--text-tertiary)] text-[11px]">Online split PDF & printable OMR sheets.</span>
          </div>
        </div>
        <div class="flex items-start gap-2">
          <UIcon name="i-heroicons-check-circle" class="w-4 h-4 text-[var(--accent)] flex-shrink-0 mt-0.5" />
          <div>
            <strong class="text-[var(--text-primary)] block font-semibold">Instant Diagnostics</strong>
            <span class="text-[var(--text-tertiary)] text-[11px]">Automatic grading and score tracking.</span>
          </div>
        </div>
      </div>
    </section>

    <!-- What is PhilNITS Overview -->
    <section class="bg-[var(--surface-raised)] rounded-xl p-6 border border-[var(--border)] space-y-3 shadow-xs">
      <h2 class="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
        <UIcon name="i-heroicons-information-circle" class="w-4.5 h-4.5 text-[var(--accent)] flex-shrink-0" />
        <span>What is PhilNITS?</span>
      </h2>
      <p class="text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed">
        The <strong class="text-[var(--text-primary)]">Philippine National IT Standards (PhilNITS)</strong> Foundation implements IT certification exams aligned with Japanese and ASEAN IT standards (ITPEC). Passing these examinations grants certified status recognized by the Japanese Ministry of Economy, Trade and Industry (METI), opening professional software engineering opportunities both in the Philippines and Japan.
      </p>
    </section>

    <!-- Certification Types Grid -->
    <section class="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-3 shadow-xs">
        <span class="px-2.5 py-1 bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/30 rounded-md text-xs font-bold uppercase tracking-wider">FE Exam</span>
        <h3 class="pt-2 text-sm font-bold text-[var(--text-primary)]">Fundamentals Examination (FE)</h3>
        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
          Evaluates fundamental IT competencies. Covers computer science principles, networks, databases, security, hardware, algorithms, and software engineering.
        </p>
        <div class="text-xs text-[var(--text-tertiary)] border-t border-[var(--border-subtle)] pt-2.5 flex items-center gap-1.5 font-semibold">
          <UIcon name="i-heroicons-check-circle" class="w-3.5 h-3.5 text-[var(--success)]" />
          <span>Passing Grade: 60% minimum score</span>
        </div>
      </div>
      
      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-3 shadow-xs">
        <span class="px-2.5 py-1 bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/30 rounded-md text-xs font-bold uppercase tracking-wider">IP Exam</span>
        <h3 class="pt-2 text-sm font-bold text-[var(--text-primary)]">Information Processing (IP) Exam</h3>
        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
          Geared towards IT professionals and planners. Tests IT management, business strategies, information security, project execution, and systems analysis.
        </p>
        <div class="text-xs text-[var(--text-tertiary)] border-t border-[var(--border-subtle)] pt-2.5 flex items-center gap-1.5 font-semibold">
          <UIcon name="i-heroicons-check-circle" class="w-3.5 h-3.5 text-[var(--success)]" />
          <span>Passing Grade: 60% minimum score</span>
        </div>
      </div>
    </section>

    <!-- Platform Features -->
    <section class="bg-[var(--surface-raised)] rounded-xl p-6 border border-[var(--border)] space-y-5 shadow-xs">
      <h3 class="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
        <UIcon name="i-heroicons-shield-check" class="w-4.5 h-4.5 text-[var(--accent)] flex-shrink-0" />
        <span>PhilNITS Lab Workflow & Core Features</span>
      </h3>
      
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
        <div class="bg-[var(--surface-sunken)] p-4 rounded-lg border border-[var(--border-subtle)] space-y-2">
          <div class="w-8 h-8 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center text-[var(--accent)] font-bold">
            <UIcon name="i-heroicons-document-duplicate" class="w-4 h-4" />
          </div>
          <h4 class="font-bold text-[var(--text-primary)] text-sm">1. Split PDF Practice</h4>
          <p class="text-xs text-[var(--text-tertiary)] leading-relaxed">
            Follow direct links to official ITPEC exam booklets or open your downloaded PDF locally on the left while marking your answer choices (A, B, C, D) on the right.
          </p>
        </div>

        <div class="bg-[var(--surface-sunken)] p-4 rounded-lg border border-[var(--border-subtle)] space-y-2">
          <div class="w-8 h-8 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center text-[var(--accent)] font-bold">
            <UIcon name="i-heroicons-camera" class="w-4 h-4" />
          </div>
          <h4 class="font-bold text-[var(--text-primary)] text-sm">2. Automatic OMR Photo Grading</h4>
          <p class="text-xs text-[var(--text-tertiary)] leading-relaxed">
            Print standard A4 bubble sheets, answer on paper, and upload a photo for automatic TypeScript OMR scoring.
          </p>
        </div>

        <div class="bg-[var(--surface-sunken)] p-4 rounded-lg border border-[var(--border-subtle)] space-y-2">
          <div class="w-8 h-8 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center text-[var(--accent)] font-bold">
            <UIcon name="i-heroicons-table-cells" class="w-4 h-4" />
          </div>
          <h4 class="font-bold text-[var(--text-primary)] text-sm">3. Score Logs & Review</h4>
          <p class="text-xs text-[var(--text-tertiary)] leading-relaxed">
            Track exam attempts, view score percentages (Pass/Fail at 60%), and inspect question-by-question answer keys.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const siteUrl = useRuntimeConfig().public.siteUrl || 'https://philnitslab.vercel.app'

useSeoMeta({
  title: 'About & Purpose - PhilNITS FE & IP Certification Examinations - PhilNITS Lab',
  description: 'Learn about the purpose of PhilNITS Lab: empowering Filipino IT candidates to prepare for PhilNITS FE and IP certification exams with interactive online tests and printable OMR photo grading.',
  ogTitle: 'About & Purpose - PhilNITS FE & IP Certification Examinations - PhilNITS Lab',
  ogDescription: 'Learn about the purpose of PhilNITS Lab: empowering Filipino IT candidates to prepare for PhilNITS FE and IP certification exams with interactive online tests and printable OMR photo grading.',
  ogUrl: `${siteUrl}/about`
})

definePageMeta({
  layout: 'default'
})
</script>
