import { normalizeExamData } from './exam-helper'
import type { Exam } from '~/types/exam'

import ip2010a from '~~/data/exams/IP-2010A-October.json'
import ip2010s from '~~/data/exams/IP-2010S-April.json'
import ip2011a from '~~/data/exams/IP-2011A-October.json'
import ip2011s from '~~/data/exams/IP-2011S-Spring.json'
import ip2012oct from '~~/data/exams/IP-2012Oct-October.json'
import ip2012s from '~~/data/exams/IP-2012S-April.json'
import ip2013a from '~~/data/exams/IP-2013A-October.json'
import ip2013apr from '~~/data/exams/IP-2013Apr-April.json'
import ip2014s from '~~/data/exams/IP-2014S-April.json'
import ip2025a from '~~/data/exams/IP-2025A-October.json'
import ip2014oct from '~~/data/exams/IP-2014Oct-October.json'
import ip2015a from '~~/data/exams/IP-2015A-October.json'
import ip2016a from '~~/data/exams/IP-2016A-October.json'
import ip2016s from '~~/data/exams/IP-2016S-April.json'
import ip2017a from '~~/data/exams/IP-2017A-October.json'

const RAW_EXAMS: Record<string, any> = {
  'IP-2010A-October': ip2010a,
  'IP-2010S-April': ip2010s,
  'IP-2011A-October': ip2011a,
  'IP-2011S-Spring': ip2011s,
  'IP-2012Oct-October': ip2012oct,
  'IP-2012S-April': ip2012s,
  'IP-2013A-October': ip2013a,
  'IP-2013Apr-April': ip2013apr,
  'IP-2014S-April': ip2014s,
  'IP-2025A-October': ip2025a,
  'IP-2014Oct-October': ip2014oct,
  'IP-2015A-October': ip2015a,
  'IP-2016A-October': ip2016a,
  'IP-2016S-April': ip2016s,
  'IP-2017A-October': ip2017a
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
      pdfUrl: exam.pdfUrl,
      officialSourceUrl: exam.officialSourceUrl,
      officialArchiveUrl: exam.officialArchiveUrl,
      sourceAttribution: exam.sourceAttribution
    }
  })

  return list.sort((a, b) => {
    if (b.year !== a.year) {
      return Number(b.year) - Number(a.year)
    }
    return getSeasonWeight(b.season || '') - getSeasonWeight(a.season || '')
  })
}
