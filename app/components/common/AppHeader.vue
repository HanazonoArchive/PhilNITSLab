<template>
  <header class="border-b border-[var(--border-subtle)] bg-[var(--surface-sunken)]/80 backdrop-blur-sm sticky top-0 z-50">
    <div class="container mx-auto px-4 max-w-7xl h-14 flex items-center justify-between">
      <!-- Logo & Title -->
      <NuxtLink to="/" class="flex items-center gap-2.5">
        <img src="~/assets/images/logo.svg" alt="PhilNITS Lab" class="w-7 h-7" />
        <span class="text-sm font-semibold text-[var(--text-primary)] tracking-wide">
          PhilNITS Lab
        </span>
      </NuxtLink>

      <!-- Navigation Links -->
      <nav class="hidden md:flex items-center gap-6 text-sm">
        <NuxtLink 
          to="/" 
          class="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors" 
          active-class="text-[var(--text-primary)] font-medium"
        >
          Home
        </NuxtLink>
        <NuxtLink 
          to="/about" 
          class="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors" 
          active-class="text-[var(--text-primary)] font-medium"
        >
          About
        </NuxtLink>
        <NuxtLink 
          v-if="isAuthenticated" 
          to="/dashboard" 
          class="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors" 
          active-class="text-[var(--text-primary)] font-medium"
        >
          Dashboard
        </NuxtLink>
      </nav>

      <!-- Actions -->
      <div class="flex items-center gap-3">
        <template v-if="isAuthenticated">
          <NuxtLink to="/dashboard">
            <UButton 
              size="sm" 
              class="bg-[var(--accent-muted)] text-[var(--accent)] hover:bg-[var(--accent-border)] border border-[var(--accent-border)] font-medium text-xs px-3 py-1.5 rounded-lg cursor-pointer"
            >
              Dashboard
            </UButton>
          </NuxtLink>
          <UAvatar
            :src="userAvatar || undefined"
            :alt="userName"
            class="w-7 h-7 flex-shrink-0 border border-[var(--border)] rounded-full"
          />
        </template>
        <template v-else>
          <NuxtLink to="/auth">
            <UButton 
              size="sm" 
              class="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--surface-base)] font-semibold text-xs px-4 py-1.5 rounded-lg cursor-pointer"
            >
              Sign In
            </UButton>
          </NuxtLink>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useAuth } from '~/composables/useAuth'

const { isAuthenticated, userName, userAvatar } = useAuth()
</script>
