import { defineStore } from 'pinia'
import type { ExamResult, Exam, ExamSubmission, UserAnswer } from '~/types/exam'

interface TopicMasteryInfo {
  correct: number
  total: number
}

interface AnalyticsState {
  submissions: ExamSubmission[]
  loading: boolean
}

export const useAnalyticsStore = defineStore('analytics', {
  state: (): AnalyticsState => ({
    submissions: [],
    loading: false
  }),
  
  getters: {
    gradedSubmissions(state): ExamSubmission[] {
      return state.submissions.filter(s => (s.result.topicBreakdown as any)?.__status !== 'pending_grading')
    },
    
    pendingSubmissions(state): ExamSubmission[] {
      return state.submissions.filter(s => (s.result.topicBreakdown as any)?.__status === 'pending_grading')
    },

    overallAccuracy(): number {
      const list = this.gradedSubmissions
      if (list.length === 0) return 0
      const total = list.reduce((sum, s) => sum + s.result.totalQuestions, 0)
      const correct = list.reduce((sum, s) => sum + s.result.correct, 0)
      return total > 0 ? (correct / total) * 100 : 0
    },
    
    passProbability(): number {
      const list = this.gradedSubmissions
      if (list.length === 0) return 0
      
      // Pass mark for PhilNITS is typically 60% or 65% depending on exam.
      // We'll calculate a passing probability:
      // - Latest exam scores (higher weight)
      // - Topic coverage (more topics mastered above 60%)
      // - Score trend (slope)
      const scores = list.map(s => s.result.score)
      const latestScore = scores[scores.length - 1] ?? 0
      
      const topicMastery = Object.entries(this.topicMastery)
      const masteredTopicsCount = topicMastery.filter(([_, score]) => score >= 60).length
      const topicRatio = topicMastery.length > 0 ? masteredTopicsCount / topicMastery.length : 0
      
      // Calculate trend slope
      let trendModifier = 0
      if (scores.length >= 2) {
        const lastFew = scores.slice(-5)
        const slope = calculateTrendSlope(lastFew)
        trendModifier = slope * 10 // Increase probability for positive trend
      }

      // Base weight: 70% latest score, 20% topic ratio, 10% trend modifier
      let prob = (latestScore * 0.9) + (topicRatio * 15) + trendModifier
      
      // Scale probability around the passing threshold of 60%
      // e.g. a score of 60% gives ~70% passing probability. 75% score gives ~95%
      let finalProb = 50 + (prob - 55) * 2.5
      
      return Math.min(100, Math.max(5, Math.round(finalProb)))
    },
    
    topicMastery(): Record<string, number> {
      const mastery: Record<string, number> = {}
      const topicTotals: Record<string, TopicMasteryInfo> = {}
      const list = this.gradedSubmissions
      
      list.forEach((sub) => {
        if (!sub.result.topicBreakdown) return
        Object.entries(sub.result.topicBreakdown).forEach(([topic, data]: [string, any]) => {
          if (!topicTotals[topic]) {
            topicTotals[topic] = { correct: 0, total: 0 }
          }
          topicTotals[topic].correct += data.correct
          topicTotals[topic].total += data.total
        })
      })
      
      Object.entries(topicTotals).forEach(([topic, data]) => {
        mastery[topic] = data.total > 0 ? Number(((data.correct / data.total) * 100).toFixed(1)) : 0
      })
      
      // If empty, return default topics for display
      if (Object.keys(mastery).length === 0) {
        return {
          'Algorithms': 0,
          'Database': 0,
          'Networks': 0,
          'Security': 0,
          'Operating Systems': 0,
          'Software Engineering': 0,
          'Hardware': 0,
          'Math': 0
        }
      }
      
      return mastery
    },
    
    weakTopics(): Array<{ topic: string; score: number }> {
      if (this.gradedSubmissions.length === 0) return []
      const mastery = this.topicMastery
      return Object.entries(mastery)
        .sort((a, b) => a[1] - b[1])
        .slice(0, 3)
        .map(([topic, score]) => ({ topic, score }))
    },
    
    confidenceCalibration(): Array<{ confidence: number; accuracy: number; count: number }> {
      // Confidence scale matches OMR: 2 (Guess), 3 (Heard of it), 5 (Know it).
      // For each level, we calculate: average accuracy of questions answered at that level
      const confidenceLevels = [2, 3, 5]
      const list = this.gradedSubmissions
      const calibration = confidenceLevels.map(level => {
        let total = 0
        let correct = 0
        
        list.forEach(sub => {
          if (!sub.result.results) return
          sub.result.results.forEach(res => {
            if (res.confidence === level) {
              total++
              if (res.isCorrect) correct++
            }
          })
        })
        
        return {
          confidence: level,
          accuracy: total > 0 ? Number(((correct / total) * 100).toFixed(1)) : 0,
          count: total
        }
      })
      
      // If we don't have enough logged confidence values, seed with perfect baseline for UI rendering
      const hasLogs = calibration.some(c => c.count > 0)
      if (!hasLogs) {
        return [
          { confidence: 2, accuracy: 40, count: 0 },
          { confidence: 3, accuracy: 65, count: 0 },
          { confidence: 5, accuracy: 95, count: 0 }
        ]
      }
      
      return calibration
    }
  },
  
  actions: {
    async fetchSubmissions() {
      this.loading = true
      const authStore = useAuthStore()
      
      if (!authStore.isAuthenticated || authStore.isMock) {
        this.loadMockHistory()
        this.loading = false
        return
      }

      try {
        const supabase = useSupabaseClient()
        const { data: { session } } = await supabase.auth.getSession()
        const headers: Record<string, string> = {}
        if (session?.access_token) {
          headers.Authorization = `Bearer ${session.access_token}`
        }

        const data = await $fetch<any[]>('/api/submissions', { headers })
        if (data && data.length > 0) {
          this.submissions = data
        } else {
          // If the authenticated database is empty, seed with mock history for a beautiful landing experience
          this.loadMockHistory()
        }
      } catch (err) {
        console.error('Failed to fetch submissions:', err)
        this.loadMockHistory()
      } finally {
        this.loading = false
      }
    },
    
    addSubmission(result: ExamResult, exam: Exam, answers: UserAnswer[] = []) {
      const authStore = useAuthStore()
      
      const newSubmission: ExamSubmission = {
        id: Math.random().toString(36).substring(7),
        userId: authStore.user?.id || 'guest',
        examId: exam.id,
        examType: exam.examType,
        year: exam.year,
        season: exam.season,
        answers,
        result,
        completedAt: new Date().toISOString(),
        timeTaken: 300 // default 5m
      }
      
      this.submissions.push(newSubmission)
    },

    recordSubmission(exam: Exam, answers: UserAnswer[], result: ExamResult, timeTaken: number = 0) {
      const authStore = useAuthStore()
      
      const newSubmission: ExamSubmission = {
        id: Math.random().toString(36).substring(7),
        userId: authStore.user?.id || 'guest',
        examId: exam.id,
        examType: exam.examType,
        year: exam.year,
        season: exam.season,
        answers,
        result,
        completedAt: new Date().toISOString(),
        timeTaken: timeTaken || 300
      }
      
      // Remove any pending paper attempt for this exam once graded
      this.submissions = this.submissions.filter(s => !(s.examId === exam.id && (s.result.topicBreakdown as any)?.__status === 'pending_grading'))
      this.submissions.push(newSubmission)
    },
    
    loadMockHistory() {
      this.submissions = []
    }
  }
})

function calculateTrendSlope(scores: number[]): number {
  const n = scores.length
  if (n < 2) return 0
  
  let sumX = 0
  let sumY = 0
  let sumXY = 0
  let sumXX = 0
  
  for (let i = 0; i < n; i++) {
    const val = scores[i] ?? 0
    sumX += i
    sumY += val
    sumXY += i * val
    sumXX += i * i
  }
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX)
  return slope
}
