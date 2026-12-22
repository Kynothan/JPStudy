import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { cx, GuideGrid } from './ui'

interface Props {
  kana: string
  showGuide: boolean
  /** Libellé d'accessibilité de la zone de tracé (sinon : « Zone de tracé pour le kana X ») */
  ariaLabel?: string
  /** Couleur de l'encre : shu (vermillon, hiragana) ou ai (bleu, katakana) */
  accent?: 'shu' | 'ai'
  /** Appelé à chaque changement du nombre de traits dessinés */
  onStrokesChange?: (count: number) => void
  /** Appelé à la fin d'un trait ; renvoyer false pour rejeter le trait (il est retiré) */
  onStrokeEnd?: (points: { nx: number; ny: number }[]) => boolean | void
}

export interface WritingPadHandle {
  /** Efface uniquement le dernier trait */
  undo: () => void
  /** Efface tout le tracé */
  clear: () => void
}

interface Stroke {
  /** Points normalisés (0..1) par rapport à la taille du canvas */
  points: { nx: number; ny: number }[]
  color: string
  /** Épaisseur relative à la largeur du canvas */
  widthFactor: number
}

/** Épaisseur en pixels du canvas (le canvas travaille en pixels physiques, sans transform) */
function strokeWidth(stroke: Stroke, canvasWidth: number): number {
  return Math.max(4, stroke.widthFactor * canvasWidth)
}

/** Zone de tracé libre : un canvas transparent par-dessus un modèle en filigrane. */
export const WritingPad = forwardRef<WritingPadHandle, Props>(function WritingPad(
  { kana, showGuide, ariaLabel, accent = 'shu', onStrokesChange, onStrokeEnd },
  ref,
) {
  const { t } = useI18n()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const strokesRef = useRef<Stroke[]>([])
  const currentRef = useRef<Stroke | null>(null)
  const drawingRef = useRef(false)
  const [count, setCount] = useState(0)

  // Redessine tout le tracé à partir de l'historique (coordonnées normalisées,
  // donc indépendant de la taille physique du canvas et du DPR).
  const redraw = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const w = canvas.width
    const h = canvas.height
    if (w === 0 || h === 0) return
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const stroke of strokesRef.current) {
      const pts = stroke.points
      if (pts.length === 0) continue
      ctx.strokeStyle = stroke.color
      ctx.lineWidth = strokeWidth(stroke, w)
      ctx.beginPath()
      ctx.moveTo(pts[0].nx * w, pts[0].ny * h)
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].nx * w, pts[i].ny * h)
      }
      if (pts.length === 1) ctx.lineTo(pts[0].nx * w + 0.01, pts[0].ny * h)
      ctx.stroke()
    }
  }, [])

  const clear = useCallback(() => {
    strokesRef.current = []
    currentRef.current = null
    drawingRef.current = false
    redraw()
    setCount(0)
  }, [redraw])

  const undo = useCallback(() => {
    if (drawingRef.current) return
    if (strokesRef.current.length === 0) return
    strokesRef.current = strokesRef.current.slice(0, -1)
    redraw()
    setCount(strokesRef.current.length)
  }, [redraw])

  useImperativeHandle(ref, () => ({ undo, clear }), [undo, clear])

  // Dimensionnement (HiDPI) : on redessine l'historique à la nouvelle taille
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const nextW = Math.round(rect.width * dpr)
      const nextH = Math.round(rect.height * dpr)
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW
        canvas.height = nextH
      }
      redraw()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [redraw])

  // Changement de kana : on repart d'un tracé vide
  useEffect(() => {
    clear()
  }, [kana, clear])

  const hasInk = count > 0
  useEffect(() => {
    onStrokesChange?.(count)
  }, [count, onStrokesChange])

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.preventDefault()
    const canvas = e.currentTarget
    const rect = canvas.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    try {
      canvas.setPointerCapture(e.pointerId)
    } catch {
      // certains navigateurs/pointerIds synthétiques ne supportent pas la capture
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const nx = (e.clientX - rect.left) / rect.width
    const ny = (e.clientY - rect.top) / rect.height
    // la couleur du trait suit le thème courant (classe text-shu sur le canvas)
    const stroke: Stroke = {
      points: [{ nx, ny }],
      color: getComputedStyle(canvas).color,
      widthFactor: Math.max(0.034, 9 / rect.width),
    }
    strokesRef.current = [...strokesRef.current, stroke]
    currentRef.current = stroke
    drawingRef.current = true
    const x = nx * canvas.width
    const y = ny * canvas.height
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = stroke.color
    ctx.lineWidth = strokeWidth(stroke, canvas.width)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + 0.01, y)
    ctx.stroke()
    setCount(strokesRef.current.length)
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !currentRef.current) return
    const canvas = e.currentTarget
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const point = { nx: (e.clientX - rect.left) / rect.width, ny: (e.clientY - rect.top) / rect.height }
    const stroke = currentRef.current
    const pts = stroke.points
    const prev = pts[pts.length - 1]
    pts.push(point)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = stroke.color
    ctx.lineWidth = strokeWidth(stroke, canvas.width)
    ctx.beginPath()
    ctx.moveTo(prev.nx * canvas.width, prev.ny * canvas.height)
    ctx.lineTo(point.nx * canvas.width, point.ny * canvas.height)
    ctx.stroke()
  }

  const onPointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return
    const finished = currentRef.current
    drawingRef.current = false
    currentRef.current = null
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    } catch {
      // ignoré
    }
    if (!finished || !onStrokeEnd) return
    // Rejet (trait qui ne correspond pas au trait attendu) : on retire le trait
    const accepted = onStrokeEnd(finished.points)
    if (accepted === false) {
      strokesRef.current = strokesRef.current.filter((s) => s !== finished)
      redraw()
      setCount(strokesRef.current.length)
    }
  }

  return (
    <div className="relative aspect-square w-full touch-none overflow-hidden rounded-[3px] border border-line-strong bg-paper select-none">
      <div className="pointer-events-none absolute inset-1.5 rounded-[2px] border border-line" aria-hidden="true" />
      <GuideGrid />
      {showGuide && (
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 h-full w-full font-serif text-ink/[0.09]"
          aria-hidden="true"
        >
          <text x="50" y="51" textAnchor="middle" dominantBaseline="central" fontSize="72" fill="currentColor">
            {kana}
          </text>
        </svg>
      )}
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={cx(
          'absolute inset-0 h-full w-full cursor-crosshair touch-none',
          accent === 'ai' ? 'text-ai' : 'text-shu',
        )}
        aria-label={ariaLabel ?? t.writingPage.padAria(kana)}
      />
      {!hasInk && (
        <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-[11px] text-faint">
          {t.writingPage.padHint}
        </p>
      )}
    </div>
  )
})
