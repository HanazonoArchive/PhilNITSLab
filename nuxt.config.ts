// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  nitro: {
    preset: 'netlify'
  },
  app: {
    head: {
      title: 'PhilNITS Lab - Premium Exam Prep Portal',
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }
      ],
      meta: [
        { name: 'description', content: 'Comprehensive exam preparation platform with automatic OMR sheet grading and calibration analysis.' }
      ]
    }
  },
  devtools: { enabled: true },

  experimental: {
    appManifest: false
  },

  future: {
    compatibilityVersion: 4,
  },

  modules: [
    '@nuxt/eslint',
    '@nuxt/image',
    '@nuxt/ui',
    '@nuxt/content',
    '@nuxt/scripts',
    '@nuxtjs/supabase',
    '@pinia/nuxt',
    '@vueuse/nuxt'
  ],

  image: {
    provider: 'none'
  },

  css: ['~/assets/css/main.css'],

  components: [
    {
      path: '~/components',
      pathPrefix: false
    }
  ],

  supabase: {
    redirect: false,
    url: process.env.NUXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || 'https://irzilwmxunkcnajslbsi.supabase.co',
    key: process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlyemlsd214dW5rY25hanNsYnNpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ1NTE5NzIsImV4cCI6MjEwMDEyNzk3Mn0.4VIHe2L7TIBGAehqoKjrBPxSjFGlg4S0tXHvV5djzIA'
  },

  runtimeConfig: {
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://philnitslab.netlify.app',
      supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || process.env.NUXT_SUPABASE_URL || 'https://irzilwmxunkcnajslbsi.supabase.co',
      supabaseAnonKey: process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NUXT_SUPABASE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlyemlsd214dW5rY25hanNsYnNpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ1NTE5NzIsImV4cCI6MjEwMDEyNzk3Mn0.4VIHe2L7TIBGAehqoKjrBPxSjFGlg4S0tXHvV5djzIA'
    }
  }
})