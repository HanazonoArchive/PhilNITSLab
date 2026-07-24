// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  nitro: {
    preset: 'netlify'
  },
  app: {
    head: {
      title: 'PhilNITS Lab - FE & IP Exam Reviewer & OMR Grading Portal',
      titleTemplate: '%s',
      htmlAttrs: {
        lang: 'en'
      },
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' },
        { rel: 'canonical', href: process.env.NUXT_PUBLIC_SITE_URL || 'https://philnitslab.netlify.app' }
      ],
      meta: [
        { name: 'charset', content: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Practice with official PhilNITS FE & IP exam papers, mark interactive answer sheets online, and grade printed OMR bubble sheets instantly.' },
        { name: 'keywords', content: 'PhilNITS, PhilNITS reviewer, FE exam, IP exam, Fundamental Information Technology Engineer, IT Passport, OMR grading, OMR bubble sheet, exam practice, IT certification Philippines' },
        { name: 'robots', content: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1' },
        { name: 'author', content: 'PhilNITS Lab' },
        { name: 'google-site-verification', content: 'googlef54d3799165d396c' },

        // OpenGraph
        { property: 'og:site_name', content: 'PhilNITS Lab' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'PhilNITS Lab - FE & IP Exam Reviewer & OMR Grading Portal' },
        { property: 'og:description', content: 'Practice with official PhilNITS FE & IP exam papers, mark interactive answer sheets online, and grade printed OMR bubble sheets instantly.' },
        { property: 'og:url', content: process.env.NUXT_PUBLIC_SITE_URL || 'https://philnitslab.netlify.app' },
        { property: 'og:image', content: `${process.env.NUXT_PUBLIC_SITE_URL || 'https://philnitslab.netlify.app'}/logo.svg` },

        // Twitter Card
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: 'PhilNITS Lab - FE & IP Exam Reviewer' },
        { name: 'twitter:description', content: 'Practice with official PhilNITS FE & IP exam papers and grade printed OMR bubble sheets instantly.' }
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