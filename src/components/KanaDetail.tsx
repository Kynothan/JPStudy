import { useEffect } from 'react'
import type { Kana } from '../data/kana'
import { rowOf, SCRIPT_META } from '../data/kana'
import { accuracyOf, MASTERY_LABELS, masteryOf, type KanaStat } from '../lib/progress'
import { speak, useJaVoiceAvailable } from '../lib/audio'
import { StrokePlayer } from './StrokePlayer'
import { cx } from './ui'
import { PenIcon, SpeakerIcon, XIcon } from './Icons'

interface Props {
  kana: Kana
  stat?: KanaStat
  onClose: () => void
  onPractice: (kana: string) => void
}

export function KanaDetail({ kana, stat, onClose, onPractice }: Props) {
  const jaVoice = useJaVoiceAvailable()
  const row = rowOf(kana)
  const accuracy = accuracyOf(stat)
  const mastery = masteryOf(stat)
  const accentText = kana.script === 'hiragana' ? 'text-shu-400' : 'text-ai-400'
  const accentRing = kana.script === 'hiragana' ? 'ring-shu-500/30' : 'ring-ai-500/30'
  const accentGlow =
    kana.script === 'hiragana' ? 'drop-shadow-[0_12px_48px_rgba(255,90,69,0.3)]' : 'drop-shadow-[0_12px_48px_rgba(107,134,245,0.3)]'

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Détails du kana ${kana.kana}`}
    >
      <div
        className="flex min-h-full w-full items-end justify-center pt-6 sm:items-center sm:p-6"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <div className="animate-pop-in relative w-full max-w-3xl rounded-t-3xl border border-white/10 bg-ink-850 shadow-2xl shadow-black/60 sm:rounded-3xl">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
          <div className="flex items-baseline gap-2.5">
            <span className={cx('font-jp text-xl font-bold', accentText)}>{row.gojuon}</span>
            <span className="text-xs font-medium tracking-wider text-sumi-500 uppercase">{row.label}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-full text-sumi-400 transition-colors hover:bg-white/[0.07] hover:text-white"
            aria-label="Fermer"
          >
            <XIcon />
          </button>
        </div>

        <div className="grid gap-5 p-5 sm:p-6 md:grid-cols-[1.05fr_1fr]">
          <div className="flex flex-col items-center justify-center gap-5 rounded-2xl border border-white/[0.05] bg-gradient-to-b from-ink-800 to-ink-900 px-4 py-8">
            <span
              className={cx(
                'font-jp text-[7.5rem] leading-none font-medium text-white select-none sm:text-[9rem]',
                accentGlow,
              )}
            >
              {kana.kana}
            </span>

            <div className="text-center">
              <p className="text-2xl font-bold tracking-tight text-white">{kana.romaji}</p>
              {kana.alts.length > 0 && (
                <p className="mt-1 text-xs text-sumi-500">Aussi transcrit : {kana.alts.join(', ')}</p>
              )}
              <p className="mt-2 text-[11px] font-semibold tracking-[0.16em] text-sumi-500 uppercase">
                {SCRIPT_META[kana.script].name} {SCRIPT_META[kana.script].jp}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => speak(kana.kana)}
                className="btn btn-primary"
                title="Écouter le kana"
              >
                <SpeakerIcon className="h-4.5 w-4.5" />
                Écouter
              </button>
              <button
                type="button"
                onClick={() => {
                  onPractice(kana.kana)
                  onClose()
                }}
                className="btn btn-outline"
              >
                <PenIcon className="h-4.5 w-4.5" />
                S'entraîner à écrire
              </button>
            </div>

            {!jaVoice && (
              <p className="max-w-xs rounded-xl border border-gold-500/25 bg-gold-500/10 px-3 py-2 text-center text-[11px] leading-relaxed text-gold-300">
                Aucune voix japonaise détectée sur cet appareil : l'audio peut être muet. Vous pouvez en installer
                une dans les paramètres linguistiques du système.
              </p>
            )}

            <div className="flex items-center gap-3 text-xs text-sumi-500">
              <span
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ring-1',
                  mastery === 3
                    ? 'border-jade-400/30 bg-jade-500/10 text-jade-300 ring-jade-400/20'
                    : 'border-white/10 bg-white/[0.03] text-sumi-300',
                  accentRing,
                )}
              >
                {MASTERY_LABELS[mastery]}
              </span>
              <span>
                {(stat?.seen ?? 0) === 0
                  ? 'Pas encore révisé'
                  : `${stat?.seen} réponse${(stat?.seen ?? 0) > 1 ? 's' : ''}${accuracy !== null ? ` · ${accuracy} % de réussite` : ''}`}
              </span>
            </div>
          </div>

          <StrokePlayer kana={kana.kana} autoPlay accent={kana.script === 'hiragana' ? 'shu' : 'ai'} />
        </div>
        </div>
      </div>
    </div>
  )
}
