import { computed, onUnmounted, shallowRef, toValue, type MaybeRefOrGetter } from 'vue'

/**
 * Manages a client-only object URL for a user-supplied official exam PDF file
 * without uploading or redistributing third-party copyrighted documents.
 */
export function useLocalExamPdf(remotePdfUrl: MaybeRefOrGetter<string | undefined>) {
  const localPdfUrl = shallowRef<string | null>(null)
  const localFileName = shallowRef<string>('')

  const activePdfUrl = computed(() => localPdfUrl.value || toValue(remotePdfUrl) || '')
  const isLocalPdf = computed(() => Boolean(localPdfUrl.value))

  function revokeCurrentUrl() {
    if (localPdfUrl.value && typeof URL !== 'undefined') {
      URL.revokeObjectURL(localPdfUrl.value)
    }
    localPdfUrl.value = null
    localFileName.value = ''
  }

  function loadLocalPdf(event: Event) {
    const input = event.target as HTMLInputElement | null
    const file = input?.files?.[0]
    if (!file) return

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
    if (!isPdf) {
      if (input) input.value = ''
      return
    }

    revokeCurrentUrl()
    if (typeof URL !== 'undefined') {
      localPdfUrl.value = URL.createObjectURL(file)
      localFileName.value = file.name
    }
    if (input) input.value = ''
  }

  onUnmounted(revokeCurrentUrl)

  return {
    activePdfUrl,
    isLocalPdf,
    localFileName,
    loadLocalPdf,
    clearLocalPdf: revokeCurrentUrl
  }
}
