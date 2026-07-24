import { defineEventHandler, useRuntimeConfig } from '#imports'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const url = (config.public.supabaseUrl || process.env.SUPABASE_URL || 'https://irzilwmxunkcnajslbsi.supabase.co') as string
  const key = (config.public.supabaseAnonKey || process.env.SUPABASE_KEY || '') as string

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
  } catch (err: any) {
    return {
      status: 'unreachable',
      error: err?.message || 'Failed to ping Supabase',
      timestamp: new Date().toISOString()
    }
  }
})
