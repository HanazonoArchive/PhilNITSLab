interface BubbleMeasurement {
  option: string
  meanLuminance: number // lower means darker (filled)
}

interface Point2D {
  x: number
  y: number
}

const DEST_WIDTH = 800
const DEST_HEIGHT = 1000
const DARK_THRESHOLD = 115
const MAX_BLOB_PIXELS = 5000
const OPTIONS = ['A', 'B', 'C', 'D'] as const

// Normalized registration mark centers on the 800x1000 destination canvas
const DEST_CORNERS: [Point2D, Point2D, Point2D, Point2D] = [
  { x: 36, y: 36 },
  { x: 764, y: 36 },
  { x: 764, y: 964 },
  { x: 36, y: 964 }
]

// Calibrated to app/pages/print-omr.vue (210mm x 297mm, 5 columns x 20 rows)
const GRID_COL_START_X = 93.5
const GRID_COL_STEP_X = 141.15
const GRID_OPTION_STEP_X = 24.18
const GRID_ROW_START_Y = 405.5
const GRID_ROW_STEP_Y = 23.01
const BUBBLE_SAMPLE_RADIUS = 4
const MIN_CONTRAST_RATIO = 0.22
const MIN_LUMA_DELTA = 22

// Gaussian Elimination Solver for 8x8 linear system
function solveLinearSystem(A: number[][], B: number[]): number[] {
  const n = 8
  for (let i = 0; i < n; i++) {
    let maxEl = Math.abs(A[i]![i] || 0)
    let maxRow = i
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(A[k]![i] || 0) > maxEl) {
        maxEl = Math.abs(A[k]![i] || 0)
        maxRow = k
      }
    }

    if (maxEl < 1e-12) {
      throw new Error('Degenerate corner geometry for homography transform')
    }

    // Swap rows
    for (let k = i; k < n; k++) {
      const tmp = A[maxRow]![k]!
      A[maxRow]![k] = A[i]![k]!
      A[i]![k] = tmp
    }
    const tmpB = B[maxRow]!
    B[maxRow] = B[i]!
    B[i] = tmpB

    // Eliminate columns below
    for (let k = i + 1; k < n; k++) {
      const c = -A[k]![i]! / A[i]![i]!
      for (let j = i; j < n; j++) {
        A[k]![j] = i === j ? 0 : A[k]![j]! + c * A[i]![j]!
      }
      B[k]! += c * B[i]!
    }
  }

  // Back substitution
  const x = new Array<number>(n).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    x[i] = B[i]! / A[i]![i]!
    for (let k = i - 1; k >= 0; k--) {
      B[k]! -= A[k]![i]! * x[i]!
    }
  }
  return x
}

function findCornerAnchor(
  grayData: Uint8Array,
  srcWidth: number,
  srcHeight: number,
  startX: number,
  endX: number,
  startY: number,
  endY: number,
  targetX: number,
  targetY: number
): { cx: number; cy: number; dist: number } | null {
  const visited = new Uint8Array(srcWidth * srcHeight)
  const candidates: Array<{ cx: number; cy: number; dist: number }> = []

  // Scan step of 4 to keep execution fast while hitting >= 8px marks
  for (let y = startY; y < endY; y += 4) {
    for (let x = startX; x < endX; x += 4) {
      const idx = y * srcWidth + x
      if (grayData[idx]! < DARK_THRESHOLD && !visited[idx]) {
        let sumX = 0
        let sumY = 0
        let count = 0
        let minX = x
        let maxX = x
        let minY = y
        let maxY = y
        let truncated = false

        const queue = [idx]
        visited[idx] = 1

        let head = 0
        while (head < queue.length) {
          if (queue.length >= MAX_BLOB_PIXELS) {
            truncated = true
            break
          }

          const currIdx = queue[head++]!
          const cy = Math.floor(currIdx / srcWidth)
          const cx = currIdx % srcWidth

          sumX += cx
          sumY += cy
          count++

          if (cx < minX) minX = cx
          if (cx > maxX) maxX = cx
          if (cy < minY) minY = cy
          if (cy > maxY) maxY = cy

          const neighbors = [
            currIdx - 1,
            currIdx + 1,
            currIdx - srcWidth,
            currIdx + srcWidth
          ]

          for (const n of neighbors) {
            const ny = Math.floor(n / srcWidth)
            const nx = n % srcWidth
            if (nx >= startX && nx < endX && ny >= startY && ny < endY) {
              if (!visited[n] && grayData[n]! < DARK_THRESHOLD) {
                visited[n] = 1
                queue.push(n)
              }
            }
          }
        }

        // Skip large dark background regions (e.g. dark table margins) that hit the BFS limit
        if (truncated) continue

        const w = maxX - minX + 1
        const h = maxY - minY + 1
        const aspect = w / h
        const density = count / (w * h)

        // Registration marks are compact solid squares (8..180px, ~1:1 aspect ratio, high fill density)
        if (w >= 8 && w <= 180 && h >= 8 && h <= 180 && aspect >= 0.5 && aspect <= 2.0 && density > 0.55) {
          const cx = sumX / count
          const cy = sumY / count
          const dist = Math.hypot(cx - targetX, cy - targetY)
          candidates.push({ cx, cy, dist })
        }
      }
    }
  }

  if (candidates.length === 0) return null
  candidates.sort((a, b) => a.dist - b.dist)
  return candidates[0] ?? null
}

