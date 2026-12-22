import { useEffect, useState } from 'react'
import { MAX_RATE, MIN_RATE, setRate, setVoiceURI, speak, useAudioState } from '../lib/audio'
import { useI18n } from '../i18n/I18nContext'
import { SpeakerIcon, XIcon } from './Icons'
import { cx } from './ui'

const TEST_KANA = ['あ', 'い', 'う', 'え', 'お']

/** Bouton + panneau de réglages de la voix japonaise (voix et vitesse). */
export function VoiceSettings() {
  const audio = useAudioState()
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const current = audio.voice
  const hasNaturalVoice = audio.voices.some((v) => /natural|neural|google|online/i.test(v.name))

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={t.voice.buttonAria}
        title={current ? t.voice.buttonTitle(current.name) : t.voice.buttonAria}
        className={cx(
          'grid h-8 w-8 cursor-pointer place-items-center rounded-[3px] border transition-colors duration-150 sm:h-9 sm:w-9',
          open
            ? 'border-ink bg-ink text-paper'
            : 'border-line text-muted hover:border-ink hover:text-ink',
        )}
      >
        <SpeakerIcon className="h-[15px] w-[15px] sm:h-4 sm:w-4" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-[60]" onClick={() => setOpen(false)} aria-hidden="true" />
          <div
            className="animate-pop-in absolute top-full right-0 z-[60] mt-2 w-[19.5rem] max-w-[calc(100vw-2rem)] rounded-[4px] border border-line-strong bg-surface p-4 shadow-[var(--shadow)]"
            role="dialog"
            aria-label={t.voice.panelAria}
          >
            <div className="mb-3.5 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-base leading-tight font-semibold text-ink">{t.voice.title}</h2>
                <p className="mt-0.5 text-[11px] text-faint">{t.voice.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-7 w-7 cursor-pointer place-items-center rounded-[3px] text-muted transition-colors hover:bg-ink hover:text-paper"
                aria-label={t.common.close}
              >
                <XIcon className="h-3.5 w-3.5" />
              </button>
            </div>

            {!audio.supported ? (
              <p className="text-xs leading-relaxed text-muted">{t.voice.unsupported}</p>
            ) : (
              <div className="space-y-4">
                <div>
                  <label htmlFor="voice-select" className="field-label mb-1.5 block">
                    {t.voice.voiceLabel}
                  </label>
                  {audio.voices.length > 0 ? (
                    <select
                      id="voice-select"
                      value={current?.voiceURI ?? ''}
                      onChange={(e) => setVoiceURI(e.target.value)}
                      className="w-full cursor-pointer rounded-[3px] border border-line bg-paper px-2.5 py-2 text-sm text-ink outline-none focus:border-ink"
                    >
                      {audio.voices.map((v) => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {v.name.replace(/\s*-\s*Japanese.*$/i, '')}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="border border-gold/40 bg-gold/[0.08] px-2.5 py-2 text-[11px] leading-relaxed text-gold">
                      {t.voice.noJaVoice}
                    </p>
                  )}
                  {audio.voices.length > 1 && (
                    <p className="mt-1.5 text-[11px] text-faint">{t.voice.chooseBest}</p>
                  )}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="voice-rate" className="field-label">
                      {t.voice.speedLabel}
                    </label>
                    <span className="text-xs font-semibold text-ink tabular-nums">
                      {t.voice.speedValue(audio.rate)}
                    </span>
                  </div>
                  <input
                    id="voice-rate"
                    type="range"
                    min={MIN_RATE}
                    max={MAX_RATE}
                    step={0.05}
                    value={audio.rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                    className="w-full cursor-pointer accent-shu"
                  />
                  <div className="mt-1 flex justify-between text-[10px] text-faint">
                    <span>{t.voice.slower}</span>
                    <span>{t.voice.faster}</span>
                  </div>
                </div>

                <div>
                  <p className="field-label mb-1.5">{t.voice.test}</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {TEST_KANA.map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => speak(k)}
                        aria-label={t.voice.testAria(k)}
                        className="grid h-9 w-9 cursor-pointer place-items-center rounded-[3px] border border-line bg-paper font-jp text-lg leading-none text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                      >
                        {k}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => speak(t.voice.testWord)}
                      className="btn btn-outline btn-sm h-9 font-jp"
                    >
                      {t.voice.testWord}
                    </button>
                  </div>
                </div>

                {audio.voices.length > 0 && !hasNaturalVoice ? (
                  <p className="border border-gold/40 bg-gold/[0.08] px-2.5 py-2 text-[11px] leading-relaxed text-gold">
                    {t.voice.legacyWarning}
                  </p>
                ) : (
                  <p className="border-t border-line pt-3 text-[11px] leading-relaxed text-faint">
                    {t.voice.naturalHint}
                  </p>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
