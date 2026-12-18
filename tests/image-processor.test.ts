import test from 'node:test'
import assert from 'node:assert/strict'
import { performance } from 'node:perf_hooks'
import sharp from 'sharp'
import { gradeAnswerSheet } from '../server/utils/image-processor.ts'

const OPTIONS = ['A', 'B', 'C', 'D'] as const

function makeRng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function generateAnswerKey(seed: number, blankProb = 0.05): string[] {
  const rng = makeRng(seed)
  return Array.from({ length: 100 }, () => (rng() < blankProb ? '' : OPTIONS[Math.floor(rng() * 4)]!))
}

/**
 * Renders an A4 (794x1123) OMR answer sheet SVG matching app/pages/print-omr.vue geometry:
 * - Corner anchors: 24x24px at (24,24), (746,24), (24,1075), (746,1075) -> centers (36,36)..(758,1087)
 * - 5 columns x 20 rows of 16px circles with A/B/C/D labels
 */
function renderPrintOmrSvg(
  answers: string[],
  opts: {
    fillColor?: string
    includeCorners?: boolean
    width?: number
    height?: number
  } = {}
): string {
  const width = opts.width ?? 794
  const height = opts.height ?? 1123
  const fillColor = opts.fillColor ?? '#111111'
  const includeCorners = opts.includeCorners ?? true

  // Map canonical 800x1000 print-omr coordinates back into 794x1123 A4 coordinates
  // matching the exact measured layout of app/pages/print-omr.vue
  const scaleX = 722 / 728
  const scaleY = 1051 / 928

  const parts: string[] = [
    `<rect x="0" y="0" width="${width}" height="${height}" fill="#ffffff" />`
  ]

  if (includeCorners) {
    const corners: Array<[number, number]> = [
      [24, 24],
      [width - 48, 24],
      [24, height - 48],
      [width - 48, height - 48]
    ]
    for (const [x, y] of corners) {
      parts.push(`<rect x="${x}" y="${y}" width="24" height="24" fill="#000000" />`)
    }
  }

  // Header & box borders matching print-omr.vue visual density
  parts.push(`<text x="${width / 2}" y="70" font-family="sans-serif" font-size="24" font-weight="bold" text-anchor="middle" fill="#111111">PHILNITS EXAMINATION</text>`)
  parts.push(`<text x="${width / 2}" y="95" font-family="sans-serif" font-size="15" font-weight="bold" text-anchor="middle" fill="#334155">OMR BUBBLE ANSWER SHEET</text>`)
  parts.push(`<rect x="40" y="128" width="714" height="82" fill="none" stroke="#000000" stroke-width="1" rx="8" />`)
  parts.push(`<rect x="40" y="234" width="714" height="114" fill="none" stroke="#000000" stroke-dasharray="4 4" stroke-width="1" rx="8" />`)
  parts.push(`<rect x="40" y="372" width="714" height="608" fill="none" stroke="#000000" stroke-width="1" rx="8" />`)

  for (let q = 0; q < 100; q++) {
    const colIndex = Math.floor(q / 20)
    const rowIndex = q % 20
    const uStart = 93.5 + colIndex * 141.15
    const vCenter = 405.5 + rowIndex * 23.01

    const cxBase = 36 + (uStart - 36) * scaleX
    const cy = 36 + (vCenter - 36) * scaleY

    parts.push(`<text x="${(cxBase - 24).toFixed(1)}" y="${(cy + 3).toFixed(1)}" font-family="monospace" font-size="9.5" font-weight="bold" fill="#475569">${String(q + 1).padStart(2, '0')}</text>`)

    for (let o = 0; o < 4; o++) {
      const u = uStart + o * 24.18
      const cx = 36 + (u - 36) * scaleX
      const opt = OPTIONS[o]!
      const selected = answers[q] === opt

      if (selected) {
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="8" fill="${fillColor}" stroke="#000000" stroke-width="1" />`)
      } else {
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="8" fill="#ffffff" stroke="#000000" stroke-width="1" />`)
        parts.push(`<text x="${cx.toFixed(1)}" y="${(cy + 3).toFixed(1)}" font-family="sans-serif" font-size="8.5" font-weight="bold" text-anchor="middle" fill="#111111">${opt}</text>`)
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${parts.join('')}</svg>`
}

interface SheetScenario {
  name: string
  seed: number
  blankProb?: number
  fillColor?: string
  outW?: number
  outH?: number
  scale?: number
  rotateDeg?: number
  perspX?: number
  perspY?: number
  brightness?: number
  bias?: number
  grad?: number
  noiseAmp?: number
  blur?: number
  marginRgb?: [number, number, number]
  format?: 'png' | 'jpeg'
  jpegQuality?: number
}

async function renderScenarioBuffer(sc: SheetScenario): Promise<{ buffer: Buffer; expected: string[] }> {
  const expected = generateAnswerKey(sc.seed, sc.blankProb ?? 0.05)
  const svg = renderPrintOmrSvg(expected, { fillColor: sc.fillColor ?? '#111111' })
  const basePng = await sharp(Buffer.from(svg)).png().toBuffer()

  const needsTransform = Boolean(
    sc.outW || sc.outH || sc.rotateDeg || sc.perspX || sc.perspY ||
    sc.brightness !== undefined || sc.bias || sc.grad || sc.noiseAmp ||
    sc.blur || sc.format === 'jpeg'
  )

  if (!needsTransform) {
    return { buffer: basePng, expected }
  }

  const { data, info } = await sharp(basePng).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const w = info.width
  const h = info.height
  const outW = sc.outW ?? w
  const outH = sc.outH ?? h
  const out = Buffer.alloc(outW * outH * 3)
  const marginRgb = sc.marginRgb ?? [245, 245, 245]

  for (let i = 0; i < outW * outH; i++) {
    out[i * 3] = marginRgb[0]
    out[i * 3 + 1] = marginRgb[1]
    out[i * 3 + 2] = marginRgb[2]
  }

  const rad = ((sc.rotateDeg ?? 0) * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  const scale = sc.scale ?? 1.0
  const perspX = sc.perspX ?? 0
  const perspY = sc.perspY ?? 0
  const brightness = sc.brightness ?? 1.0
  const bias = sc.bias ?? 0
  const noiseAmp = sc.noiseAmp ?? 0
  const rng = makeRng(sc.seed + 999)
  const cxOut = outW / 2
  const cyOut = outH / 2
  const cxIn = w / 2
  const cyIn = h / 2

  for (let y = 0; y < outH; y++) {
    for (let x = 0; x < outW; x++) {
      let dx = (x - cxOut) / scale
      let dy = (y - cyOut) / scale
      const denom = 1 + perspX * (dx / w) + perspY * (dy / h)
      if (denom <= 0.1) continue
      dx /= denom
      dy /= denom

      const sx = Math.round(dx * cos + dy * sin + cxIn)
      const sy = Math.round(-dx * sin + dy * cos + cyIn)
      if (sx < 0 || sx >= w || sy < 0 || sy >= h) continue

      const sIdx = (sy * w + sx) * 4
      const grad = sc.grad ? (1 - sc.grad * (x / outW)) : 1.0
      const n = noiseAmp > 0 ? (rng() - 0.5) * 2 * noiseAmp : 0
      const dIdx = (y * outW + x) * 3

      out[dIdx] = Math.max(0, Math.min(255, Math.round(data[sIdx]! * brightness * grad + bias + n)))
      out[dIdx + 1] = Math.max(0, Math.min(255, Math.round(data[sIdx + 1]! * brightness * grad + bias + n)))
      out[dIdx + 2] = Math.max(0, Math.min(255, Math.round(data[sIdx + 2]! * brightness * grad + bias + n)))
    }
  }

  let pipe = sharp(out, { raw: { width: outW, height: outH, channels: 3 } })
  if (sc.blur) pipe = pipe.blur(sc.blur)
  const buffer = sc.format === 'png'
    ? await pipe.png().toBuffer()
    : await pipe.jpeg({ quality: sc.jpegQuality ?? 82 }).toBuffer()

  return { buffer, expected }
}

const TWENTY_SHEET_SCENARIOS: SheetScenario[] = [
  { name: '01_clean_png_all_answered', seed: 201, blankProb: 0, format: 'png' },
  { name: '02_clean_with_15pct_blanks', seed: 202, blankProb: 0.15, format: 'png' },
  { name: '03_highres_2x_scan_jpeg', seed: 203, blankProb: 0.05, outW: 1588, outH: 2246, scale: 2.0, format: 'jpeg', jpegQuality: 88 },
  { name: '04_lowres_700x990_jpeg', seed: 204, blankProb: 0.05, outW: 700, outH: 990, scale: 0.88, format: 'jpeg', jpegQuality: 80 },
  { name: '05_rotate_plus_3deg', seed: 205, blankProb: 0.05, outW: 880, outH: 1220, scale: 0.96, rotateDeg: 3.0, format: 'jpeg' },
  { name: '06_rotate_minus_5deg', seed: 206, blankProb: 0.05, outW: 900, outH: 1240, scale: 0.95, rotateDeg: -5.0, format: 'jpeg' },
  { name: '07_rotate_plus_8deg_margins', seed: 207, blankProb: 0.05, outW: 920, outH: 1260, scale: 0.92, rotateDeg: 8.0, marginRgb: [225, 225, 225], format: 'jpeg' },
  { name: '08_perspective_vertical_tilt', seed: 208, blankProb: 0.05, outW: 900, outH: 1240, scale: 0.92, perspY: 0.16, format: 'jpeg' },
  { name: '09_perspective_horizontal_tilt', seed: 209, blankProb: 0.05, outW: 900, outH: 1240, scale: 0.92, perspX: -0.15, format: 'jpeg' },
  { name: '10_combined_perspective_and_rotate', seed: 210, blankProb: 0.05, outW: 920, outH: 1260, scale: 0.9, rotateDeg: -4.0, perspX: 0.12, perspY: 0.14, format: 'jpeg' },
  { name: '11_dim_indoor_lighting', seed: 211, blankProb: 0.05, brightness: 0.55, format: 'jpeg' },
  { name: '12_bright_glare_overexposed', seed: 212, blankProb: 0.05, bias: 45, fillColor: '#2a2a2a', format: 'jpeg' },
  { name: '13_uneven_shadow_gradient', seed: 213, blankProb: 0.05, grad: 0.38, format: 'jpeg' },
  { name: '14_blue_ballpoint_pen', seed: 214, blankProb: 0.05, fillColor: '#1e3a8a', format: 'jpeg' },
  { name: '15_medium_pencil_shading', seed: 215, blankProb: 0.05, fillColor: '#666666', format: 'jpeg' },
  { name: '16_heavy_jpeg_compression_q35', seed: 216, blankProb: 0.05, rotateDeg: 1.5, outW: 850, outH: 1180, scale: 0.96, format: 'jpeg', jpegQuality: 35 },
  { name: '17_camera_sensor_noise_amp28', seed: 217, blankProb: 0.05, noiseAmp: 28, format: 'jpeg' },
  { name: '18_slight_focus_blur', seed: 218, blankProb: 0.05, blur: 1.1, format: 'jpeg' },
  { name: '19_dark_wooden_desk_margin', seed: 219, blankProb: 0.05, outW: 900, outH: 1240, scale: 0.9, marginRgb: [60, 48, 38], format: 'jpeg' },
  { name: '20_all_blank_sheet', seed: 220, blankProb: 1.0, format: 'png' }
]

test('gradeAnswerSheet reads 20 varied A4 OMR sheets accurately within seconds', async () => {
  let exactSheets = 0
  let totalBubbles = 0
  let correctBubbles = 0
  const timingsMs: number[] = []

  for (const sc of TWENTY_SHEET_SCENARIOS) {
    const { buffer, expected } = await renderScenarioBuffer(sc)
    const t0 = performance.now()
    const result = await gradeAnswerSheet(buffer, 100)
    const elapsedMs = performance.now() - t0
    timingsMs.push(elapsedMs)

    assert.equal(result.answers.length, 100, `${sc.name}: expected 100 answers`)
    assert.equal(result.confidence, 0.98, `${sc.name}: expected all 4 corners detected`)

    let sheetMatches = 0
    for (let i = 0; i < 100; i++) {
      if (result.answers[i] === expected[i]) sheetMatches++
    }

    totalBubbles += 100
    correctBubbles += sheetMatches
    if (sheetMatches === 100) exactSheets++

    assert.equal(sheetMatches, 100, `${sc.name}: expected 100/100 bubbles, got ${sheetMatches}/100`)
    assert.ok(elapsedMs < 2000, `${sc.name}: expected grading in <2000ms, took ${elapsedMs.toFixed(1)}ms`)
  }

  const avgMs = timingsMs.reduce((sum, t) => sum + t, 0) / timingsMs.length
  const maxMs = Math.max(...timingsMs)
  console.log(
    `[OMR 20-sheet suite] exact=${exactSheets}/20 | bubbles=${correctBubbles}/${totalBubbles} | avg=${avgMs.toFixed(1)}ms | max=${maxMs.toFixed(1)}ms`
  )
  assert.equal(exactSheets, 20)
})

test('gradeAnswerSheet respects EXIF orientation metadata on rotated phone photos', async () => {
  const expected = generateAnswerKey(777, 0.05)
  const svg = renderPrintOmrSvg(expected)
  // Store image rotated 270 deg physically with EXIF orientation=6 (90 deg CW display)
  const rotatedBuf = await sharp(Buffer.from(svg))
    .rotate(270)
    .withMetadata({ orientation: 6 })
    .jpeg({ quality: 90 })
    .toBuffer()

  const result = await gradeAnswerSheet(rotatedBuf, 100)
  assert.equal(result.confidence, 0.98)
  assert.deepEqual(result.answers, expected)
})

test('gradeAnswerSheet supports custom question counts and reports lower confidence when corner marks are missing', async () => {
  const expected = generateAnswerKey(333, 0.1)
  const partialSvg = renderPrintOmrSvg(expected, { includeCorners: false })
  const partialBuf = await sharp(Buffer.from(partialSvg)).png().toBuffer()

  const res50 = await gradeAnswerSheet(partialBuf, 50)
  assert.equal(res50.answers.length, 50)
  assert.equal(res50.confidences.length, 50)
  assert.equal(res50.confidence, 0.75)

  const res0 = await gradeAnswerSheet(partialBuf, 0)
  assert.deepEqual(res0.answers, [])
  assert.deepEqual(res0.confidences, [])
})

test('gradeAnswerSheet throws descriptive error for invalid image buffers', async () => {
  await assert.rejects(
    () => gradeAnswerSheet(Buffer.from('not-an-image'), 100),
    /OMR answer sheet processing failed/
  )
  await assert.rejects(
    () => gradeAnswerSheet(Buffer.alloc(0), 100),
    /OMR answer sheet processing failed/
  )
})
