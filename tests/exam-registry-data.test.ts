import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { normalizeExamData } from '../server/utils/exam-helper.ts'

const EXAMS_DIR = path.resolve(process.cwd(), 'data', 'exams')

test('all exam datasets have valid 100-question answer keys and official ITPEC URLs', () => {
  const files = fs.readdirSync(EXAMS_DIR).filter(f => f.endsWith('.json'))
  assert.ok(files.length >= 15, `expected at least 15 exam JSON files, found ${files.length}`)

  for (const file of files) {
    const examId = file.replace(/\.json$/, '')
    const raw = JSON.parse(fs.readFileSync(path.join(EXAMS_DIR, file), 'utf-8'))
    const normalized = normalizeExamData(raw, examId)

    assert.equal(normalized.questions.length, 100, `${examId}: expected 100 normalized questions`)
    assert.ok(
      normalized.officialArchiveUrl?.startsWith('https://itpec.org/pastexamqa/'),
      `${examId}: expected official itpec.org archive link, got ${normalized.officialArchiveUrl}`
    )
    assert.equal(normalized.pdfUrl, undefined, `${examId}: should not bundle local PDF paths`)

    for (const q of normalized.questions) {
      assert.match(q.correctAnswer, /^[ABCD]$/, `${examId} Q${q.number}: invalid answer ${q.correctAnswer}`)
    }
  }
})
