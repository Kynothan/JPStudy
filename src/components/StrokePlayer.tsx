import { useEffect, useState } from 'react'
import { getStrokes } from '../data/strokes'
import { cx } from './ui'
import { GuideGrid, IconButton } from './ui'
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon, ResetIcon } from './Icons'

interface Props {
  kana: string
  autoPlay?: boolean
  accent?: 'shu' | 'ai'
  className?: string
}

const TICK_MS = 780

export function StrokePlayer({ kana, autoPlay = false, accent = 'shu', className }: Props) {
  const data = getStrokes(kana)
  const strokes = data?.strokes ?? []
  const total = strokes.length
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(autoPlay)

  // Changement de kana : on repart de zéro.
  useEffect(() => {
    setStep(0)
    setPlaying(autoPlay)
  }, [kana, autoPlay])

  // Lecture automatique : un trait toutes les TICK_MS.
  useEffect(() => {
    if (!playing || total === 0) return
    if (step >= total) {
      setPlaying(false)
      return
    }
    const delay = step === 0 ? 240 : TICK_MS
    const timer = window.setTimeout(() => setStep((s) => Math.min(total, s + 1)), delay)
    return () => window.clearTimeout(timer)
  }, [playing, step, total])

  const restart = () => {
    setStep(0)
    setPlaying(true)
  }

  const togglePlay = () => {
    if (playing) {
      setPlaying(false)
      return
    }
    if (step >= total) {
      restart()
      return
    }
    setPlaying(true)
  }

  const prev = () => {
    setPlaying(false)
    setStep((s) => Math.max(0, s - 1))
  }

  const next = () => {
    setPlaying(false)
    setStep((s) => Math.min(total, s + 1))
  }

  const reset = () => {
    setPlaying(false)
    setStep(0)
  }

  return (
    <div className={cx('card flex flex-col gap-4 p-4', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold tracking-[0.16em] text-sumi-500 uppercase">Ordre des traits</span>
        <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-xs font-medium text-sumi-300">
          {Math.min(step, total)} / {total} trait{total > 1 ? 's' : ''}
        </span>
      </div>

      <div className="relative mx-auto aspect-square w-full max-w-[280px] overflow-hidden rounded-2xl border border-white/[0.06] bg-ink-900/70">
        <GuideGrid />
        {data ? (
          <svg
            viewBox={data.vb}
            className={cx('absolute inset-0 h-full w-full p-5', accent === 'shu' ? 'text-shu-400' : 'text-ai-400')}
            role="img"
            aria-label={`Animation de l'ordre des traits pour ${kana}`}
          >
            {strokes.map((d, i) => (
              <path
                key={`${kana}-${i}`}
                d={d}
                pathLength={1}
                className={cx('stroke-path', i < step - 1 ? 'done' : i === step - 1 ? 'active' : '')}
              />
            ))}
          </svg>
        ) : (
          <div className="grid h-full place-items-center font-jp text-6xl text-sumi-400">{kana}</div>
        )}
      </div>

      <div className="flex items-center justify-center gap-2">
        <IconButton onClick={prev} disabled={step === 0} aria-label="Trait précédent" title="Trait précédent">
          <ChevronLeftIcon className="h-4.5 w-4.5" />
        </IconButton>
        <button
          type="button"
          onClick={togglePlay}
          disabled={total === 0}
          className="btn btn-primary h-11 w-11 rounded-full p-0"
          aria-label={playing ? 'Mettre en pause' : step >= total && total > 0 ? 'Rejouer le tracé' : 'Lire le tracé'}
          title={playing ? 'Pause' : step >= total && total > 0 ? 'Rejouer' : 'Lire'}
        >
          {playing ? <PauseIcon className="h-5 w-5" /> : <PlayIcon className="h-5 w-5" />}
        </button>
        <IconButton onClick={next} disabled={step >= total} aria-label="Trait suivant" title="Trait suivant">
          <ChevronRightIcon className="h-4.5 w-4.5" />
        </IconButton>
        <IconButton
          onClick={reset}
          disabled={step === 0 && !playing}
          aria-label="Recommencer le tracé"
          title="Recommencer"
        >
          <ResetIcon className="h-4.5 w-4.5" />
        </IconButton>
      </div>
    </div>
  )
}
