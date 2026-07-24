import { normalizeExamData } from './exam-helper'
import type { Exam } from '~/types/exam'

// Automatically discover and bundle ALL exam JSON files in data/exams/ at build time
const modules = import.meta.glob<any>('~~/data/exams/*.json', { eager: true, import: 'default' })

const RAW_EXAMS: Record<string, any> = {}

for (const pathKey in modules) {
  const fileName = pathKey.split('/').pop()?.replace('.json', '')
  if (fileName && modules[pathKey]) {
    RAW_EXAMS[fileName] = modules[pathKey]
  }
}

export function getExamByIdFromRegistry(examId: string): Exam | null {
  const raw = RAW_EXAMS[examId]
  if (!raw) return null
  return normalizeExamData(raw, examId)
}

export function getAllExamsMetadataFromRegistry(): Partial<Exam>[] {
  const getSeasonWeight = (season: string) => {
    const s = String(season).toLowerCase()
    if (s.includes('october') || s.includes('autumn') || s.includes('fall')) return 2
    return 1
  }

  const list = Object.entries(RAW_EXAMS).map(([fileId, raw]) => {
    const exam = normalizeExamData(raw, fileId)
    return {
      id: exam.id,
      title: exam.title,
      examType: exam.examType,
      year: exam.year,
      season: exam.season,
      totalQuestions: exam.totalQuestions,
      timeLimit: exam.timeLimit,
      topics: exam.topics,
      pdfUrl: exam.pdfUrl
    }
  })

  return list.sort((a, b) => {
    if (b.year !== a.year) {
      return Number(b.year) - Number(a.year)
    }
    return getSeasonWeight(b.season || '') - getSeasonWeight(a.season || '')
  })
}
