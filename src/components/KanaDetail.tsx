import { useEffect } from 'react'
import type { Kana } from '../data/kana'
import { rowOf } from '../data/kana'
import { getStrokes } from '../data/strokes'
import { accuracyOf, masteryOf, type KanaStat } from '../lib/progress'
import { speak, useJaVoiceAvailable } from '../lib/audio'
import { useI18n } from '../i18n/I18nContext'
import { StrokePlayer } from './StrokePlayer'
import { cx } from './ui'
import { PenIcon, SpeakerIcon, XIcon } from './Icons'

interface Props {
  kana: Kana
  stat?: KanaStat
  onClose: () => void
  onPractice: (kana: string) => void
}

const MASTERY_BADGE: Record<0 | 1 | 2 | 3, string> = {
  0: 'border-line text-muted',
  1: 'border-gold/45 bg-gold/[0.08] text-gold',
  2: 'border-ai/45 bg-ai/[0.08] text-ai',
  3: 'border-jade/45 bg-jade/[0.08] text-jade',
}

export function KanaDetail({ kana, stat, onClose, onPractice }: Props) {
  const { t } = useI18n()
  const jaVoice = useJaVoiceAvailable()
  const row = rowOf(kana)
  const accuracy = accuracyOf(stat)
  const mastery = masteryOf(stat)
  const accentText = kana.script === 'hiragana' ? 'text-shu' : 'text-ai'
  const hasStrokes = Boolean(getStrokes(kana.kana))
  const isMulti = [...kana.kana].length > 1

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
      className="animate-fade-in fixed inset-0 z-50 overflow-y-auto bg-ink/55"
      role="dialog"
      aria-modal="true"
      aria-label={t.detail.dialogAria(kana.kana)}
    >
      <div
        className="flex min-h-full w-full items-end justify-center pt-6 sm:items-center sm:p-6"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <div className="animate-pop-in relative w-full max-w-3xl rounded-t-[6px] border border-line-strong bg-surface shadow-[var(--shadow)] sm:rounded-[6px]">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
            <div className="flex items-baseline gap-2.5">
              <span className={cx('font-serif text-lg font-semibold', accentText)}>{row.gojuon}</span>
              <span className="label text-faint">{t.rows[row.id].label}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-[3px] text-muted transition-colors hover:bg-ink hover:text-paper"
              aria-label={t.common.close}
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="grid md:grid-cols-[0.95fr_1.05fr]">
            {/* Fiche */}
            <div
              className={cx(
                'flex flex-col items-center gap-4 border-b border-line px-6 py-8',
                hasStrokes && 'md:border-r md:border-b-0',
              )}
            >
              <span
                className={cx(
                  'font-serif leading-none font-medium text-ink select-none',
                  isMulti ? 'text-[5.5rem] sm:text-[6.5rem]' : 'text-[7.5rem] sm:text-[9rem]',
                )}
              >
                {kana.kana}
              </span>

              <div className="text-center">
                <p className="font-serif text-2xl text-ink">{kana.romaji}</p>
                {kana.alts.length > 0 && (
                  <p className="mt-1 text-xs text-faint">
                    {t.detail.alt} : {kana.alts.join(', ')}
                  </p>
                )}
                <p className="label mt-3 text-faint">
                  {t.scripts[kana.script].name} · {t.scripts[kana.script].jp}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button type="button" onClick={() => speak(kana.kana)} className="btn btn-primary">
                  <SpeakerIcon className="h-4 w-4" />
                  {t.common.listen}
                </button>
                {hasStrokes && (
                  <button
                    type="button"
                    onClick={() => {
                      onPractice(kana.kana)
                      onClose()
                    }}
                    className="btn btn-outline"
                  >
                    <PenIcon className="h-4 w-4" />
                    {t.detail.practice}
                  </button>
                )}
              </div>

              {!jaVoice && (
                <p className="max-w-xs border border-gold/40 bg-gold/[0.08] px-3 py-2 text-center text-[11px] leading-relaxed text-gold">
                  {t.detail.noVoiceWarning}
                </p>
              )}

              <div className="mt-1 flex flex-col items-center gap-1.5 text-xs text-muted">
                <span
                  className={cx(
                    'inline-flex items-center rounded-[3px] border px-2 py-0.5 text-[11px] font-medium',
                    MASTERY_BADGE[mastery],
                  )}
                >
                  {t.mastery[mastery]}
                </span>
                <span>
                  {!stat || stat.seen === 0
                    ? t.detail.notReviewed
                    : t.detail.stats(stat.seen, accuracy ?? 0)}
                </span>
              </div>
            </div>

            {/* Ordre des traits (sauf combinaisons yōon, sans tracé propre) */}
            {hasStrokes ? (
              <div className="p-5 sm:p-6">
                <StrokePlayer kana={kana.kana} autoPlay accent={kana.script === 'hiragana' ? 'shu' : 'ai'} />
              </div>
            ) : (
              <div className="flex items-center p-5 sm:p-6">
                <p className="border border-line bg-paper px-4 py-3 text-[13px] leading-relaxed text-muted">
                  {t.detail.yoonNoStrokes}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
