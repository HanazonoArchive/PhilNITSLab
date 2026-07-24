/**
 * SSR-Safe LocalStorage wrapper that prevents 'localStorage is not defined' errors
 * during Server-Side Rendering (SSR) and handles security/quota browser exceptions cleanly.
 */
export const safeLocalStorage = {
  getItem(key: string): string | null {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return null
    }
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },

  setItem(key: string, value: string): void {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return
    }
    try {
      localStorage.setItem(key, value)
    } catch {
      // Ignore quota or security sandbox exceptions
    }
  },

  removeItem(key: string): void {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return
    }
    try {
      localStorage.removeItem(key)
    } catch {
      // Ignore security sandbox exceptions
    }
  }
}
