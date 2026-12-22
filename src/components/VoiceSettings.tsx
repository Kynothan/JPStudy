import { useEffect, useState } from 'react'
import {
  MAX_RATE,
  MIN_RATE,
  setRate,
  setVoiceURI,
  speak,
  useAudioState,
} from '../lib/audio'
import { SpeakerIcon, XIcon } from './Icons'
import { cx } from './ui'

const TEST_KANA = ['あ', 'い', 'う', 'え', 'お']

/** Bouton + panneau de réglages de la voix japonaise (voix et vitesse). */
export function VoiceSettings() {
  const audio = useAudioState()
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
        aria-label="Réglages de la voix"
        title={current ? `Voix : ${current.name}` : 'Réglages de la voix'}
        className={cx(
          'grid h-9 w-9 cursor-pointer place-items-center rounded-full border transition-all duration-150 sm:h-10 sm:w-10',
          open
            ? 'border-shu-500/50 bg-shu-500/15 text-shu-300'
            : 'border-white/10 bg-white/[0.03] text-sumi-300 hover:border-shu-400/40 hover:bg-white/[0.06] hover:text-white',
        )}
      >
        <SpeakerIcon className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div
            className="animate-pop-in absolute top-full right-0 z-50 mt-2.5 w-[19.5rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-white/10 bg-ink-850 p-4 shadow-2xl shadow-black/70"
            role="dialog"
            aria-label="Réglages de la voix"
          >
            <div className="mb-3.5 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">Voix japonaise</h2>
                <p className="text-[11px] text-sumi-500">Voix et vitesse d'écoute</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-7 w-7 cursor-pointer place-items-center rounded-full text-sumi-400 transition-colors hover:bg-white/[0.07] hover:text-white"
                aria-label="Fermer"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>

            {!audio.supported ? (
              <p className="text-xs leading-relaxed text-sumi-400">
                La synthèse vocale n'est pas disponible dans ce navigateur.
              </p>
            ) : (
              <div className="space-y-4">
                <div>
                  <label htmlFor="voice-select" className="field-label">
                    Voix
                  </label>
                  {audio.voices.length > 0 ? (
                    <select
                      id="voice-select"
                      value={current?.voiceURI ?? ''}
                      onChange={(e) => setVoiceURI(e.target.value)}
                      className="w-full cursor-pointer rounded-lg border border-white/10 bg-ink-900 px-3 py-2 text-sm text-white outline-none focus:border-shu-400/60"
                    >
                      {audio.voices.map((v) => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {v.name.replace(/\s*-\s*Japanese.*$/i, '')}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="rounded-lg border border-gold-500/25 bg-gold-500/10 px-3 py-2 text-[11px] leading-relaxed text-gold-300">
                      Aucune voix japonaise détectée sur cet appareil.
                    </p>
                  )}
                  {audio.voices.length > 1 && (
                    <p className="mt-1.5 text-[11px] text-sumi-500">
                      Choisissez celle qui vous paraît la plus naturelle.
                    </p>
                  )}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="voice-rate" className="field-label mb-0">
                      Vitesse
                    </label>
                    <span className="text-xs font-semibold text-sumi-200 tabular-nums">
                      ×{audio.rate.toFixed(2).replace('.', ',')}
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
                    className="w-full cursor-pointer accent-shu-500"
                    aria-valuetext={`Vitesse ${audio.rate.toFixed(2)}`}
                  />
                  <div className="mt-1 flex justify-between text-[10px] text-sumi-500">
                    <span>Plus lent</span>
                    <span>Plus rapide</span>
                  </div>
                </div>

                <div>
                  <p className="field-label">Tester</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {TEST_KANA.map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => speak(k)}
                        className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border border-white/10 bg-ink-800 font-jp text-lg text-white transition-all duration-150 hover:border-shu-400/50 hover:bg-ink-700 active:scale-95"
                        aria-label={`Écouter ${k}`}
                      >
                        {k}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => speak('こんにちは')}
                      className="btn btn-outline btn-sm h-9 font-jp"
                    >
                      こんにちは
                    </button>
                  </div>
                </div>

                {audio.voices.length > 0 && !hasNaturalVoice ? (
                  <p className="rounded-xl border border-gold-500/25 bg-gold-500/10 px-3 py-2 text-[11px] leading-relaxed text-gold-300">
                    Les voix disponibles sur cet appareil sont des voix système anciennes, souvent robotiques. Pour
                    une voix bien plus naturelle : ouvrez le site dans Microsoft Edge (voix neuronale « Nanami ») ou
                    ajoutez une voix japonaise dans Paramètres → Heure et langue → Langue et région.
                  </p>
                ) : (
                  <p className="rounded-xl bg-white/[0.03] px-3 py-2 text-[11px] leading-relaxed text-sumi-500">
                    Astuce : la vitesse par défaut est volontairement lente pour bien distinguer chaque son. Sur
                    Windows, Microsoft Edge propose la voix neuronale « Nanami », particulièrement naturelle.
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
