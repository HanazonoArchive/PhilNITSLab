import { defineStore } from 'pinia'
import type { User } from '@supabase/supabase-js'

interface AuthState {
  user: User | null
  session: any | null
  loading: boolean
  isMock: boolean
  initialized: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    session: null,
    loading: false,
    isMock: false,
    initialized: false
  }),
  
  getters: {
    isAuthenticated: (state) => !!state.user,
    userName: (state) => {
      if (state.isMock) return 'Mock Reviewer'
      return state.user?.user_metadata?.full_name || state.user?.email || 'User'
    },
    userAvatar: (state) => {
      if (state.isMock) return null
      return state.user?.user_metadata?.avatar_url || null
    }
  },
  
  actions: {
    async init() {
      if (this.initialized) return
      this.loading = true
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
        console.warn('Supabase configuration missing or invalid. Falling back to local mock mode.')
        const storedMockUser = safeLocalStorage.getItem('philnits_mock_user')
        if (storedMockUser) {
          try {
            this.user = JSON.parse(storedMockUser)
            this.isMock = true
          } catch {
            safeLocalStorage.removeItem('philnits_mock_user')
          }
        }
        this.loading = false
        this.initialized = true
        return
      }

      try {
        const { data, error } = await useSupabaseClient().auth.getSession()
        if (error) throw error
        this.session = data.session
        this.user = data.session?.user || null
        this.isMock = false
      } catch (err) {
        console.error('Failed to init Supabase session:', err)
        // Check for mock session as fallback
        const storedMockUser = safeLocalStorage.getItem('philnits_mock_user')
        if (storedMockUser) {
          try {
            this.user = JSON.parse(storedMockUser)
            this.isMock = true
          } catch {
            safeLocalStorage.removeItem('philnits_mock_user')
          }
        }
      } finally {
        this.loading = false
        this.initialized = true
      }
    },
    
    async signInWithGitHub() {
      const config = useRuntimeConfig()
      const hasSupabase = config.public.supabaseUrl && 
                          config.public.supabaseUrl !== 'https://placeholder-url.supabase.co'
                          
      if (!hasSupabase) {
        // Automatically mock sign-in if credentials are not configured
        this.signInWithMock()
        return
      }

      try {
        const { error } = await useSupabaseClient().auth.signInWithOAuth({
          provider: 'github',
          options: {
            redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : '/auth/callback'
          }
        })
        if (error) throw error
      } catch (err) {
        console.error('Supabase OAuth failed, using Mock sign in:', err)
        this.signInWithMock()
      }
    },
    
    signInWithMock() {
      const mockUser = {
        id: '00000000-0000-0000-0000-000000000000',
        email: 'reviewer@philnits-lab.dev',
        user_metadata: {
          full_name: 'Mock Reviewer',
          avatar_url: null
        }
      } as unknown as User
      
      this.user = mockUser
      this.isMock = true
      safeLocalStorage.setItem('philnits_mock_user', JSON.stringify(mockUser))
      navigateTo('/dashboard')
    },
    
    async signOut() {
      this.loading = true
      try {
        if (!this.isMock) {
          await useSupabaseClient().auth.signOut()
        }
      } catch (err) {
        console.error('Supabase sign out error:', err)
      } finally {
        this.user = null
        this.session = null
        this.isMock = false
        safeLocalStorage.removeItem('philnits_mock_user')
        this.loading = false
        navigateTo('/')
      }
    }
  }
})
