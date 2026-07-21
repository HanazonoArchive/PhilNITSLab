<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()
const supabaseUser = useSupabaseUser()

// Keep Pinia user state reactively in sync with Supabase client
watch(supabaseUser, (newUser) => {
  if (newUser) {
    authStore.user = newUser as any
    authStore.isMock = false
  } else if (!authStore.isMock) {
    authStore.user = null
    authStore.session = null
  }
}, { immediate: true })

onMounted(async () => {
  await authStore.init()
})
</script>

