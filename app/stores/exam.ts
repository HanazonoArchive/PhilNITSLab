import { defineStore } from 'pinia'
import type { Exam, Question, UserAnswer, ExamResult } from '~/types/exam'
import { examDataUtils } from '~/utils/exam-data'

interface ExamState {
  activeExam: Exam | null
  answers: UserAnswer[]
  currentQuestionIndex: number
  timeLeft: number
  targetEndTime: number | null
  timerIntervalId: any | null
  visibilityListenerAdded: boolean
  visibilityHandler: (() => void) | null
  submitted: boolean
  isSubmitting: boolean
  result: ExamResult | null
  startTime: number | null
}

export const useExamStore = defineStore('exam', {
  state: (): ExamState => ({
    activeExam: null,
    answers: [],
    currentQuestionIndex: 0,
    timeLeft: 0,
    targetEndTime: null,
    timerIntervalId: null,
    visibilityListenerAdded: false,
    visibilityHandler: null,
    submitted: false,
    isSubmitting: false,
    result: null,
    startTime: null
  }),
  
  getters: {
    currentQuestion: (state): Question | null => {
      if (!state.activeExam) return null
      return state.activeExam.questions[state.currentQuestionIndex] ?? null
    },
    isLastQuestion: (state) => {
      if (!state.activeExam) return true
      return state.currentQuestionIndex === state.activeExam.questions.length - 1
    },
    unansweredCount: (state) => {
      return state.answers.filter(a => !a.selected).length
    }
  },
  
  actions: {
    startExam(exam: Exam) {
      this.activeExam = exam
      this.currentQuestionIndex = 0
      this.submitted = false
      this.result = null
      this.startTime = Date.now()
      this.timeLeft = exam.timeLimit * 60 // minutes to seconds
      this.targetEndTime = Date.now() + this.timeLeft * 1000
      
      // Initialize empty answers array (no confidence pre-selected)
      this.answers = exam.questions.map(q => ({
        questionId: q.id,
        selected: '',
        confidence: 0, // unselected by default
        timeSpent: 0
      }))
      
      this.startTimer()
    },
    
    selectOption(optionId: string) {
      if (this.submitted || !this.activeExam) return
      const ans = this.answers[this.currentQuestionIndex]
      if (ans) ans.selected = optionId
    },
    
    setConfidence(level: number) {
      if (this.submitted || !this.activeExam) return
      const ans = this.answers[this.currentQuestionIndex]
      if (ans) ans.confidence = level as any
    },
    
    startTimer() {
      this.stopTimer()
      if (!this.targetEndTime) {
        this.targetEndTime = Date.now() + this.timeLeft * 1000
      }

      // Attach Page Visibility API listener on client side to catch tab switching
      if (typeof window !== 'undefined' && !this.visibilityListenerAdded) {
        this.visibilityHandler = () => {
          if (!document.hidden && this.activeExam && !this.submitted && !this.isSubmitting && this.targetEndTime) {
            const remaining = Math.max(0, Math.ceil((this.targetEndTime - Date.now()) / 1000))
            this.timeLeft = remaining
            if (remaining <= 0) {
              this.submitExam()
            }
          }
        }
        document.addEventListener('visibilitychange', this.visibilityHandler)
        this.visibilityListenerAdded = true
      }

      this.timerIntervalId = setInterval(() => {
        if (!this.targetEndTime) return
        
        const remaining = Math.max(0, Math.ceil((this.targetEndTime - Date.now()) / 1000))
        this.timeLeft = remaining
        
        // Log time spent on current question
        const ans = this.answers[this.currentQuestionIndex]
        if (ans) {
          ans.timeSpent++
        }

        if (remaining <= 0 && !this.submitted && !this.isSubmitting) {
          this.submitExam()
        }
      }, 1000)
    },
    
    stopTimer() {
      if (this.timerIntervalId) {
        clearInterval(this.timerIntervalId)
        this.timerIntervalId = null
      }
      if (typeof window !== 'undefined' && this.visibilityHandler) {
        document.removeEventListener('visibilitychange', this.visibilityHandler)
        this.visibilityHandler = null
        this.visibilityListenerAdded = false
      }
    },
    
    async submitExam() {
      if (this.isSubmitting || this.submitted || !this.activeExam) return
      this.isSubmitting = true
      this.stopTimer()
      
      this.submitted = true
      
      // Calculate scores
      this.result = examDataUtils.calculateScore(this.answers, this.activeExam.questions)
      
      // Add to analytics store
      const analyticsStore = useAnalyticsStore()
      analyticsStore.addSubmission(this.result, this.activeExam)
      
      // Save submission to database (Supabase) if authenticated
      const authStore = useAuthStore()
      if (authStore.isAuthenticated && !authStore.isMock) {
        const timeTaken = Math.round((Date.now() - (this.startTime || 0)) / 1000)
        
        try {
          const supabase = useSupabaseClient()
          const { data: { session } } = await supabase.auth.getSession()
          const headers: Record<string, string> = {}
          if (session?.access_token) {
            headers.Authorization = `Bearer ${session.access_token}`
          }

          const body = {
            examId: this.activeExam.id,
            score: this.result.score,
            correctCount: this.result.correct,
            wrongCount: this.result.wrong,
            totalQuestions: this.result.totalQuestions,
            timeTaken,
            answers: this.answers,
            topicBreakdown: this.result.topicBreakdown
          }
          
          await $fetch('/api/submissions', {
            method: 'POST',
            headers,
            body
          })
        } catch (err) {
          console.error('Failed to save exam submission:', err)
        } finally {
          this.isSubmitting = false
        }
      } else {
        this.isSubmitting = false
      }
    },
    
    async submitPaperExam() {
      this.stopTimer()
      if (!this.activeExam) return
      
      this.submitted = true
      
      this.result = {
        totalQuestions: this.activeExam.totalQuestions,
        correct: 0,
        wrong: 0,
        score: 0,
        results: [],
        topicBreakdown: {
          '__status': 'pending_grading' as any
        }
      }
      
      const analyticsStore = useAnalyticsStore()
      analyticsStore.addSubmission(this.result, this.activeExam)
      
      const authStore = useAuthStore()
      if (authStore.isAuthenticated && !authStore.isMock) {
        const timeTaken = Math.round((Date.now() - (this.startTime || 0)) / 1000)
        
        try {
          const supabase = useSupabaseClient()
          const { data: { session } } = await supabase.auth.getSession()
          const headers: Record<string, string> = {}
          if (session?.access_token) {
            headers.Authorization = `Bearer ${session.access_token}`
          }

          const body = {
            examId: this.activeExam.id,
            score: 0,
            correctCount: 0,
            wrongCount: 0,
            totalQuestions: this.activeExam.totalQuestions,
            timeTaken,
            answers: [],
            topicBreakdown: {
              '__status': 'pending_grading'
            }
          }
          
          await $fetch('/api/submissions', {
            method: 'POST',
            headers,
            body
          })
        } catch (err) {
          console.error('Failed to save paper exam submission:', err)
        }
      }
    },
    
    nextQuestion() {
      if (this.activeExam && this.currentQuestionIndex < this.activeExam.questions.length - 1) {
        this.currentQuestionIndex++
      }
    },
    
    previousQuestion() {
      if (this.currentQuestionIndex > 0) {
        this.currentQuestionIndex--
      }
    },
    
    goToQuestion(index: number) {
      if (this.activeExam && index >= 0 && index < this.activeExam.questions.length) {
        this.currentQuestionIndex = index
      }
    },
    
    reset() {
      this.stopTimer()
      this.activeExam = null
      this.answers = []
      this.currentQuestionIndex = 0
      this.timeLeft = 0
      this.submitted = false
      this.isSubmitting = false
      this.result = null
    }
  }
})
