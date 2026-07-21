<template>
  <div class="bg-[var(--surface-raised)] rounded-xl p-5 border border-[var(--border)] flex flex-col justify-between h-full">
    <h3 class="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider mb-4">Topic Mastery Area</h3>
    <div class="flex-1 min-h-[220px] relative flex items-center justify-center">
      <canvas ref="chartCanvas" class="max-w-full max-h-full"></canvas>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onUnmounted } from 'vue'
import { Chart, registerables } from 'chart.js'
import { useAnalyticsStore } from '~/stores/analytics'

Chart.register(...registerables)

const analyticsStore = useAnalyticsStore()
const chartCanvas = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

const renderChart = () => {
  if (!chartCanvas.value) return
  
  if (chartInstance) {
    chartInstance.destroy()
  }
  
  const masteryData = analyticsStore.topicMastery
  const topics = Object.keys(masteryData)
  const values = Object.values(masteryData)
  
  chartInstance = new Chart(chartCanvas.value, {
    type: 'radar',
    data: {
      labels: topics,
      datasets: [{
        label: 'Mastery Level (%)',
        data: values,
        backgroundColor: 'rgba(232, 162, 58, 0.1)',
        borderColor: '#e8a23a',
        pointBackgroundColor: '#e8a23a',
        pointBorderColor: '#121117',
        pointHoverBackgroundColor: '#ededef',
        pointHoverBorderColor: '#e8a23a',
        borderWidth: 1.5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          min: 0,
          max: 100,
          ticks: {
            stepSize: 20,
            color: '#6b6879',
            backdropColor: 'transparent',
            font: {
              size: 9
            }
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.04)'
          },
          angleLines: {
            color: 'rgba(255, 255, 255, 0.04)'
          },
          pointLabels: {
            color: '#9e9baa',
            font: {
              size: 10,
              weight: 500
            }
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

watch(() => analyticsStore.topicMastery, () => {
  renderChart()
}, { deep: true })

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
  }
})
</script>
