import { defineEventHandler, readBody, getQuery, createError } from 'h3'
import { serverSupabaseClient, serverSupabaseUser } from '#supabase/server'

export default defineEventHandler(async (event) => {
  const method = event.node.req.method
  
  // Try to retrieve user and client. Catch errors if Supabase credentials are not set up.
  let user: any = null
  let client: any = null
  
  try {
    client = await serverSupabaseClient(event)
    
    // Parse Bearer token
    const authHeader = event.node.req.headers.authorization
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    if (token && client) {
      const { data, error } = await client.auth.getUser(token)
      if (!error && data) {
        user = data.user
      }
    }
    
    // Fallback to standard serverSupabaseUser if no explicit user resolved yet
    if (!user) {
      user = await serverSupabaseUser(event)
    }
  } catch (err: any) {
    // Quiet catch fallback to mock mode
  }

  // If user is not authenticated, return empty list for GET instead of throwing 401 console error
  if (!user || !user.id || user.id === 'undefined') {
    if (method === 'GET') {
      return []
    }
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized. Please sign in.'
    })
  }

  // If operating in mock offline mode, handle basic in-memory stubbing
  if (!client || !user || !user.id || user.id === 'undefined') {
    if (method === 'GET') {
      return [] // Let frontend load its mock history
    }
    if (method === 'POST') {
      return { success: true, message: 'Mock submission saved successfully' }
    }
    return
  }

  if (method === 'GET') {
    const { data, error } = await client
      .from('submissions')
      .select('*')
      .eq('user_id', user.id)
      .order('completed_at', { ascending: true })
      
    if (error) {
      throw createError({
        statusCode: 500,
        statusMessage: `Database fetch error: ${error.message}`
      })
    }
    
    // Map db snake_case back to camelCase types
    return (data || []).map((row: any) => {
      const parts = (row.exam_id || '').split('-')
      const examType = parts[0] || 'FE'
      const year = Number(parts[1]) || 2020
      const season = parts[2] || 'Spring'
      
      return {
        id: row.id,
        userId: row.user_id,
        examId: row.exam_id,
        examType,
        year,
        season,
        score: Number(row.score),
        result: {
          totalQuestions: row.total_questions,
          correct: row.correct_count,
          wrong: row.wrong_count,
          score: Number(row.score),
          results: row.answers || [],
          topicBreakdown: row.topic_breakdown || {}
        },
        completedAt: row.completed_at,
        timeTaken: row.time_taken
      }
    })
  }

  if (method === 'POST') {
    const body = await readBody(event)
    
    // Validate request body fields
    const { examId, score, correctCount, wrongCount, totalQuestions, timeTaken, answers, topicBreakdown } = body
    if (!examId || score === undefined || correctCount === undefined) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing submission fields'
      })
    }

    const { data, error } = await client
      .from('submissions')
      .insert({
        user_id: user.id,
        exam_id: examId,
        score,
        correct_count: correctCount,
        wrong_count: wrongCount,
        total_questions: totalQuestions,
        time_taken: timeTaken,
        answers: answers || [],
        topic_breakdown: topicBreakdown || {}
      })
      .select()
      .single()

    if (error) {
      throw createError({
        statusCode: 500,
        statusMessage: `Database insert error: ${error.message}`
      })
    }

    return { success: true, data }
  }

  if (method === 'PUT') {
    const body = await readBody(event)
    const { submissionId, score, correctCount, wrongCount, answers, topicBreakdown } = body
    if (!submissionId || score === undefined || correctCount === undefined) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing update fields'
      })
    }

    const { data, error } = await client
      .from('submissions')
      .update({
        score,
        correct_count: correctCount,
        wrong_count: wrongCount,
        answers: answers || [],
        topic_breakdown: topicBreakdown || {},
        completed_at: new Date().toISOString()
      })
      .eq('id', submissionId)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      throw createError({
        statusCode: 500,
        statusMessage: `Database update error: ${error.message}`
      })
    }

    return { success: true, data }
  }

  if (method === 'DELETE') {
    const query = getQuery(event)
    const id = query.id as string
    if (!id) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing submission ID'
      })
    }

    const { error } = await client
      .from('submissions')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      throw createError({
        statusCode: 500,
        statusMessage: `Database delete error: ${error.message}`
      })
    }

    return { success: true }
  }
})
