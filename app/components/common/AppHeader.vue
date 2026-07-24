<template>
  <header class="border-b border-[var(--border-subtle)] bg-[var(--surface-base)]/85 backdrop-blur-md sticky top-0 z-50 transition-colors duration-200">
    <div class="container mx-auto px-4 max-w-7xl h-14 flex items-center justify-between">
      <!-- Logo & Title -->
      <NuxtLink to="/" class="flex items-center gap-2.5 group">
        <div class="p-1 rounded-lg bg-[var(--accent-muted)] border border-[var(--accent-border)] group-hover:border-[var(--accent)] transition-colors">
          <img src="~/assets/images/logo.svg" alt="PhilNITS Lab" class="w-5 h-5" />
        </div>
        <span class="text-sm font-bold text-[var(--text-primary)] tracking-tight">
          PhilNITS <span class="text-[var(--accent)] font-extrabold">Lab</span>
        </span>
      </NuxtLink>

      <!-- Desktop Navigation Links -->
      <nav class="hidden md:flex items-center gap-1 text-xs">
        <NuxtLink 
          to="/" 
          class="px-3 py-1.5 rounded-md font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-overlay)] transition-all duration-150" 
          active-class="text-[var(--accent)] bg-[var(--accent-muted)] font-bold"
        >
          Home
        </NuxtLink>
        <NuxtLink 
          to="/about" 
          class="px-3 py-1.5 rounded-md font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-overlay)] transition-all duration-150" 
          active-class="text-[var(--accent)] bg-[var(--accent-muted)] font-bold"
        >
          About
        </NuxtLink>
        <NuxtLink 
          v-if="isAuthenticated" 
          to="/dashboard" 
          class="px-3 py-1.5 rounded-md font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-overlay)] transition-all duration-150" 
          active-class="text-[var(--accent)] bg-[var(--accent-muted)] font-bold"
        >
          Dashboard
        </NuxtLink>
      </nav>

      <!-- Header Right Actions -->
      <div class="flex items-center gap-2">
        <!-- Theme Toggle -->
        <ColorModeToggle />

        <div class="h-4 w-px bg-[var(--border-subtle)] mx-1 hidden sm:block"></div>

        <template v-if="isAuthenticated">
          <NuxtLink to="/dashboard">
            <button 
              class="btn-nuxt btn-nuxt-soft text-xs px-3 py-1.5 font-semibold"
            >
              <UIcon name="i-heroicons-squares-2x2" class="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>
          </NuxtLink>
          <UAvatar
            :src="userAvatar || undefined"
            :alt="userName"
            class="w-7 h-7 flex-shrink-0 border border-[var(--border)] rounded-md!"
          />
        </template>
        <template v-else>
          <NuxtLink to="/auth">
            <button 
              class="btn-nuxt btn-nuxt-primary text-xs px-4 py-1.5 font-semibold"
            >
              Sign In
            </button>
          </NuxtLink>
        </template>

        <!-- Mobile Menu Toggle Button -->
        <button
          @click="mobileMenuOpen = !mobileMenuOpen"
          class="md:hidden p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-overlay)] rounded-lg cursor-pointer"
          aria-label="Toggle menu"
        >
          <UIcon :name="mobileMenuOpen ? 'i-heroicons-x-mark' : 'i-heroicons-bars-3'" class="w-5 h-5" />
        </button>
      </div>
    </div>

    <!-- Mobile Navigation Drawer -->
    <div 
      v-if="mobileMenuOpen" 
      class="md:hidden border-b border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 py-3 space-y-1 animate-enter"
    >
      <NuxtLink 
        to="/" 
        @click="mobileMenuOpen = false"
        class="block px-3 py-2 rounded-md font-semibold text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-overlay)]"
        active-class="text-[var(--accent)] bg-[var(--accent-muted)] font-bold"
      >
        Home
      </NuxtLink>
      <NuxtLink 
        to="/about" 
        @click="mobileMenuOpen = false"
        class="block px-3 py-2 rounded-md font-semibold text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-overlay)]"
        active-class="text-[var(--accent)] bg-[var(--accent-muted)] font-bold"
      >
        About
      </NuxtLink>
      <NuxtLink 
        v-if="isAuthenticated" 
        to="/dashboard" 
        @click="mobileMenuOpen = false"
        class="block px-3 py-2 rounded-md font-semibold text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-overlay)]"
        active-class="text-[var(--accent)] bg-[var(--accent-muted)] font-bold"
      >
        Dashboard
      </NuxtLink>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuth } from '~/composables/useAuth'

const { isAuthenticated, userName, userAvatar } = useAuth()
const mobileMenuOpen = ref(false)
</script>
