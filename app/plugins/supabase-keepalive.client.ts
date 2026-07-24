import { defineNuxtPlugin } from '#imports'
import { useSupabaseHealth } from '~/composables/useSupabaseHealth'

export default defineNuxtPlugin(() => {
  const { checkHealth } = useSupabaseHealth()

  // Run health check immediately on client app mount
  checkHealth(true)

  // Set up periodic keep-alive interval (runs every 5 minutes while client tab remains active)
  const KEEP_ALIVE_INTERVAL_MS = 5 * 60 * 1000
  const intervalId = setInterval(() => {
    checkHealth(true)
  }, KEEP_ALIVE_INTERVAL_MS)

  // Clean up interval if window unloads
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', () => {
      clearInterval(intervalId)
    })
  }
})
