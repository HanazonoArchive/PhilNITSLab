export interface Option {
  id: string
  text: string
}

export interface ExamImage {
  url: string
  alt?: string
  caption?: string
  scale?: number
  width?: number
  height?: number
}

export interface Question {
  id: number
  number: number
  topic: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  question: string
  images?: ExamImage[]
  diagramType?: 'flowchart' | 'logic_circuit' | 'network_topology' | 'er_diagram' | 'data_table' | 'code_snippet'
  pdfPage?: number
  pdfBoundingBox?: { x: number; y: number; width: number; height: number }
  options: Option[]
  correctAnswer: string
  explanation: string
  conceptTags?: string[]
}

export interface Exam {
  id: string
  title?: string
  examType: 'FE' | 'IP'
  year: number | string
  season: 'Spring' | 'Autumn' | 'October' | string
  pdfUrl?: string
  officialSourceUrl?: string
  officialArchiveUrl?: string
  sourceAttribution?: string
  totalQuestions: number
  timeLimit: number
  topics?: string[]
  questions: Question[]
}

export interface UserAnswer {
  questionId: number
  selected: string
  confidence: 0 | 1 | 2 | 3 | 4 | 5
  timeSpent: number // in seconds
}

export interface QuestionResult {
  questionId: number
  selected: string
  correct: string
  isCorrect: boolean
  confidence: number
}

export interface ExamResult {
  totalQuestions: number
  correct: number
  wrong: number
  score: number
  results: QuestionResult[]
  topicBreakdown: Record<string, { correct: number; total: number }>
}

export interface ExamSubmission {
  id: string
  userId: string
  examId: string
  examType: 'FE' | 'IP'
  year: number | string
  season: 'Spring' | 'Autumn' | 'October' | string
  answers: UserAnswer[]
  result: ExamResult
  completedAt: string
  timeTaken: number // in seconds
}
