<template>
  <div class="min-h-screen bg-white text-black p-8 font-sans relative selection:bg-violet-100">
    <!-- Top toolbar - Hidden when printing -->
    <div class="print:hidden bg-slate-100 border-b border-slate-200 p-4 mb-8 -mx-8 -mt-8 flex justify-between items-center shadow-sm">
      <div class="flex items-center gap-2">
        <UIcon name="i-heroicons-printer" class="w-5 h-5 text-slate-600" />
        <span class="text-sm font-bold text-slate-800">Printable OMR Answer Sheet Generator</span>
      </div>
      <div class="flex gap-2">
        <button 
          @click="goBack" 
          class="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-50 transition cursor-pointer text-slate-700"
        >
          Close Preview
        </button>
        <button 
          @click="printSheet" 
          class="px-5 py-2 bg-[#c98a28] hover:bg-[#b07a22] text-white rounded-lg text-xs font-bold transition shadow cursor-pointer flex items-center gap-1.5"
        >
          <UIcon name="i-heroicons-printer" class="w-4 h-4" />
          <span>Print Sheet Now</span>
        </button>
      </div>
    </div>

    <!-- OMR Printable Page container -->
    <div class="w-full max-w-[210mm] mx-auto bg-white p-6 border border-slate-300 rounded shadow-md relative print:shadow-none print:border-none print:p-0 page-content">
      
      <!-- Four OMR Corner Registration Anchors (Critical for OMR Scanner Alignment) -->
      <!-- Top-Left Anchor -->
      <svg class="absolute top-6 left-6 w-6 h-6" viewBox="0 0 100 100">
        <rect width="100" height="100" fill="black" />
      </svg>
      <!-- Top-Right Anchor -->
      <svg class="absolute top-6 right-6 w-6 h-6" viewBox="0 0 100 100">
        <rect width="100" height="100" fill="black" />
      </svg>
      <!-- Bottom-Left Anchor -->
      <svg class="absolute bottom-6 left-6 w-6 h-6" viewBox="0 0 100 100">
        <rect width="100" height="100" fill="black" />
      </svg>
      <!-- Bottom-Right Anchor -->
      <svg class="absolute bottom-6 right-6 w-6 h-6" viewBox="0 0 100 100">
        <rect width="100" height="100" fill="black" />
      </svg>

      <!-- Content wrapper with padding to clear anchors -->
      <div class="px-6 py-6 space-y-5">
        
        <!-- Header -->
        <div class="text-center border-b-2 border-black pb-3">
          <h1 class="text-2xl font-black tracking-wider uppercase">PHILNITS EXAMINATION</h1>
          <h2 class="text-base font-bold tracking-wide text-slate-700 mt-0.5">AI-GRADED OMR ANSWER SHEET & CONFIDENCE MAP</h2>
          <p class="text-[9px] text-slate-500 mt-1 font-mono">PHILNITS LAB STANDARD TEMPLATE v1.1 · EXAM ID REF: FE-IP-100-CONF</p>
        </div>

        <!-- Student Information Card -->
        <div class="grid grid-cols-2 gap-4 border border-black p-3 rounded-lg bg-slate-50/50">
          <div class="space-y-2">
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-bold w-24">STUDENT NAME:</span>
              <div class="flex-1 border-b border-black h-4"></div>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-bold w-24">STUDENT ID:</span>
              <div class="flex-1 border-b border-black h-4"></div>
            </div>
          </div>
          <div class="space-y-2">
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-bold w-24">EXAM DATE:</span>
              <div class="flex-1 border-b border-black h-4"></div>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-bold w-24">EXAM PAPER ID:</span>
              <div class="flex-1 border-b border-black h-4 font-mono text-[10px] pl-2 text-slate-400">FE / IP MOCK SELECT</div>
            </div>
          </div>
        </div>

        <!-- Scanning instructions -->
        <div class="border border-black border-dashed p-3 rounded-lg text-[10px] space-y-1 bg-slate-50/30">
          <p class="font-bold uppercase tracking-wider text-slate-800">⚠️ IMPORTANT FILLING INSTRUCTIONS:</p>
          <ul class="list-disc list-inside space-y-0.5 pl-1 text-slate-600">
            <li>Use a dark blue or black ballpoint pen or charcoal pencil to fill out the sheet.</li>
            <li>Fill the circle completely. <span class="font-bold">Do NOT</span> mark with crosses (<span class="font-mono">✗</span>), checkmarks (<span class="font-mono">✓</span>), or dots.</li>
            <li>For each question, shade **one** Answer choice (A-D) **AND** **one** Confidence level: 
              <span class="font-bold text-slate-800">K</span> (Know it), 
              <span class="font-bold text-slate-800">H</span> (Heard of it), or 
              <span class="font-bold text-slate-800">G</span> (Guess).
            </li>
            <li>Ensure the four black corner alignment anchors are completely visible when taking a photo.</li>
          </ul>
        </div>

        <!-- 100 Question Bubble Matrix arranged in 5 Columns -->
        <div class="grid grid-cols-5 gap-x-4 gap-y-3 border border-black p-3 rounded-lg bg-white">
          <div v-for="col in 5" :key="col" class="space-y-1">
            <div class="grid grid-cols-9 text-center text-[9px] font-black border-b border-slate-300 pb-1 mb-1 font-mono">
              <span class="col-span-1 text-left">Q</span>
              <span class="col-span-1">A</span>
              <span class="col-span-1">B</span>
              <span class="col-span-1">C</span>
              <span class="col-span-1">D</span>
              <span class="col-span-1 text-slate-400">|</span>
              <span class="col-span-1 text-emerald-600">K</span>
              <span class="col-span-1 text-indigo-600">H</span>
              <span class="col-span-1 text-rose-600">G</span>
            </div>
            
            <div 
              v-for="qOffset in 20" 
              :key="qOffset" 
              class="grid grid-cols-9 items-center text-center font-mono text-xs"
            >
              <!-- Question Number (e.g. 01) -->
              <span class="col-span-1 text-[9px] font-bold text-slate-500 text-left">
                {{ formatNumber((col - 1) * 20 + qOffset) }}
              </span>
              
              <!-- Answer Bubbles A, B, C, D -->
              <span 
                v-for="opt in ['A', 'B', 'C', 'D']" 
                :key="opt"
                class="col-span-1 w-3.5 h-3.5 rounded-full border border-black flex items-center justify-center mx-auto text-[8px] font-sans font-bold hover:bg-slate-100 cursor-pointer"
              >
                {{ opt }}
              </span>
              
              <!-- Divider -->
              <span class="col-span-1 text-slate-300 text-[10px]">|</span>
              
              <!-- Confidence Bubbles K, H, G -->
              <span 
                v-for="conf in ['K', 'H', 'G']" 
                :key="conf"
                class="col-span-1 w-3.5 h-3.5 rounded-full border border-slate-600 flex items-center justify-center mx-auto text-[7px] font-sans font-bold hover:bg-slate-100 cursor-pointer text-slate-500"
                :class="{
                  'border-emerald-500! text-emerald-600!': conf === 'K',
                  'border-indigo-500! text-indigo-600!': conf === 'H',
                  'border-rose-400! text-rose-500!': conf === 'G'
                }"
              >
                {{ conf }}
              </span>
            </div>
          </div>
        </div>
        
        <!-- Legend footer for Confidence Levels -->
        <div class="flex justify-center gap-6 pt-1 text-[9px] font-mono text-slate-500 border-t border-slate-100">
          <span class="font-bold text-slate-800">Confidence Legend:</span>
          <span class="flex items-center gap-1"><span class="w-3 h-3 rounded-full border border-emerald-500 flex items-center justify-center text-[7px] font-bold text-emerald-600">K</span> Know it</span>
          <span class="flex items-center gap-1"><span class="w-3 h-3 rounded-full border border-indigo-500 flex items-center justify-center text-[7px] font-bold text-indigo-600">H</span> Heard of it</span>
          <span class="flex items-center gap-1"><span class="w-3 h-3 rounded-full border border-rose-500 flex items-center justify-center text-[7px] font-bold text-rose-600">G</span> Guessing</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

useHead({
  title: 'Print OMR Sheet - PhilNITS Lab'
})

definePageMeta({
  layout: false // Bypasses the dark dashboard layout
})

const router = useRouter()

const formatNumber = (num: number) => {
  return num < 10 ? `0${num}` : num.toString()
}

const printSheet = () => {
  window.print()
}

const goBack = () => {
  router.back()
}
</script>

<style scoped>
@media print {
  body {
    background-color: white !important;
    color: black !important;
  }
  .page-content {
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
    width: 210mm !important;
    height: 297mm !important;
    position: relative !important;
    box-sizing: border-box !important;
    margin: 0 auto !important;
  }
  /* Force exact print margins to fit A4 */
  @page {
    size: A4 portrait;
    margin: 0;
  }
}
</style>
