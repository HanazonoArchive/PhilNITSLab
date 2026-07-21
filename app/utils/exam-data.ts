import type { Exam, Question, ExamResult, UserAnswer, QuestionResult } from '~/types/exam'

export const examDataUtils = {
  // Load all available exams
  async getAvailableExams(): Promise<Partial<Exam>[]> {
    try {
      return await $fetch<Partial<Exam>[]>('/api/exam-data')
    } catch (err) {
      console.error('Failed to load available exams:', err)
      return []
    }
  },
  
  // Load specific exam
  async getExamById(id: string): Promise<Exam | null> {
    try {
      return await $fetch<Exam>(`/api/exam-data`, {
        query: { id }
      })
    } catch (err) {
      console.error(`Failed to load exam ${id}:`, err)
      return null
    }
  },
  
  // Calculate results
  calculateScore(answers: UserAnswer[], questions: Question[]): ExamResult {
    let correct = 0
    const results: QuestionResult[] = answers.map((answer) => {
      // Find matching question
      const question = questions.find(q => String(q.id) === String(answer.questionId))
      if (!question) {
        return {
          questionId: answer.questionId,
          selected: answer.selected,
          correct: '',
          isCorrect: false,
          confidence: answer.confidence
        }
      }
      
      const isCorrect = answer.selected === question.correctAnswer
      if (isCorrect) correct++
      
      return {
        questionId: question.id,
        selected: answer.selected,
        correct: question.correctAnswer,
        isCorrect,
        confidence: answer.confidence || 0
      }
    })
    
    const total = questions.length || 1
    return {
      totalQuestions: questions.length,
      correct,
      wrong: questions.length - correct,
      score: Number(((correct / total) * 100).toFixed(2)),
      results,
      topicBreakdown: this.calculateTopicBreakdown(results, questions)
    }
  },
  
  calculateTopicBreakdown(results: QuestionResult[], questions: Question[]) {
    const breakdown: Record<string, { correct: number; total: number }> = {}
    
    questions.forEach((q) => {
      if (!breakdown[q.topic]) {
        breakdown[q.topic] = { correct: 0, total: 0 }
      }
      const entry = breakdown[q.topic]
      if (entry) {
        entry.total++
        
        const res = results.find(r => String(r.questionId) === String(q.id))
        if (res && res.isCorrect) {
          entry.correct++
        }
      }
    })
    
    return breakdown
  },
  
  // Get confidence levels info
  getConfidenceLevels() {
    return [
      { label: 'Guess', value: 2, color: 'orange' },
      { label: 'Heard of it', value: 3, color: 'violet' },
      { label: 'Know it', value: 5, color: 'green' }
    ]
  }
}
