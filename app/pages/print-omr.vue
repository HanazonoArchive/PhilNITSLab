<template>
  <div class="min-h-screen bg-slate-100 text-black p-6 font-sans relative print:bg-white print:p-0">
    <!-- Top toolbar - Hidden when printing -->
    <div class="print:hidden bg-white border-b border-slate-200 p-4 mb-8 -mx-6 -mt-6 flex justify-between items-center shadow-sm">
      <div class="flex items-center gap-2">
        <UIcon name="i-heroicons-printer" class="w-5 h-5 text-slate-600" />
        <span class="text-sm font-bold text-slate-800">Printable OMR Answer Sheet Generator</span>
      </div>
      <div class="flex gap-2">
        <button 
          @click="goBack" 
          class="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-50 transition cursor-pointer text-slate-700 bg-white"
        >
          Close Preview
        </button>
        <button 
          @click="printSheet" 
          class="px-5 py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-lg text-xs font-bold transition shadow cursor-pointer flex items-center gap-1.5"
        >
          <UIcon name="i-heroicons-printer" class="w-4 h-4" />
          <span>Print Sheet Now</span>
        </button>
      </div>
    </div>

    <!-- OMR Printable Page container (Exact A4 size 210mm x 297mm) -->
    <div class="page-content bg-white border border-slate-300 rounded-lg relative print:shadow-none print:border-none print:p-0">
      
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
      <div class="px-10 py-10 space-y-6">
        
        <!-- Header -->
        <div class="text-center border-b-2 border-black pb-4">
          <h1 class="text-2xl font-black tracking-wider uppercase">PHILNITS EXAMINATION</h1>
          <h2 class="text-base font-bold tracking-wide text-slate-700 mt-0.5">OMR BUBBLE ANSWER SHEET</h2>
          <p class="text-[9px] text-slate-500 mt-1 font-mono">PHILNITS LAB STANDARD OMR TEMPLATE v2.0 · 100-ITEM MULTIPLE CHOICE (A-D)</p>
        </div>

        <!-- Student Information Card -->
        <div class="grid grid-cols-2 gap-4 border border-black p-4 rounded-lg bg-slate-50/50">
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
              <div class="flex-1 border-b border-black h-4 font-mono text-[10px] pl-2 text-slate-400">IP / FE EXAMINATION PAPER</div>
            </div>
          </div>
        </div>

        <!-- Scanning instructions -->
        <div class="border border-black border-dashed p-4 rounded-lg text-[10px] space-y-1.5 bg-slate-50/30">
          <p class="font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
            <UIcon name="i-heroicons-exclamation-triangle" class="w-4 h-4 text-slate-800" />
            <span>IMPORTANT FILLING INSTRUCTIONS:</span>
          </p>
          <ul class="list-disc list-inside space-y-0.5 pl-1 text-slate-600">
            <li>Use a dark blue or black ballpoint pen or pencil to fill out the sheet.</li>
            <li>Fill the circle completely. <span class="font-bold">Do NOT</span> mark with crosses (<span class="font-mono">✗</span>), checkmarks (<span class="font-mono">✓</span>), or dots.</li>
            <li>For each question, shade exactly **one** Answer choice (<span class="font-bold text-slate-800">A</span>, <span class="font-bold text-slate-800">B</span>, <span class="font-bold text-slate-800">C</span>, or <span class="font-bold text-slate-800">D</span>).</li>
            <li>Ensure the four black corner registration marks are completely visible when taking a photo for automatic grading.</li>
          </ul>
        </div>

        <!-- 100 Question Bubble Matrix arranged in 5 Columns (A, B, C, D choices only) -->
        <div class="grid grid-cols-5 gap-x-5 gap-y-3 border border-black p-4 rounded-lg bg-white">
          <div v-for="col in 5" :key="col" class="space-y-1.5">
            <!-- Header Row: Q A B C D -->
            <div class="grid grid-cols-5 text-center text-[10px] font-black border-b border-slate-300 pb-1 mb-1 font-mono">
              <span class="text-left">Q#</span>
              <span>A</span>
              <span>B</span>
              <span>C</span>
              <span>D</span>
            </div>
            
            <div 
              v-for="qOffset in 20" 
              :key="qOffset" 
              class="grid grid-cols-5 items-center text-center font-mono text-xs py-0.5"
            >
              <!-- Question Number (e.g. 01) -->
              <span class="text-[9.5px] font-bold text-slate-600 text-left">
                {{ formatNumber((col - 1) * 20 + qOffset) }}
              </span>
              
              <!-- Answer Bubbles A, B, C, D -->
              <span 
                v-for="opt in ['A', 'B', 'C', 'D']" 
                :key="opt"
                class="w-4 h-4 rounded-full border border-black flex items-center justify-center mx-auto text-[8.5px] font-sans font-bold hover:bg-slate-100 cursor-pointer"
              >
                {{ opt }}
              </span>
            </div>
          </div>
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
/* Exact A4 dimensions on screen preview */
.page-content {
  width: 210mm;
  height: 297mm;
  box-sizing: border-box;
  margin: 0 auto;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

@page {
  size: A4 portrait;
  margin: 0;
}

@media print {
  html, body {
    width: 210mm;
    height: 297mm;
    margin: 0 !important;
    padding: 0 !important;
    background-color: white !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  
  .page-content {
    width: 210mm !important;
    height: 297mm !important;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    box-shadow: none !important;
    position: absolute !important;
    left: 0 !important;
    top: 0 !important;
    page-break-inside: avoid;
    page-break-after: avoid;
  }
}
</style>
