import { defineEventHandler, getQuery, createError } from 'h3'
import fs from 'fs'
import path from 'path'
import { normalizeExamData } from '~~/server/utils/exam-helper'

// In-memory caching for parsed exam objects
const examCache = new Map<string, { data: any; timestamp: number }>()
const CACHE_TTL_MS = 60 * 1000 // 1 minute TTL

function getExamsDir(): string {
  const candidates = [
    path.resolve(process.cwd(), 'data/exams'),
    path.resolve(process.cwd(), 'public/data/exams'),
    path.resolve(__dirname, '../../data/exams'),
    path.resolve(__dirname, '../../../data/exams'),
    '/var/task/data/exams',
    '/opt/build/repo/data/exams'
  ]
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate
    }
  }
  return path.resolve(process.cwd(), 'data/exams')
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const examId = query.id as string

  const examsDir = getExamsDir()

  // If a specific exam ID is requested
  if (examId) {
    if (!/^[a-zA-Z0-9_-]+$/.test(examId)) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid Exam ID format'
      })
    }

    const cached = examCache.get(examId)
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached.data
    }

    const filePath = path.join(examsDir, `${examId}.json`)
    
    if (!fs.existsSync(filePath)) {
      throw createError({
        statusCode: 404,
        statusMessage: `Exam ${examId} not found`
      })
    }

    try {
      const fileData = fs.readFileSync(filePath, 'utf-8')
      const raw = JSON.parse(fileData)
      const normalized = normalizeExamData(raw, examId)
      examCache.set(examId, { data: normalized, timestamp: Date.now() })
      return normalized
    } catch (err) {
      console.error(err)
      throw createError({
        statusCode: 500,
        statusMessage: 'Error parsing exam data'
      })
    }
  }

  // Return metadata for available exams
  try {
    if (!fs.existsSync(examsDir)) {
      return []
    }

    const files = fs.readdirSync(examsDir)
    const examsMetadata = files
      .filter(file => file.endsWith('.json'))
      .map(file => {
        const fileId = file.replace('.json', '')
        const filePath = path.join(examsDir, file)
        const fileData = fs.readFileSync(filePath, 'utf-8')
        const raw = JSON.parse(fileData)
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

    const getSeasonWeight = (season: string) => {
      const s = String(season).toLowerCase()
      if (s.includes('october') || s.includes('autumn') || s.includes('fall')) return 2
      return 1
    }

    const sortedExams = examsMetadata.sort((a, b) => {
      if (b.year !== a.year) {
        return Number(b.year) - Number(a.year)
      }
      return getSeasonWeight(b.season) - getSeasonWeight(a.season)
    })

    return sortedExams
  } catch (err) {
    console.error(err)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error scanning exam database'
    })
  }
})
