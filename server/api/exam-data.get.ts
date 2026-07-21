import { defineEventHandler, getQuery, createError } from 'h3'
import fs from 'fs'
import path from 'path'
import type { Exam } from '~/types/exam'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const examId = query.id as string

  const examsDir = path.resolve(process.cwd(), 'data/exams')

  // If a specific exam ID is requested
  if (examId) {
    // Validate id to prevent directory traversal
    if (!/^[a-zA-Z0-9_-]+$/.test(examId)) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid Exam ID format'
      })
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
      const exam: Exam = JSON.parse(fileData)
      return exam
    } catch (err) {
      console.error(err)
      throw createError({
        statusCode: 500,
        statusMessage: 'Error parsing exam data'
      })
    }
  }

  // Otherwise, return all available exams (metadata only to keep payload small)
  try {
    if (!fs.existsSync(examsDir)) {
      return []
    }

    const files = fs.readdirSync(examsDir)
    const examsMetadata = files
      .filter(file => file.endsWith('.json'))
      .map(file => {
        const filePath = path.join(examsDir, file)
        const fileData = fs.readFileSync(filePath, 'utf-8')
        const exam: Exam = JSON.parse(fileData)
        return {
          id: exam.id,
          examType: exam.examType,
          year: exam.year,
          season: exam.season,
          totalQuestions: exam.totalQuestions,
          timeLimit: exam.timeLimit,
          topics: exam.topics
        }
      })

    return examsMetadata
  } catch (err) {
    console.error(err)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error scanning exam database'
    })
  }
})
