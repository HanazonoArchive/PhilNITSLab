<template>
  <div class="space-y-10 max-w-4xl mx-auto py-6 animate-enter">
    <!-- Header -->
    <div class="space-y-1.5">
      <h1 class="text-2xl font-bold text-[var(--text-primary)]">About the PhilNITS Exams</h1>
      <p class="text-[var(--text-secondary)] text-sm">Understand the standards, syllabus categories, and passing details for the board examinations.</p>
    </div>

    <!-- Overview section -->
    <section class="bg-[var(--surface-raised)] rounded-xl p-6 border border-[var(--border)] space-y-3">
      <h2 class="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
        <UIcon name="i-heroicons-information-circle" class="w-4.5 h-4.5 text-[var(--accent)] flex-shrink-0" />
        <span>What is PhilNITS?</span>
      </h2>
      <p class="text-sm text-[var(--text-secondary)] leading-relaxed">
        The <strong class="text-[var(--text-primary)]">Philippine National IT Standards (PhilNITS)</strong> Foundation, formerly known as the JITSE-Phil Foundation, is a non-stock, non-profit organization that implements IT certification exams aligned with Japanese and ASEAN IT standards. Passing these examinations grants certified status recognized by the Japanese Ministry of Economy, Trade and Industry (METI), enabling software engineers to seek employment opportunities easily both locally and in Japan.
      </p>
    </section>

    <!-- Certification Types Grid -->
    <section class="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-3">
        <span class="px-2.5 py-1 bg-[var(--accent-muted)] text-[var(--accent)] border border-[var(--accent-border)] rounded-md text-xs font-semibold uppercase tracking-wider">FE Level</span>
        <h3 class="text-sm font-semibold text-[var(--text-primary)]">Fundamentals Examination (FE)</h3>
        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
          Evaluates fundamental IT competencies. Covers computer science principles, networks, databases, security, hardware, algorithms, and software engineering. It consists of multiple-choice questions testing both theory and pseudocode tracing.
        </p>
        <div class="text-xs text-[var(--text-tertiary)] border-t border-[var(--border-subtle)] pt-2.5 flex items-center gap-1.5">
          <UIcon name="i-heroicons-check-circle" class="w-3.5 h-3.5 text-[var(--success)]" />
          <span>Passing Grade: 60% average (or similar scaled criteria)</span>
        </div>
      </div>
      
      <div class="bg-[var(--surface-raised)] p-5 rounded-xl border border-[var(--border)] space-y-3">
        <span class="px-2.5 py-1 bg-[var(--accent-muted)] text-[var(--accent)] border border-[var(--accent-border)] rounded-md text-xs font-semibold uppercase tracking-wider">IP Level</span>
        <h3 class="text-sm font-semibold text-[var(--text-primary)]">Information Processing (IP) Exam</h3>
        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
          Geared towards intermediate engineers and planners. Tests deep analytical logic, project administration guidelines, advanced databases, system design architectures, AI developments, and software lifecycle methods.
        </p>
        <div class="text-xs text-[var(--text-tertiary)] border-t border-[var(--border-subtle)] pt-2.5 flex items-center gap-1.5">
          <UIcon name="i-heroicons-check-circle" class="w-3.5 h-3.5 text-[var(--success)]" />
          <span>Passing Grade: 60% average</span>
        </div>
      </div>
    </section>

    <!-- Platform Features -->
    <section class="bg-[var(--surface-raised)] rounded-xl p-6 border border-[var(--border)] space-y-5">
      <h3 class="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
        <UIcon name="i-heroicons-shield-check" class="w-4.5 h-4.5 text-[var(--accent)] flex-shrink-0" />
        <span>PhilNITS Lab Calibration Methodology</span>
      </h3>
      
      <div class="space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
        <p>
          Preparing for these examinations requires not just memory recall, but accurate self-evaluation. PhilNITS Lab implements a <strong class="text-[var(--text-primary)]">Confidence Calibration Model</strong>.
        </p>
        
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
          <div class="bg-[var(--surface-sunken)] p-4 rounded-lg border border-[var(--border-subtle)] text-center flex flex-col items-center">
            <div class="w-8 h-8 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center mb-2">
              <UIcon name="i-heroicons-star" class="w-4 h-4 text-[var(--accent)]" />
            </div>
            <h4 class="font-semibold text-[var(--text-primary)] text-sm">1. Rate Certainty</h4>
            <p class="text-xs text-[var(--text-tertiary)] mt-1">Specify your certainty level (1 to 5) for every answer choice.</p>
          </div>
          <div class="bg-[var(--surface-sunken)] p-4 rounded-lg border border-[var(--border-subtle)] text-center flex flex-col items-center">
            <div class="w-8 h-8 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center mb-2">
              <UIcon name="i-heroicons-presentation-chart-line" class="w-4 h-4 text-[var(--accent)]" />
            </div>
            <h4 class="font-semibold text-[var(--text-primary)] text-sm">2. Map Calibration</h4>
            <p class="text-xs text-[var(--text-tertiary)] mt-1">The system plots your confidence against actual correctness coordinates.</p>
          </div>
          <div class="bg-[var(--surface-sunken)] p-4 rounded-lg border border-[var(--border-subtle)] text-center flex flex-col items-center">
            <div class="w-8 h-8 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center mb-2">
              <UIcon name="i-heroicons-bolt" class="w-4 h-4 text-[var(--accent)]" />
            </div>
            <h4 class="font-semibold text-[var(--text-primary)] text-sm">3. Improve Self-Awareness</h4>
            <p class="text-xs text-[var(--text-tertiary)] mt-1">Train yourself to isolate guesses and focus study on unrecognized knowledge gaps.</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
useHead({
  title: 'About - PhilNITS Lab'
})

definePageMeta({
  layout: 'default'
})
</script>