function warpToCanonicalCanvas(
  grayData: Uint8Array,
  srcWidth: number,
  srcHeight: number,
  srcCorners: [Point2D, Point2D, Point2D, Point2D]
): Uint8Array {
  const A: number[][] = []
  const B: number[] = []

  for (let i = 0; i < 4; i++) {
    const srcPt = srcCorners[i]!
    const dstPt = DEST_CORNERS[i]!
    A.push([dstPt.x, dstPt.y, 1, 0, 0, 0, -dstPt.x * srcPt.x, -dstPt.y * srcPt.x])
    B.push(srcPt.x)
    A.push([0, 0, 0, dstPt.x, dstPt.y, 1, -dstPt.x * srcPt.y, -dstPt.y * srcPt.y])
    B.push(srcPt.y)
  }

  const [h0, h1, h2, h3, h4, h5, h6, h7] = solveLinearSystem(A, B)
  const destData = new Uint8Array(DEST_WIDTH * DEST_HEIGHT)

  for (let v = 0; v < DEST_HEIGHT; v++) {
    for (let u = 0; u < DEST_WIDTH; u++) {
      const den = h6! * u + h7! * v + 1.0
      const sx = (h0! * u + h1! * v + h2!) / den
      const sy = (h3! * u + h4! * v + h5!) / den

      const px = Math.round(sx)
      const py = Math.round(sy)

      let val = 255
      if (px >= 0 && px < srcWidth && py >= 0 && py < srcHeight) {
        val = grayData[py * srcWidth + px] ?? 255
      }
      destData[v * DEST_WIDTH + u] = val
    }
  }

  return destData
}

function readBubbleRow(destData: Uint8Array, questionIndex: number): string {
  const colIndex = Math.floor(questionIndex / 20)
  const rowIndex = questionIndex % 20

  const colStartX = GRID_COL_START_X + colIndex * GRID_COL_STEP_X
  const centerY = Math.round(GRID_ROW_START_Y + rowIndex * GRID_ROW_STEP_Y)

  const measurements: BubbleMeasurement[] = []
  for (let o = 0; o < OPTIONS.length; o++) {
    const centerX = Math.round(colStartX + o * GRID_OPTION_STEP_X)
    let luminanceSum = 0
    let totalPixels = 0

    for (let dy = -BUBBLE_SAMPLE_RADIUS; dy <= BUBBLE_SAMPLE_RADIUS; dy++) {
      for (let dx = -BUBBLE_SAMPLE_RADIUS; dx <= BUBBLE_SAMPLE_RADIUS; dx++) {
        const py = centerY + dy
        const px = centerX + dx
        if (py >= 0 && py < DEST_HEIGHT && px >= 0 && px < DEST_WIDTH) {
          luminanceSum += destData[py * DEST_WIDTH + px] ?? 255
          totalPixels++
        }
      }
    }

    const meanLuminance = totalPixels > 0 ? luminanceSum / totalPixels : 255
    measurements.push({ option: OPTIONS[o]!, meanLuminance })
  }

  const maxMean = Math.max(...measurements.map(m => m.meanLuminance))
  measurements.sort((a, b) => a.meanLuminance - b.meanLuminance)
  const darkest = measurements[0]

  if (!darkest || maxMean <= 0) return ''

  const delta = maxMean - darkest.meanLuminance
  const contrast = delta / maxMean

  // Empty bubbles share near-identical luminance (~8% variance from printed letters); shaded marks drop substantially
  if (contrast < MIN_CONTRAST_RATIO || delta < MIN_LUMA_DELTA) {
    return ''
  }

  return darkest.option
}

