// Global Route Protection Middleware for PhilNITS Lab
// Path: app/middleware/auth.global.ts

import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore()
  const supabaseUser = useSupabaseUser()

  // Sync Supabase state to Pinia immediately if populated by server/cookies
  if (supabaseUser.value) {
    authStore.user = supabaseUser.value as any
    authStore.isMock = false
    authStore.initialized = true
  }

  // Wait for session recovery to complete before routing
  if (!authStore.initialized) {
    await authStore.init()
  }

  // Define routes that do not require authentication
  const publicRoutes = ['/', '/about', '/auth', '/auth/callback', '/print-omr']
  
  const isPublicRoute = publicRoutes.includes(to.path)

  // If the user is trying to access a protected route and is not logged in
  if (!isPublicRoute && !authStore.isAuthenticated) {
    return navigateTo('/auth')
  }

  // If the user is already logged in and tries to access the auth page
  if (to.path === '/auth' && authStore.isAuthenticated) {
    return navigateTo('/dashboard')
  }
})
