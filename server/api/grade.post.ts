import { defineEventHandler, readMultipartFormData, createError } from 'h3'
import fs from 'fs'
import path from 'path'
import { gradeAnswerSheet } from '~~/server/utils/image-processor'
import { normalizeExamData } from '~~/server/utils/exam-helper'
import { examDataUtils } from '~/utils/exam-data'
import type { Exam, UserAnswer } from '~/types/exam'

export default defineEventHandler(async (event) => {
  const files = await readMultipartFormData(event)
  
  if (!files || files.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'No files uploaded'
    })
  }

  // Extract fields from multipart data
  let fileBuffer: Buffer | null = null
  let examId = 'IP-2025-October' // Default fallback

  for (const part of files) {
    if (part.name === 'file' && part.data) {
      fileBuffer = part.data
    } else if (part.name === 'examId' && part.data) {
      examId = part.data.toString('utf-8')
    }
  }

  if (!fileBuffer) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing image file field "file"'
    })
  }

  // File size validation (Max 10MB)
  if (fileBuffer.length > 10 * 1024 * 1024) {
    throw createError({
      statusCode: 413,
      statusMessage: 'Uploaded image file exceeds maximum allowed limit of 10MB'
    })
  }

  // Sanitize examId to prevent path traversal
  if (!/^[a-zA-Z0-9_-]+$/.test(examId)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid Exam ID format'
    })
  }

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

  // 1. Resolve exam and questions with normalization
  const examsDir = getExamsDir()
  const filePath = path.join(examsDir, `${examId}.json`)
  
  if (!fs.existsSync(filePath)) {
    throw createError({
      statusCode: 404,
      statusMessage: `Target exam ${examId} not found for grading`
    })
  }

  let exam: Exam
  try {
    const fileData = fs.readFileSync(filePath, 'utf-8')
    const raw = JSON.parse(fileData)
    exam = normalizeExamData(raw, examId)
  } catch (err) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to read exam answer key'
    })
  }

  // 2. Call image-processor OMR grading
  const { answers: extractedOptions, confidences: extractedConfidences, confidence } = await gradeAnswerSheet(fileBuffer, exam.questions.length)

  // 3. Format user answers
  const userAnswers: UserAnswer[] = exam.questions.map((q, idx) => ({
    questionId: q.id,
    selected: extractedOptions[idx] || '',
    confidence: (extractedConfidences[idx] ?? 3) as 1 | 2 | 3 | 4 | 5,
    timeSpent: 0
  }))

  // 4. Calculate grades
  const result = examDataUtils.calculateScore(userAnswers, exam.questions)

  // Return the completed result back to the client along with metadata
  return {
    examId,
    result,
    confidence,
    answers: userAnswers
  }
})
