import { getStrokes } from '../data/strokes'

export interface PadPoint {
  nx: number
  ny: number
}

interface RefStroke {
  /** Polyligne échantillonnée le long du trait de référence (coordonnées 0..1) */
  points: PadPoint[]
  start: PadPoint
  end: PadPoint
  length: number
}

const SAMPLE_COUNT = 40
const refCache = new Map<string, RefStroke[]>()

function dist(a: PadPoint, b: PadPoint): number {
  return Math.hypot(a.nx - b.nx, a.ny - b.ny)
}

function polylineLength(points: PadPoint[]): number {
  let total = 0
  for (let i = 1; i < points.length; i++) total += dist(points[i - 1], points[i])
  return total
}

function parseViewBox(vb: string) {
  const [minX = 0, minY = 0, w = 1, h = 1] = vb.trim().split(/[\s,]+/).map(Number)
  return { minX, minY, w: w || 1, h: h || 1 }
}

/** Petit SVG caché dans le document : nécessaire pour getTotalLength/getPointAtLength */
function samplerSvg(): SVGSVGElement {
  const existing = document.getElementById('jpstudy-stroke-sampler')
  if (existing) return existing as unknown as SVGSVGElement
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('id', 'jpstudy-stroke-sampler')
  svg.setAttribute('aria-hidden', 'true')
  svg.style.position = 'absolute'
  svg.style.width = '0'
  svg.style.height = '0'
  svg.style.overflow = 'hidden'
  svg.style.pointerEvents = 'none'
  document.body.appendChild(svg)
  return svg
}

function samplePath(d: string, vb: string, count: number): PadPoint[] | null {
  const svg = samplerSvg()
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', d)
  svg.appendChild(path)
  try {
    const len = path.getTotalLength()
    if (!Number.isFinite(len) || len <= 0) return null
    const box = parseViewBox(vb)
    const pts: PadPoint[] = []
    for (let i = 0; i < count; i++) {
      const p = path.getPointAtLength((len * i) / (count - 1))
      pts.push({ nx: (p.x - box.minX) / box.w, ny: (p.y - box.minY) / box.h })
    }
    return pts
  } catch {
    return null
  } finally {
    svg.removeChild(path)
  }
}

/** Traits de référence d'un kana (KanjiVG) en polylignes normalisées 0..1 */
export function getReferenceStrokes(kana: string): RefStroke[] {
  const hit = refCache.get(kana)
  if (hit) return hit
  const data = getStrokes(kana)
  const out: RefStroke[] = []
  if (data) {
    for (const d of data.strokes) {
      const points = samplePath(d, data.vb, SAMPLE_COUNT)
      if (!points || points.length === 0) continue
      out.push({
        points,
        start: points[0],
        end: points[points.length - 1],
        length: polylineLength(points),
      })
    }
  }
  refCache.set(kana, out)
  return out
}

/** Chemins SVG bruts du kana (pour afficher le trait attendu en pointillés) */
export function getReferenceSVG(kana: string): { vb: string; strokes: string[] } | null {
  const data = getStrokes(kana)
  return data ? { vb: data.vb, strokes: data.strokes } : null
}

/** Ré-échantillonne une polyligne à `count` points équidistants (en longueur d'arc) */
export function resample(points: PadPoint[], count: number): PadPoint[] {
  if (points.length === 0) return []
  if (points.length === 1 || count <= 1) {
    return Array.from({ length: Math.max(count, 1) }, () => points[0])
  }
  const cum: number[] = [0]
  for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + dist(points[i - 1], points[i]))
  const total = cum[cum.length - 1]
  if (total === 0) return Array.from({ length: count }, () => points[0])
  const out: PadPoint[] = []
  let j = 0
  for (let i = 0; i < count; i++) {
    const target = (total * i) / (count - 1)
    while (j < points.length - 2 && cum[j + 1] < target) j++
    const seg = cum[j + 1] - cum[j]
    const t = seg > 0 ? (target - cum[j]) / seg : 0
    out.push({
      nx: points[j].nx + (points[j + 1].nx - points[j].nx) * t,
      ny: points[j].ny + (points[j + 1].ny - points[j].ny) * t,
    })
  }
  return out
}

export interface StrokeMatchOptions {
  /** Distance moyenne max après ré-échantillonnage (unités normalisées 0..1) */
  meanTolerance?: number
  startTolerance?: number
  endTolerance?: number
  minLengthRatio?: number
  maxLengthRatio?: number
  /** Cosinus minimal entre les vecteurs début→fin (sens du trait) */
  minDirectionCos?: number
}

const MATCH_POINTS = 14

/**
 * Vérifie qu'un trait dessiné correspond au trait de référence attendu :
 * même départ, même arrivée, même sens, même allure générale et longueur comparable.
 */
export function strokeMatchesReference(
  userPoints: PadPoint[],
  ref: RefStroke,
  opts: StrokeMatchOptions = {},
): boolean {
  // Les traits courts (ex. petits traits de シ / ツ) tolèrent un peu plus d'écart
  const short = ref.length < 0.3
  const {
    meanTolerance = short ? 0.2 : 0.17,
    startTolerance = short ? 0.26 : 0.22,
    endTolerance = short ? 0.26 : 0.22,
    minLengthRatio = short ? 0.3 : 0.4,
    maxLengthRatio = 2.4,
    minDirectionCos = 0.15,
  } = opts
  if (userPoints.length < 2) return false
  const userLength = polylineLength(userPoints)
  if (userLength < 0.015) return false
  if (ref.length > 0) {
    const ratio = userLength / ref.length
    if (ratio < minLengthRatio || ratio > maxLengthRatio) return false
  }
  const u = resample(userPoints, MATCH_POINTS)
  const r = resample(ref.points, MATCH_POINTS)
  let sum = 0
  for (let i = 0; i < MATCH_POINTS; i++) sum += dist(u[i], r[i])
  const mean = sum / MATCH_POINTS
  if (mean > meanTolerance) return false
  if (dist(u[0], r[0]) > startTolerance) return false
  if (dist(u[MATCH_POINTS - 1], r[MATCH_POINTS - 1]) > endTolerance) return false
  const uv = { nx: u[MATCH_POINTS - 1].nx - u[0].nx, ny: u[MATCH_POINTS - 1].ny - u[0].ny }
  const rv = { nx: r[MATCH_POINTS - 1].nx - r[0].nx, ny: r[MATCH_POINTS - 1].ny - r[0].ny }
  const um = Math.hypot(uv.nx, uv.ny)
  const rm = Math.hypot(rv.nx, rv.ny)
  const cos = um > 0 && rm > 0 ? (uv.nx * rv.nx + uv.ny * rv.ny) / (um * rm) : 0
  return cos >= minDirectionCos
}
