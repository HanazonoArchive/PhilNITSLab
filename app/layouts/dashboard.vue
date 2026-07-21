<template>
  <div class="min-h-screen bg-[var(--surface-base)] flex flex-col md:flex-row text-[var(--text-primary)]">
    <!-- Sidebar -->
    <aside class="w-full md:w-60 bg-[var(--surface-sunken)] border-b md:border-b-0 md:border-r border-[var(--border-subtle)] flex flex-col">
      <!-- Sidebar Header -->
      <div class="px-5 py-5 flex items-center gap-3 border-b border-[var(--border-subtle)]">
        <img src="~/assets/images/logo.svg" alt="PhilNITS Lab Logo" class="w-7 h-7" />
        <h2 class="font-bold text-[var(--text-primary)] text-sm tracking-wide">PhilNITS Lab</h2>
      </div>

      <!-- Navigation Links -->
      <nav class="flex-1 px-3 py-4 space-y-0.5">
        <NuxtLink 
          v-for="item in navItems" 
          :key="item.path" 
          :to="item.path"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-150 text-sm font-semibold"
          :class="[
            route.path === item.path 
              ? 'text-[var(--accent)] bg-[var(--accent-muted)] font-bold border-l-2 border-[var(--accent)]' 
              : 'text-[var(--text-primary)] font-semibold hover:text-[var(--accent)] hover:bg-[var(--surface-overlay)] border-l-2 border-transparent'
          ]"
        >
          <UIcon :name="item.icon" class="w-4.5 h-4.5 flex-shrink-0" />
          <span class="font-semibold">{{ item.label }}</span>
        </NuxtLink>
      </nav>

      <!-- Sidebar Footer User Profile -->
      <div class="px-4 py-3.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 overflow-hidden">
          <UAvatar
            :src="userAvatar || undefined"
            :alt="userName"
            class="w-7 h-7 flex-shrink-0 rounded-lg! border border-[var(--border)]"
          />
          <div class="overflow-hidden">
            <p class="text-sm font-medium text-[var(--text-primary)] truncate">{{ userName }}</p>
            <p class="text-xs text-[var(--text-tertiary)] truncate" v-if="isMock">Offline Mode</p>
            <p class="text-xs text-[var(--text-tertiary)] truncate" v-else>{{ user?.email }}</p>
          </div>
        </div>
        
        <button 
          @click="handleSignOut" 
          class="p-1.5 text-[var(--text-tertiary)] hover:text-[var(--error)] hover:bg-[var(--error-muted)] rounded-md transition cursor-pointer"
          title="Sign Out"
        >
          <UIcon name="i-heroicons-arrow-left-on-rectangle" class="w-4.5 h-4.5" />
        </button>
      </div>
    </aside>

    <!-- Main Content Area -->
    <main class="flex-1 flex flex-col min-h-screen overflow-x-hidden">
      <header class="h-14 border-b border-[var(--border-subtle)] bg-[var(--surface-sunken)] px-6 flex items-center justify-between md:hidden">
        <span class="text-sm font-semibold text-[var(--text-primary)]">PhilNITS Lab</span>
        <UAvatar
          :src="userAvatar || undefined"
          :alt="userName"
          class="w-7 h-7 flex-shrink-0 rounded-lg! border border-[var(--border)]"
        />
      </header>

      <div class="flex-1 p-5 md:p-8 overflow-y-auto max-h-screen">
        <slot />
      </div>
    </main>
    <!-- Confirmation Modal -->
    <ConfirmationModal
      v-model="showSignOutModal"
      title="Sign Out"
      message="Are you sure you want to sign out of your review session?"
      confirm-label="Sign Out"
      type="warning"
      icon="i-heroicons-arrow-left-on-rectangle"
      @confirm="executeSignOut"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { useAuth } from '~/composables/useAuth'

const route = useRoute()
const { user, userName, userAvatar, isMock, signOut } = useAuth()

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: 'i-heroicons-squares-2x2' },
  { label: 'Practice Exams', path: '/dashboard/exams', icon: 'i-heroicons-document-text' },
  { label: 'Upload OMR Sheet', path: '/dashboard/upload', icon: 'i-heroicons-camera' },
  { label: 'Exam Scores & History', path: '/dashboard/analytics', icon: 'i-heroicons-table-cells' }
]

const showSignOutModal = ref(false)

const handleSignOut = () => {
  showSignOutModal.value = true
}

const executeSignOut = async () => {
  await signOut()
  await navigateTo('/')
}
</script>
