import type { Exam, Question } from '~/types/exam'

const ITPEC_OFFICIAL_ARCHIVE_URLS: Record<string, string> = {
  'IP-2025A-October': 'https://itpec.org/pastexamqa/ip/2025A_IP.zip',
  'IP-2017A-October': 'https://itpec.org/pastexamqa/ip/2017A_IP.zip',
  'IP-2016A-October': 'https://itpec.org/pastexamqa/ip/2016A_IP.zip',
  'IP-2016S-April': 'https://itpec.org/pastexamqa/ip/2016S_IP.zip',
  'IP-2015A-October': 'https://itpec.org/pastexamqa/ip/2015A_IP.zip',
  'IP-2014Oct-October': 'https://itpec.org/pastexamqa/ip/2014A_IP.zip',
  'IP-2014S-April': 'https://itpec.org/pastexamqa/ip/2014S_IP.zip',
  'IP-2013A-October': 'https://itpec.org/pastexamqa/ip/2013A_IP.zip',
  'IP-2013Apr-April': 'https://itpec.org/pastexamqa/ip/2013IpApr.zip',
  'IP-2012Oct-October': 'https://itpec.org/pastexamqa/ip/IPOctober2012.zip',
  'IP-2012S-April': 'https://itpec.org/pastexamqa/ip/IPApril2012.zip',
  'IP-2011A-October': 'https://itpec.org/pastexamqa/ip/IPOctober2011.zip',
  'IP-2011S-Spring': 'https://itpec.org/pastexamqa/ip/IpApr2011.zip',
  'IP-2010A-October': 'https://itpec.org/pastexamqa/ip/IpOct2010.zip',
  'IP-2010S-April': 'https://itpec.org/pastexamqa/ip/IpApr2010.zip'
}

export function getOfficialSourceUrl(examType: 'FE' | 'IP'): string {
  return examType === 'FE'
    ? 'https://itpec.org/pastexamqa/fe.html'
    : 'https://itpec.org/pastexamqa/ip.html'
}

export function normalizeExamData(raw: any, fileId: string): Exam {
  const examId = raw.id || fileId
  const rawType = String(raw.type || raw.examType || (examId.startsWith('FE') ? 'FE' : 'IP')).toUpperCase()
  const examType: 'FE' | 'IP' = rawType.includes('FE') ? 'FE' : 'IP'

  const year = raw.year || (examId.includes('2020') ? 2020 : 2025)
  const season = raw.month || raw.season || (examId.includes('Spring') ? 'Spring' : 'October')
  const title = raw.exam_title || raw.title || `${examType} ${year} ${season} Examination`

  // Do not auto-serve redistributed PDFs from /pdfs/exams; link to the official ITPEC source instead
  const pdfUrl = typeof raw.pdfUrl === 'string' && raw.pdfUrl.trim() ? raw.pdfUrl.trim() : undefined
  const officialSourceUrl = raw.officialSourceUrl || getOfficialSourceUrl(examType)
  const officialArchiveUrl = raw.officialArchiveUrl || ITPEC_OFFICIAL_ARCHIVE_URLS[examId] || officialSourceUrl
  const seasonCode = String(season).toLowerCase().includes('oct') || String(season).toLowerCase().includes('aut') ? 'A' : 'S'
  const sourceAttribution = `(${year}${seasonCode}, ${examType}) — Copyright © Information Technology Professionals Examination Council (ITPEC)`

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
        explanation: `Correct choice for Question ${qNum} is (${String(correctAns).toUpperCase()}). Refer to the official ITPEC exam booklet (${year}${seasonCode}, ${examType}, Q${qNum}).`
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
    officialSourceUrl,
    officialArchiveUrl,
    sourceAttribution,
    totalQuestions,
    timeLimit,
    topics: raw.topics || [],
    questions
  }
}
