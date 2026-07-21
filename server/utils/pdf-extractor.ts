import fs from 'fs'
import path from 'path'
import type { Question, ExamImage, Exam } from '~/types/exam'

export interface PDFExtractionConfig {
  examId: string
  pdfBuffer: Buffer
  totalQuestions?: number
}

/**
 * PDF Exam Extraction Utility
 * Extracts diagram figures, images, and maps visual scale assets to question items
 * for PhilNITS IP & FE examination papers while preserving structured analytics metadata.
 */
export class PdfExamExtractor {
  private examId: string
  private outputDir: string

  constructor(examId: string) {
    this.examId = examId
    this.outputDir = path.resolve(process.cwd(), `public/images/exams/${examId}`)
    
    // Ensure asset directory exists
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true })
    }
  }

  /**
   * Registers or associates an extracted diagram image asset with a question
   */
  public registerQuestionImage(
    questionNumber: number,
    imageFilename: string,
    caption?: string,
    diagramType: Question['diagramType'] = 'flowchart'
  ): ExamImage {
    const assetPath = `/images/exams/${this.examId}/${imageFilename}`
    
    return {
      url: assetPath,
      alt: `PhilNITS ${this.examId} Q${questionNumber} ${diagramType} diagram`,
      caption: caption || `Q${questionNumber} Figure Diagram (${diagramType})`,
      scale: 1.0
    }
  }

  /**
   * Maps extracted visual diagram images into an existing Exam JSON structure
   */
  public enrichExamWithDiagrams(
    exam: Exam,
    diagramMappings: Array<{
      questionNumber: number
      imageFilename: string
      caption?: string
      diagramType?: Question['diagramType']
    }>
  ): Exam {
    const updatedQuestions = exam.questions.map((q) => {
      const mappings = diagramMappings.filter((m) => m.questionNumber === q.number)
      if (mappings.length === 0) return q

      const newImages: ExamImage[] = mappings.map((m) =>
        this.registerQuestionImage(m.questionNumber, m.imageFilename, m.caption, m.diagramType)
      )

      return {
        ...q,
        diagramType: mappings[0]?.diagramType || q.diagramType,
        images: [...(q.images || []), ...newImages]
      }
    })

    return {
      ...exam,
      questions: updatedQuestions
    }
  }
}

export function createPdfExtractor(examId: string): PdfExamExtractor {
  return new PdfExamExtractor(examId)
}
