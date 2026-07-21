<template>
  <div class="bg-[var(--surface-raised)] rounded-xl p-5 border border-[var(--border)] flex flex-col justify-between h-full">
    <div>
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider">Confidence Calibration</h3>
        <span 
          class="text-xs px-2 py-0.5 rounded-md font-medium border"
          :class="calibrationStatus.class"
        >
          {{ calibrationStatus.label }}
        </span>
      </div>
      
      <div class="h-[220px] relative flex items-center justify-center">
        <canvas ref="chartCanvas" class="max-w-full max-h-full"></canvas>
      </div>
    </div>
    
    <div v-if="calibrationMessage" class="mt-3.5 p-3.5 bg-[var(--surface-sunken)] rounded-lg border border-[var(--border-subtle)] text-xs leading-relaxed text-[var(--text-secondary)]">
      <p class="text-[var(--text-primary)] font-medium mb-1">Calibration Diagnosis:</p>
      {{ calibrationMessage }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch, onUnmounted } from 'vue'
import { Chart, registerables } from 'chart.js'
import { useAnalyticsStore } from '~/stores/analytics'

Chart.register(...registerables)

const analyticsStore = useAnalyticsStore()
const chartCanvas = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

const calibrationData = computed(() => analyticsStore.confidenceCalibration)

const calibrationStatus = computed(() => {
  const data = calibrationData.value
  const activeSubmissionCount = analyticsStore.gradedSubmissions.length
  
  if (activeSubmissionCount === 0) {
    return { label: 'No Logs Yet', class: 'bg-[var(--surface-overlay)] text-[var(--text-tertiary)] border-[var(--border)]' }
  }
  
  let totalError = 0
  let validPoints = 0
  
  data.forEach(d => {
    if (d.count > 0 || d.accuracy > 0) {
      const expectedAccuracy = d.confidence * 20
      totalError += Math.abs(expectedAccuracy - d.accuracy)
      validPoints++
    }
  });
  
  const avgError = validPoints > 0 ? totalError / validPoints : 20
  
  if (avgError < 10) return { label: 'Well Calibrated ✅', class: 'bg-[var(--success-muted)] text-[var(--success)] border-[var(--success-border)]' }
  if (avgError < 22) return { label: 'Moderately Calibrated ⚠️', class: 'bg-[var(--warning-muted)] text-[var(--warning)] border-[var(--warning-border)]' }
  return { label: 'Poorly Calibrated ❌', class: 'bg-[var(--error-muted)] text-[var(--error)] border-[var(--error-border)]' }
})

const calibrationMessage = computed(() => {
  const status = calibrationStatus.value.label
  
  if (status.includes('No Logs')) {
    return 'Complete mock exams and rate your confidence for each question to review calibration metrics.'
  }
  if (status.includes('Well')) {
    return 'Superb self-awareness! You have a highly accurate assessment of your own knowledge. When you mark a question as "Pretty Sure" or "Absolutely Sure", you consistently answer correctly.'
  }
  if (status.includes('Moderately')) {
    return 'You have a reasonable sense of what you know. There are occasional gaps where you choose "Somewhat Sure" but answer incorrectly, or vice-versa. Continue practice to fine-tune your intuition.'
  }
  return 'Your confidence levels do not align with your actual scores. You might be overconfident (guessing answers but rating them as highly certain) or underconfident. Focus on analyzing wrong answers.'
})

const renderChart = () => {
  if (!chartCanvas.value) return
  
  if (chartInstance) {
    chartInstance.destroy()
  }
  
  const dataPoints = calibrationData.value
  
  chartInstance = new Chart(chartCanvas.value, {
    type: 'scatter',
    data: {
      datasets: [
        {
          label: 'Your Calibration',
          data: dataPoints.map(d => ({ x: d.confidence * 20, y: d.accuracy })),
          backgroundColor: '#e8a23a',
          borderColor: '#e8a23a',
          pointRadius: 5,
          pointHoverRadius: 7
        },
        {
          label: 'Perfect Calibration Line',
          data: [
            { x: 0, y: 0 },
            { x: 100, y: 100 }
          ],
          type: 'line',
          borderColor: '#6b6879',
          borderWidth: 1.5,
          borderDash: [4, 4],
          pointRadius: 0,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          min: 0,
          max: 100,
          title: {
            display: true,
            text: 'Confidence Level (%)',
            color: '#6b6879',
            font: { size: 10, weight: 500 }
          },
          ticks: { color: '#6b6879', stepSize: 20 },
          grid: { color: 'rgba(255, 255, 255, 0.03)' }
        },
        y: {
          min: 0,
          max: 100,
          title: {
            display: true,
            text: 'Actual Accuracy (%)',
            color: '#6b6879',
            font: { size: 10, weight: 500 }
          },
          ticks: { color: '#6b6879', stepSize: 20 },
          grid: { color: 'rgba(255, 255, 255, 0.03)' }
        }
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: (context) => {
              return `Confidence: ${context.parsed.x}%, Accuracy: ${context.parsed.y}%`
            }
          },
          backgroundColor: '#1a1820',
          titleColor: '#ededef',
          bodyColor: '#e8a23a',
          borderColor: '#2a2730',
          borderWidth: 1
        }
      }
    }
  })
}

onMounted(() => {
  renderChart()
})

watch(() => calibrationData.value, () => {
  renderChart()
}, { deep: true })

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
  }
})
</script>
