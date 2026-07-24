<template>
  <div class="h-screen overflow-hidden bg-[var(--surface-base)] flex flex-col md:flex-row text-[var(--text-primary)] transition-colors duration-200">
    <!-- Desktop & Mobile Sidebar Overlay -->
    <div 
      v-if="mobileSidebarOpen" 
      class="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 md:hidden"
      @click="mobileSidebarOpen = false"
    ></div>

    <!-- Sidebar Container -->
    <aside 
      class="fixed md:sticky top-0 h-screen z-50 w-56 bg-[var(--surface-raised)] border-r border-[var(--border-subtle)] flex flex-col flex-shrink-0 transform transition-transform duration-200 ease-in-out md:transform-none"
      :class="mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'"
    >
      <!-- Sidebar Header -->
      <div class="px-5 h-14 flex items-center justify-between border-b border-[var(--border-subtle)] flex-shrink-0">
        <NuxtLink to="/" class="flex items-center gap-2.5 group" title="Return to Public Site">
          <div class="p-1 rounded-lg bg-[var(--accent-muted)] border border-[var(--accent-border)] group-hover:border-[var(--accent)] transition-colors">
            <img src="~/assets/images/logo.svg" alt="PhilNITS Lab Logo" class="w-5 h-5" />
          </div>
          <div class="flex flex-col">
            <h2 class="font-extrabold text-[var(--text-primary)] text-sm tracking-tight">PhilNITS <span class="text-[var(--accent)]">Lab</span></h2>
            <span class="text-[10px] text-[var(--text-tertiary)] font-medium">Review & OMR Portal</span>
          </div>
        </NuxtLink>

        <button 
          @click="mobileSidebarOpen = false" 
          class="md:hidden p-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] rounded-md"
        >
          <UIcon name="i-heroicons-x-mark" class="w-5 h-5" />
        </button>
      </div>

      <!-- Navigation Links -->
      <nav class="flex-1 px-3 py-4 space-y-1 overflow-y-auto min-h-0">
        <div class="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
          Main Menu
        </div>
        <NuxtLink 
          v-for="item in navItems" 
          :key="item.path" 
          :to="item.path"
          @click="mobileSidebarOpen = false"
          class="flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-150 text-xs font-semibold group relative"
          :class="[
            route.path === item.path 
              ? 'text-[var(--accent)] bg-[var(--accent-muted)] font-bold' 
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-overlay)]'
          ]"
        >
          <!-- Active Indicator Bar -->
          <div 
            v-if="route.path === item.path" 
            class="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[var(--accent)] rounded-r-full"
          ></div>

          <UIcon 
            :name="item.icon" 
            class="w-4 h-4 flex-shrink-0 transition-transform group-hover:scale-110" 
            :class="route.path === item.path ? 'text-[var(--accent)]' : 'text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)]'"
          />
          <span class="truncate">{{ item.label }}</span>
        </NuxtLink>
      </nav>

      <!-- Sidebar Bottom Action & User Profile -->
      <div class="p-3 border-t border-[var(--border-subtle)] bg-[var(--surface-sunken)] flex-shrink-0">
        <div class="p-2 bg-[var(--surface-raised)] border border-[var(--border-subtle)] rounded-lg flex items-center justify-between gap-2.5">
          <div class="flex items-center gap-2 overflow-hidden">
            <UAvatar
              :src="userAvatar || undefined"
              :alt="userName"
              class="w-7 h-7 flex-shrink-0 rounded-md! border border-[var(--border)]"
            />
            <div class="overflow-hidden">
              <p class="text-xs font-bold text-[var(--text-primary)] truncate leading-tight">{{ userName }}</p>
              <p class="text-[10px] text-[var(--text-tertiary)] truncate leading-tight" v-if="isMock">Offline Mode</p>
              <p class="text-[10px] text-[var(--text-tertiary)] truncate leading-tight" v-else>{{ user?.email }}</p>
            </div>
          </div>
          
          <button 
            @click="handleSignOut" 
            class="p-1.5 text-[var(--text-tertiary)] hover:text-[var(--error)] hover:bg-[var(--error-muted)] rounded-md transition cursor-pointer"
            title="Sign Out"
          >
            <UIcon name="i-heroicons-arrow-left-on-rectangle" class="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>

    <!-- Main Content Area -->
    <div class="flex-1 flex flex-col h-screen overflow-hidden">
      <!-- Top Navigation & Breadcrumb Header -->
      <header class="h-14 border-b border-[var(--border-subtle)] bg-[var(--surface-raised)]/90 backdrop-blur-md px-4 md:px-6 flex items-center justify-between sticky top-0 z-30 flex-shrink-0">
        <div class="flex items-center gap-3">
          <button 
            @click="mobileSidebarOpen = true"
            class="md:hidden p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-overlay)] rounded-lg"
            aria-label="Open navigation menu"
          >
            <UIcon name="i-heroicons-bars-3" class="w-5 h-5" />
          </button>
          
          <!-- Breadcrumb Page Title -->
          <div class="flex items-center gap-1.5 text-xs font-bold">
            <span class="text-[var(--text-secondary)] hidden sm:inline">Portal</span>
            <span class="text-[var(--text-tertiary)] hidden sm:inline">/</span>
            <span class="text-[var(--text-primary)]">{{ currentPageTitle }}</span>
          </div>
        </div>

        <!-- Top Right Actions -->
        <div class="flex items-center gap-2">
          <ColorModeToggle />
        </div>
      </header>

      <!-- Main Slot Content -->
      <main class="flex-1 p-4 md:p-8 overflow-y-auto">
        <slot />
      </main>
    </div>

    <!-- Sign Out Confirmation Modal -->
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
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuth } from '~/composables/useAuth'

const route = useRoute()
const { user, userName, userAvatar, isMock, signOut } = useAuth()
const mobileSidebarOpen = ref(false)

const navItems = [
  { label: 'Dashboard Overview', path: '/dashboard', icon: 'i-heroicons-squares-2x2' },
  { label: 'Practice Exams', path: '/dashboard/exams', icon: 'i-heroicons-document-text' },
  { label: 'Upload OMR Sheet', path: '/dashboard/upload', icon: 'i-heroicons-camera' },
  { label: 'Exam Scores & History', path: '/dashboard/analytics', icon: 'i-heroicons-table-cells' }
]

const currentPageTitle = computed(() => {
  const current = navItems.find(item => item.path === route.path)
  if (current) return current.label
  if (route.path.startsWith('/dashboard/exams/')) return 'Exam Session'
  return 'Dashboard'
})

const showSignOutModal = ref(false)

const handleSignOut = () => {
  showSignOutModal.value = true
}

const executeSignOut = async () => {
  await signOut()
  await navigateTo('/')
}
</script>
