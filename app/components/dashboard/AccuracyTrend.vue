<template>
  <div class="bg-[var(--surface-raised)] rounded-xl p-5 border border-[var(--border)] flex flex-col justify-between h-full">
    <h3 class="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider mb-4">Accuracy Trend Over Time</h3>
    
    <div class="flex-1 min-h-[220px] relative flex items-center justify-center">
      <canvas ref="chartCanvas" class="max-w-full max-h-full"></canvas>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onUnmounted } from 'vue'
import { Chart, registerables } from 'chart.js'
import { useAnalyticsStore } from '~/stores/analytics'
import { format } from 'date-fns'

Chart.register(...registerables)

const analyticsStore = useAnalyticsStore()
const chartCanvas = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

const renderChart = () => {
  if (!chartCanvas.value) return
  
  if (chartInstance) {
    chartInstance.destroy()
  }
  
  const submissions = analyticsStore.gradedSubmissions
  const labels = submissions.map(s => {
    try {
      return format(new Date(s.completedAt), 'MM/dd')
    } catch (e) {
      return s.completedAt
    }
  })
  const scores = submissions.map(s => s.result.score)
  
  chartInstance = new Chart(chartCanvas.value, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Exam Score (%)',
          data: scores,
          borderColor: '#e8a23a',
          backgroundColor: 'rgba(232, 162, 58, 0.08)',
          fill: true,
          tension: 0.35,
          borderWidth: 2,
          pointBackgroundColor: '#e8a23a',
          pointBorderColor: '#121117',
          pointRadius: 3.5,
          pointHoverRadius: 5
        },
        {
          label: 'Passing Threshold',
          data: new Array(labels.length).fill(60),
          borderColor: '#d4645c',
          borderWidth: 1,
          borderDash: [5, 5],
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
          ticks: {
            color: '#6b6879',
            font: { size: 10 }
          },
          grid: {
            display: false
          }
        },
        y: {
          min: 0,
          max: 100,
          ticks: {
            color: '#6b6879',
            font: { size: 10 },
            stepSize: 20
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.03)'
          }
        }
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: '#1a1820',
          titleColor: '#ededef',
          bodyColor: '#e8a23a',
          borderColor: '#2a2730',
          borderWidth: 1,
          displayColors: false
        }
      }
    }
  })
}

onMounted(() => {
  renderChart()
})

watch(() => analyticsStore.gradedSubmissions, () => {
  renderChart()
}, { deep: true })

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
  }
})
</script>
