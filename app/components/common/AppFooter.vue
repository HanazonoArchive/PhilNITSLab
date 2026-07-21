<template>
  <footer class="border-t border-[var(--border-subtle)] bg-[var(--surface-sunken)] py-6 text-[var(--text-tertiary)] text-xs mt-auto">
    <div class="container mx-auto px-4 max-w-7xl flex flex-col md:flex-row justify-between items-center gap-3">
      <div>
        <p>&copy; {{ new Date().getFullYear() }} PhilNITS Lab &middot; Developed by <strong class="text-[var(--text-secondary)]">HanazonoArchive</strong></p>
        <p class="mt-0.5 text-[var(--text-tertiary)]/60">Smart preparation tools for future IT professionals in the Philippines.</p>
      </div>
      <div class="flex gap-5">
        <NuxtLink to="/about" class="hover:text-[var(--text-secondary)] transition-colors">About the Exam</NuxtLink>
        <a href="https://philnits.org" target="_blank" rel="noopener noreferrer" class="hover:text-[var(--text-secondary)] transition-colors">Official PhilNITS site</a>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
// Footer details
</script>
