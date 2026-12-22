import { useEffect, useState } from 'react'
import { getStrokes } from '../data/strokes'
import { useI18n } from '../i18n/I18nContext'
import { cx, GuideGrid, IconButton } from './ui'
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon, ResetIcon } from './Icons'

interface Props {
  kana: string
  autoPlay?: boolean
  accent?: 'shu' | 'ai'
  className?: string
}

const TICK_MS = 780
/** Pause sur le tracé complet avant de recommencer la boucle */
const LOOP_HOLD_MS = 5500

export function StrokePlayer({ kana, autoPlay = false, accent = 'shu', className }: Props) {
  const { t } = useI18n()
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

  // Lecture en boucle : un trait toutes les TICK_MS, puis pause sur le tracé
  // complet et on recommence tant que la lecture est active.
  useEffect(() => {
    if (!playing || total === 0) return
    if (step >= total) {
      const hold = window.setTimeout(() => setStep(0), LOOP_HOLD_MS)
      return () => window.clearTimeout(hold)
    }
    const delay = step === 0 ? 240 : TICK_MS
    const timer = window.setTimeout(() => setStep((s) => Math.min(total, s + 1)), delay)
    return () => window.clearTimeout(timer)
  }, [playing, step, total])

  const togglePlay = () => {
    setPlaying((p) => !p)
  }

  const prev = () => {
    setPlaying(false)
    setStep((s) => Math.max(0, s - 1))
  }

  const next = () => {
    setPlaying(false)
    setStep((s) => Math.min(total, s + 1))
  }

  // Rejoue le tracé depuis le début (relance la lecture en boucle)
  const replay = () => {
    setStep(0)
    setPlaying(true)
  }

  const playLabel = playing ? t.strokes.pause : t.strokes.play

  return (
    <div className={cx('flex flex-col gap-4', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="label text-faint">{t.strokes.title}</span>
        <span className="text-xs text-muted tabular-nums">
          {t.strokes.counter(Math.min(step, total), total)}
        </span>
      </div>

      <div className="relative mx-auto aspect-square w-full max-w-[240px] overflow-hidden rounded-[3px] border border-line bg-paper">
        <GuideGrid />
        {data ? (
          <svg
            viewBox={data.vb}
            className={cx('absolute inset-0 h-full w-full p-6', accent === 'shu' ? 'text-shu' : 'text-ai')}
            role="img"
            aria-label={t.strokes.ariaAnim(kana)}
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
          <div className="grid h-full place-items-center font-jp text-6xl text-faint">{kana}</div>
        )}
      </div>

      <div className="flex items-center justify-center gap-2">
        <IconButton onClick={prev} disabled={step === 0} aria-label={t.strokes.prev} title={t.strokes.prev}>
          <ChevronLeftIcon className="h-4 w-4" />
        </IconButton>
        <button
          type="button"
          onClick={togglePlay}
          disabled={total === 0}
          className="btn btn-primary h-10 w-10 rounded-[3px] p-0 sm:h-9 sm:w-9"
          aria-label={playLabel}
          aria-pressed={playing}
          title={playLabel}
        >
          {playing ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
        </button>
        <IconButton onClick={next} disabled={step >= total} aria-label={t.strokes.next} title={t.strokes.next}>
          <ChevronRightIcon className="h-4 w-4" />
        </IconButton>
        <IconButton
          onClick={replay}
          disabled={total === 0}
          aria-label={t.strokes.replay}
          title={t.strokes.replay}
        >
          <ResetIcon className="h-4 w-4" />
        </IconButton>
      </div>

      <p className="text-center text-[11px] leading-relaxed text-faint">{t.strokes.hint}</p>
    </div>
  )
}
