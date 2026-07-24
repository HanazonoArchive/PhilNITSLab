import { useState, useRuntimeConfig } from '#imports'

export interface SupabaseHealthState {
  status: 'idle' | 'checking' | 'healthy' | 'unreachable' | 'mock'
  latencyMs: number | null
  lastChecked: string | null
  error: string | null
}

export const useSupabaseHealth = () => {
  const health = useState<SupabaseHealthState>('supabase_health', () => ({
    status: 'idle',
    latencyMs: null,
    lastChecked: null,
    error: null
  }))

  const checkHealth = async (force: boolean = false): Promise<void> => {
    if (typeof window === 'undefined') return

    const config = useRuntimeConfig()
    const url = config.public.supabaseUrl || (config.public as any).supabase?.url
    const key = config.public.supabaseAnonKey || (config.public as any).supabase?.key

    const hasSupabase = Boolean(
      url && 
      url !== 'https://placeholder-url.supabase.co' &&
      key && 
      key !== 'placeholder-anon-key'
    )

    if (!hasSupabase) {
      health.value = {
        status: 'mock',
        latencyMs: null,
        lastChecked: new Date().toLocaleTimeString(),
        error: null
      }
      return
    }

    // Cooldown check (don't ping more than once every 4 minutes unless forced or status is idle)
    const LAST_PING_KEY = 'philnits_supabase_last_ping'
    const lastPingStr = safeLocalStorage.getItem(LAST_PING_KEY)
    if (!force && lastPingStr && health.value.status === 'healthy') {
      const elapsed = Date.now() - parseInt(lastPingStr, 10)
      if (elapsed < 4 * 60 * 1000) {
        return
      }
    }

    health.value = {
      ...health.value,
      status: 'checking'
    }
    const startTime = Date.now()

    try {
      // Supabase Auth Health check endpoint (returns 200 OK with anon key)
      const cleanUrl = url.replace(/\/+$/, '')
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 6000)

      try {
        const response = await window.fetch(`${cleanUrl}/auth/v1/health`, {
          method: 'GET',
          headers: {
            'apikey': key
          },
          signal: controller.signal
        })

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }

        health.value = {
          status: 'healthy',
          latencyMs: Date.now() - startTime,
          lastChecked: new Date().toLocaleTimeString(),
          error: null
        }
      } finally {
        clearTimeout(timeoutId)
      }
    } catch (err: any) {
      const isAbort = err?.name === 'AbortError'
      const errorMessage = isAbort ? 'Connection timed out' : (err?.message || 'Connection failed')
      console.warn('Supabase health ping failed:', errorMessage)
      health.value = {
        status: 'unreachable',
        latencyMs: null,
        lastChecked: new Date().toLocaleTimeString(),
        error: errorMessage
      }
    } finally {
      safeLocalStorage.setItem(LAST_PING_KEY, Date.now().toString())
    }
  }

  return {
    health,
    checkHealth
  }
}
