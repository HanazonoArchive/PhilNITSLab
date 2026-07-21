import { computed } from 'vue'
import { useAuthStore } from '~/stores/auth'

export const useAuth = () => {
  const store = useAuthStore()
  
  return {
    user: computed(() => store.user),
    isAuthenticated: computed(() => store.isAuthenticated),
    userName: computed(() => store.userName),
    userAvatar: computed(() => store.userAvatar),
    loading: computed(() => store.loading),
    isMock: computed(() => store.isMock),
    signInWithGitHub: store.signInWithGitHub,
    signInWithMock: store.signInWithMock,
    signOut: store.signOut,
    init: store.init
  }
}