/**
 * Normalizes and analyzes an answer sheet image to extract filled bubbles.
 * Loads the image via Sharp, locates the 4 black corner registration marks,
 * straightens the sheet via perspective homography, and reads filled bubbles.
 */
export async function gradeAnswerSheet(
  imageBuffer: Buffer,
  totalQuestions: number = 100
): Promise<{ answers: string[]; confidences: number[]; confidence: number }> {
  try {
    const sharpModule = await import('sharp').then(m => m.default || m)
    // 1. Load, auto-orient, and normalize source image to scanning resolution using Sharp
    const { data: grayData, info } = await sharpModule(imageBuffer)
      .rotate()
      .resize(DEST_WIDTH, DEST_HEIGHT, { fit: 'inside', withoutEnlargement: true })
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true })

    const srcWidth = info.width
    const srcHeight = info.height

    // 2. Locate the 4 corner registration marks in quadrant windows
    const leftXEnd = Math.floor(srcWidth * 0.35)
    const rightXStart = Math.floor(srcWidth * 0.65)
    const topYEnd = Math.floor(srcHeight * 0.35)
    const bottomYStart = Math.floor(srcHeight * 0.65)

    const tl = findCornerAnchor(grayData, srcWidth, srcHeight, 0, leftXEnd, 0, topYEnd, 0, 0)
    const tr = findCornerAnchor(grayData, srcWidth, srcHeight, rightXStart, srcWidth, 0, topYEnd, srcWidth, 0)
    const bl = findCornerAnchor(grayData, srcWidth, srcHeight, 0, leftXEnd, bottomYStart, srcHeight, 0, srcHeight)
    const br = findCornerAnchor(grayData, srcWidth, srcHeight, rightXStart, srcWidth, bottomYStart, srcHeight, srcWidth, srcHeight)

    const srcCorners: [Point2D, Point2D, Point2D, Point2D] = [
      tl ? { x: tl.cx, y: tl.cy } : { x: srcWidth * 0.05, y: srcHeight * 0.05 },
      tr ? { x: tr.cx, y: tr.cy } : { x: srcWidth * 0.95, y: srcHeight * 0.05 },
      br ? { x: br.cx, y: br.cy } : { x: srcWidth * 0.95, y: srcHeight * 0.95 },
      bl ? { x: bl.cx, y: bl.cy } : { x: srcWidth * 0.05, y: srcHeight * 0.95 }
    ]

    // 3. Straighten photo via perspective homography onto normalized 800x1000 canvas
    const destData = warpToCanonicalCanvas(grayData, srcWidth, srcHeight, srcCorners)

    // 4. Read bubble rows
    const questionCount = Math.max(0, Math.min(100, totalQuestions))
    const selectedAnswers: string[] = []
    const selectedConfidences: number[] = []

    for (let q = 0; q < questionCount; q++) {
      selectedAnswers.push(readBubbleRow(destData, q))
      selectedConfidences.push(3)
    }

    return {
      answers: selectedAnswers,
      confidences: selectedConfidences,
      confidence: tl && tr && bl && br ? 0.98 : 0.75
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('Sharp perspective OMR image processing failed:', message)
    throw new Error(
      'OMR answer sheet processing failed. Please ensure the image is flat, well-lit, and all 4 corner registration marks are clearly visible.',
      { cause: err }
    )
  }
}
