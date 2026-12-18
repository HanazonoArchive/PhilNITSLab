import test from 'node:test'
import assert from 'node:assert/strict'
import { examDataUtils } from '../app/utils/exam-data.ts'
import type { Question, UserAnswer } from '../app/types/exam.ts'

const sampleQuestions: Question[] = [
  {
    id: 1,
    number: 1,
    topic: 'Security',
    difficulty: 'Easy',
    question: 'Q1',
    options: [],
    correctAnswer: 'A',
    explanation: ''
  },
  {
    id: 2,
    number: 2,
    topic: 'Security',
    difficulty: 'Medium',
    question: 'Q2',
    options: [],
    correctAnswer: 'B',
    explanation: ''
  },
  {
    id: 3,
    number: 3,
    topic: 'Databases',
    difficulty: 'Medium',
    question: 'Q3',
    options: [],
    correctAnswer: 'C',
    explanation: ''
  },
  {
    id: 4,
    number: 4,
    topic: 'Databases',
    difficulty: 'Hard',
    question: 'Q4',
    options: [],
    correctAnswer: 'D',
    explanation: ''
  }
]

test('calculateScore computes accurate score, wrong count, and topicBreakdown', () => {
  const answers: UserAnswer[] = [
    { questionId: 1, selected: 'A', confidence: 5, timeSpent: 10 },
    { questionId: 2, selected: 'C', confidence: 2, timeSpent: 15 },
    { questionId: 3, selected: 'C', confidence: 3, timeSpent: 20 },
    { questionId: 4, selected: '', confidence: 0, timeSpent: 5 }
  ]

  const result = examDataUtils.calculateScore(answers, sampleQuestions)

  assert.equal(result.totalQuestions, 4)
  assert.equal(result.correct, 2)
  assert.equal(result.wrong, 2)
  assert.equal(result.score, 50)
  assert.deepEqual(result.topicBreakdown, {
    Security: { correct: 1, total: 2 },
    Databases: { correct: 1, total: 2 }
  })
})

test('calculateScore handles empty question arrays safely', () => {
  const result = examDataUtils.calculateScore([], [])
  assert.equal(result.totalQuestions, 0)
  assert.equal(result.correct, 0)
  assert.equal(result.wrong, 0)
  assert.equal(result.score, 0)
})
