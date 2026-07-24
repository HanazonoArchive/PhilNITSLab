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
    const lastPingStr = localStorage.getItem(LAST_PING_KEY)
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
      // Direct REST API ping to Supabase endpoint (works for both guests and authenticated users)
      const cleanUrl = url.replace(/\/+$/, '')
      const response = await window.fetch(`${cleanUrl}/rest/v1/`, {
        method: 'GET',
        headers: {
          'apikey': key,
          'Authorization': `Bearer ${key}`
        }
      })

      if (!response.ok && response.status !== 401 && response.status !== 403) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      health.value = {
        status: 'healthy',
        latencyMs: Date.now() - startTime,
        lastChecked: new Date().toLocaleTimeString(),
        error: null
      }
    } catch (err: any) {
      console.warn('Supabase health ping failed:', err?.message || err)
      health.value = {
        status: 'unreachable',
        latencyMs: null,
        lastChecked: new Date().toLocaleTimeString(),
        error: err?.message || 'Connection failed'
      }
    } finally {
      localStorage.setItem(LAST_PING_KEY, Date.now().toString())
    }
  }

  return {
    health,
    checkHealth
  }
}
