import { defineEventHandler, readBody, getQuery, createError } from 'h3'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { serverSupabaseClient, serverSupabaseUser } from '#supabase/server'
import { useRuntimeConfig } from '#imports'

const PLACEHOLDER_URL = 'https://placeholder-url.supabase.co'
const PLACEHOLDER_KEY = 'placeholder-anon-key'

const createSubmissionSchema = z.object({
  examId: z.string().regex(/^[a-zA-Z0-9_-]+$/, 'Invalid Exam ID format'),
  score: z.number().min(0).max(100),
  correctCount: z.number().int().min(0),
  wrongCount: z.number().int().min(0).default(0),
  totalQuestions: z.number().int().positive(),
  timeTaken: z.number().int().min(0).default(0),
  answers: z.array(z.unknown()).default([]),
  topicBreakdown: z.record(z.string(), z.unknown()).default({})
})

const updateSubmissionSchema = z.object({
  submissionId: z.string().uuid('Invalid submission ID'),
  score: z.number().min(0).max(100),
  correctCount: z.number().int().min(0),
  wrongCount: z.number().int().min(0).default(0),
  answers: z.array(z.unknown()).default([]),
  topicBreakdown: z.record(z.string(), z.unknown()).default({})
})

interface SubmissionRow {
  id: string
  user_id: string
  exam_id: string
  score: number | string
  correct_count: number
  wrong_count: number
  total_questions: number
  time_taken: number
  answers: unknown
  topic_breakdown: unknown
  completed_at: string
}

export default defineEventHandler(async (event) => {
  const method = event.node.req.method

  let userId: string | null = null
  let client: SupabaseClient | null = null

  try {
    const authHeader = event.node.req.headers.authorization
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7).trim() : null

    if (token) {
      const supaConfig = useRuntimeConfig(event).public?.supabase as { url?: string; key?: string } | undefined
      const url = supaConfig?.url
      const key = supaConfig?.key

      if (url && url !== PLACEHOLDER_URL && key && key !== PLACEHOLDER_KEY) {
        // Attach the Bearer JWT on PostgREST calls so Postgres RLS (auth.uid()) evaluates for this user
        const tokenClient = createClient(url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: { headers: { Authorization: `Bearer ${token}` } }
        })
        const { data, error } = await tokenClient.auth.getUser(token)
        if (!error && data?.user?.id) {
          client = tokenClient
          userId = data.user.id
        }
      }
    }

    if (!userId) {
      client = await serverSupabaseClient(event)
      const sessionUser = await serverSupabaseUser(event) as { id?: string; sub?: string } | null
      const resolvedId = sessionUser?.id || sessionUser?.sub
      if (resolvedId && resolvedId !== 'undefined') {
        userId = resolvedId
      }
    }
  } catch {
    // Unauthenticated or Supabase unavailable
  }

  if (!client || !userId) {
    if (method === 'GET') {
      return []
    }
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized. Please sign in.'
    })
  }

  if (method === 'GET') {
    const { data, error } = await client
      .from('submissions')
      .select('*')
      .eq('user_id', userId)
      .order('completed_at', { ascending: true })

    if (error) {
      throw createError({
        statusCode: 500,
        statusMessage: `Database fetch error: ${error.message}`
      })
    }

    return ((data || []) as SubmissionRow[]).map((row) => {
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
    const parsed = createSubmissionSchema.safeParse(await readBody(event))
    if (!parsed.success) {
      throw createError({
        statusCode: 400,
        statusMessage: parsed.error.issues[0]?.message || 'Invalid submission fields'
      })
    }

    const { examId, score, correctCount, wrongCount, totalQuestions, timeTaken, answers, topicBreakdown } = parsed.data

    const { data, error } = await client
      .from('submissions')
      .insert({
        user_id: userId,
        exam_id: examId,
        score,
        correct_count: correctCount,
        wrong_count: wrongCount,
        total_questions: totalQuestions,
        time_taken: timeTaken,
        answers,
        topic_breakdown: topicBreakdown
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
    const parsed = updateSubmissionSchema.safeParse(await readBody(event))
    if (!parsed.success) {
      throw createError({
        statusCode: 400,
        statusMessage: parsed.error.issues[0]?.message || 'Invalid update fields'
      })
    }

    const { submissionId, score, correctCount, wrongCount, answers, topicBreakdown } = parsed.data

    const { data, error } = await client
      .from('submissions')
      .update({
        score,
        correct_count: correctCount,
        wrong_count: wrongCount,
        answers,
        topic_breakdown: topicBreakdown,
        completed_at: new Date().toISOString()
      })
      .eq('id', submissionId)
      .eq('user_id', userId)
      .select()
      .maybeSingle()

    if (error) {
      throw createError({
        statusCode: 500,
        statusMessage: `Database update error: ${error.message}`
      })
    }

    if (!data) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Submission not found'
      })
    }

    return { success: true, data }
  }

  if (method === 'DELETE') {
    const query = getQuery(event)
    const id = typeof query.id === 'string' ? query.id : ''
    if (!z.string().uuid().safeParse(id).success) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid submission ID'
      })
    }

    const { error } = await client
      .from('submissions')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)

    if (error) {
      throw createError({
        statusCode: 500,
        statusMessage: `Database delete error: ${error.message}`
      })
    }

    return { success: true }
  }
})
