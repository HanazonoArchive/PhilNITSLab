import { defineEventHandler, useRuntimeConfig } from '#imports'

const PLACEHOLDER_URL = 'https://placeholder-url.supabase.co'
const PLACEHOLDER_KEY = 'placeholder-anon-key'

export default defineEventHandler(async () => {
  const config = useRuntimeConfig()
  const url = (config.public.supabaseUrl || process.env.NUXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '') as string
  const key = (config.public.supabaseAnonKey || process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_KEY || '') as string

  if (!url || url === PLACEHOLDER_URL || !key || key === PLACEHOLDER_KEY) {
    return {
      status: 'unconfigured',
      error: 'Supabase environment variables are not configured',
      timestamp: new Date().toISOString()
    }
  }

  const startTime = Date.now()
  try {
    const cleanUrl = url.replace(/\/+$/, '')
    const response = await fetch(`${cleanUrl}/auth/v1/health`, {
      method: 'GET',
      headers: {
        'apikey': key
      }
    })

    const latencyMs = Date.now() - startTime

    return {
      status: response.ok ? 'healthy' : 'unreachable',
      httpStatus: response.status,
      latencyMs,
      timestamp: new Date().toISOString()
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to ping Supabase'
    return {
      status: 'unreachable',
      error: message,
      timestamp: new Date().toISOString()
    }
  }
})
