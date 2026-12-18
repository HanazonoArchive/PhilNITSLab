import test from 'node:test'
import assert from 'node:assert/strict'
import { getOfficialSourceUrl, normalizeExamData } from '../server/utils/exam-helper.ts'

test('getOfficialSourceUrl returns official ITPEC links by exam type', () => {
  assert.equal(getOfficialSourceUrl('IP'), 'https://itpec.org/pastexamqa/ip.html')
  assert.equal(getOfficialSourceUrl('FE'), 'https://itpec.org/pastexamqa/fe.html')
})

test('normalizeExamData links to official ITPEC archives and does not default to local /pdfs/exams/', () => {
  const exam = normalizeExamData(
    {
      pdf_filename: '2025A_IP_Questions.pdf',
      exam_title: 'ITPEC IP Exam, October 2025',
      type: 'IP',
      year: '2025',
      month: 'October',
      questions: 100,
      time_limit: 120,
      answers: {
        '1': 'c',
        '2': 'd'
      }
    },
    'IP-2025A-October'
  )

  assert.equal(exam.id, 'IP-2025A-October')
  assert.equal(exam.examType, 'IP')
  assert.equal(exam.year, 2025)
  assert.equal(exam.season, 'October')
  assert.equal(exam.totalQuestions, 100)
  assert.equal(exam.timeLimit, 120)
  assert.equal(exam.pdfUrl, undefined)
  assert.equal(exam.officialSourceUrl, 'https://itpec.org/pastexamqa/ip.html')
  assert.equal(exam.officialArchiveUrl, 'https://itpec.org/pastexamqa/ip/2025A_IP.zip')
  assert.match(exam.sourceAttribution ?? '', /\(2025A, IP\)/)
  assert.equal(exam.questions.length, 2)
  assert.equal(exam.questions[0]?.correctAnswer, 'C')
  assert.equal(exam.questions[1]?.correctAnswer, 'D')
})

test('normalizeExamData handles FE exam defaults', () => {
  const exam = normalizeExamData(
    {
      type: 'FE',
      year: 2024,
      season: 'April',
      answers: { '1': 'A' }
    },
    'FE-2024S-April'
  )

  assert.equal(exam.examType, 'FE')
  assert.equal(exam.timeLimit, 150)
  assert.equal(exam.officialSourceUrl, 'https://itpec.org/pastexamqa/fe.html')
  assert.equal(exam.officialArchiveUrl, 'https://itpec.org/pastexamqa/fe.html')
})
