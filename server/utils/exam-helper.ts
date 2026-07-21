import type { Exam, Question } from '~/types/exam'

export function normalizeExamData(raw: any, fileId: string): Exam {
  const examId = raw.id || fileId
  const rawType = String(raw.type || raw.examType || (examId.startsWith('FE') ? 'FE' : 'IP')).toUpperCase()
  const examType: 'FE' | 'IP' = rawType.includes('FE') ? 'FE' : 'IP'
  
  const year = raw.year || (examId.includes('2020') ? 2020 : 2025)
  const season = raw.month || raw.season || (examId.includes('Spring') ? 'Spring' : 'October')
  const title = raw.exam_title || raw.title || `${examType} ${year} ${season} Examination`

  const pdfFilename = raw.pdf_filename || `${fileId}.pdf`
  const pdfUrl = raw.pdfUrl || `/pdfs/exams/${pdfFilename}`

  let questions: Question[] = []

  if (Array.isArray(raw.questions) && raw.questions.length > 0) {
    questions = raw.questions.map((q: any) => ({
      ...q,
      correctAnswer: String(q.correctAnswer || 'A')
    }))
  } else if (raw.answers && typeof raw.answers === 'object') {
    questions = Object.entries(raw.answers).map(([qNumStr, correctAns]) => {
      const qNum = Number(qNumStr)
      return {
        id: qNum,
        number: qNum,
        topic: `PhilNITS ${examType} Exam`,
        difficulty: 'Medium',
        question: `<p>Question ${qNum}</p>`,
        options: [
          { id: 'A', text: 'Option A' },
          { id: 'B', text: 'Option B' },
          { id: 'C', text: 'Option C' },
          { id: 'D', text: 'Option D' }
        ],
        correctAnswer: String(correctAns).toUpperCase(),
        explanation: `Correct choice for Question ${qNum} is (${String(correctAns).toUpperCase()}). Refer to the official PDF exam document on the left.`
      }
    })
  }

  const totalQuestions = typeof raw.questions === 'number' 
    ? raw.questions 
    : (raw.totalQuestions || questions.length || 100)

  const timeLimit = Number(raw.time_limit || raw.timeLimit || (examType === 'IP' ? 120 : 150))

  return {
    id: examId,
    title,
    examType,
    year: Number(year) || 2025,
    season: season as any,
    pdfUrl,
    totalQuestions,
    timeLimit,
    topics: raw.topics || [],
    questions
  }
}
