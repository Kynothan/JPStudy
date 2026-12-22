import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { GuideGrid } from './ui'

interface Props {
  kana: string
  showGuide: boolean
}

/** Zone de tracé libre : un canvas transparent par-dessus un modèle en filigrane. */
export function WritingPad({ kana, showGuide }: Props) {
  const { t } = useI18n()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawingRef = useRef(false)
  const lastRef = useRef<{ x: number; y: number } | null>(null)
  const [hasInk, setHasInk] = useState(false)

  const clear = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.restore()
    setHasInk(false)
  }, [])

  // Dimensionnement (HiDPI) + nettoyage au redimensionnement
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(rect.width * dpr)
      canvas.height = Math.round(rect.height * dpr)
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = getComputedStyle(canvas).color
      ctx.lineWidth = Math.max(9, rect.width * 0.034)
      setHasInk(false)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])

  // Changement de kana : on efface le tracé précédent
  useEffect(() => {
    clear()
  }, [kana, clear])

  const getPos = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.preventDefault()
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // certains navigateurs/pointerIds synthétiques ne supportent pas la capture
    }
    const ctx = e.currentTarget.getContext('2d')
    if (!ctx) return
    // la couleur du trait suit le thème courant (classe text-shu sur le canvas)
    ctx.strokeStyle = getComputedStyle(e.currentTarget).color
    const p = getPos(e)
    drawingRef.current = true
    lastRef.current = p
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
    ctx.lineTo(p.x + 0.01, p.y)
    ctx.stroke()
    setHasInk(true)
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return
    const ctx = e.currentTarget.getContext('2d')
    if (!ctx) return
    const p = getPos(e)
    const last = lastRef.current ?? p
    ctx.beginPath()
    ctx.moveTo(last.x, last.y)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
    lastRef.current = p
  }

  const onPointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return
    drawingRef.current = false
    lastRef.current = null
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    } catch {
      // ignoré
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
        className="absolute inset-0 h-full w-full cursor-crosshair touch-none text-shu"
        aria-label={t.writingPage.padAria(kana)}
      />
      {!hasInk && (
        <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-[11px] text-faint">
          {t.writingPage.padHint}
        </p>
      )}
    </div>
  )
}
