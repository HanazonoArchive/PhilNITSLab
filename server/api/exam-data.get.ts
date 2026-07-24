import { defineEventHandler, getQuery, createError } from 'h3'
import { getExamByIdFromRegistry, getAllExamsMetadataFromRegistry } from '~~/server/utils/exam-registry'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const examId = query.id as string

  // If a specific exam ID is requested
  if (examId) {
    if (!/^[a-zA-Z0-9_-]+$/.test(examId)) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid Exam ID format'
      })
    }

    const exam = getExamByIdFromRegistry(examId)
    if (!exam) {
      throw createError({
        statusCode: 404,
        statusMessage: `Exam ${examId} not found`
      })
    }

    return exam
  }

  // Return metadata for all available exams instantly from memory
  return getAllExamsMetadataFromRegistry()
})
