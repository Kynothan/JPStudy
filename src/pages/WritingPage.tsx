import { useEffect, useState } from 'react'
import {
  KANA_BY_CHAR,
  KANA_ROWS,
  SCRIPTS,
  SCRIPT_META,
  rowOf,
  scriptOfChar,
  type KanaScript,
} from '../data/kana'
import { speak, useJaVoiceAvailable } from '../lib/audio'
import { StrokePlayer } from '../components/StrokePlayer'
import { WritingPad } from '../components/WritingPad'
import { cx } from '../components/ui'
import { ResetIcon, SpeakerIcon } from '../components/Icons'

interface Props {
  target: string | null
}

export function WritingPage({ target }: Props) {
  const initial = target && KANA_BY_CHAR[target] ? target : 'あ'
  const [script, setScript] = useState<KanaScript>(() => scriptOfChar(initial))
  const [selectedChar, setSelectedChar] = useState(initial)
  const [showGuide, setShowGuide] = useState(true)
  const [resetKey, setResetKey] = useState(0)
  const jaVoice = useJaVoiceAvailable()

  useEffect(() => {
    if (target && KANA_BY_CHAR[target]) {
      setSelectedChar(target)
      setScript(scriptOfChar(target))
      setResetKey((k) => k + 1)
    }
  }, [target])

  const kana = KANA_BY_CHAR[selectedChar] ?? KANA_BY_CHAR['あ']
  const row = rowOf(kana)
  const accentText = kana.script === 'hiragana' ? 'text-shu-400' : 'text-ai-400'
  const accentSelected = kana.script === 'hiragana' ? 'bg-shu-500 text-white shadow-lg shadow-shu-600/30' : 'bg-ai-500 text-white shadow-lg shadow-ai-600/30'

  const chooseScript = (s: KanaScript) => {
    setScript(s)
    if (s !== kana.script) {
      setSelectedChar(KANA_ROWS[s][0].items[0].kana)
      setResetKey((k) => k + 1)
    }
  }

  const chooseKana = (ch: string) => {
    if (ch === selectedChar) return
    setSelectedChar(ch)
    setResetKey((k) => k + 1)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-7">
        <p className="eyebrow text-shu-400">Écriture · 書き方</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Apprenez à tracer chaque kana
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-sumi-400">
          Choisissez un kana, observez l'ordre des traits, puis reproduisez-le dans la case. Le modèle en filigrane
          peut être masqué pour tester votre mémoire.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Zone de tracé */}
        <div className="card order-1 p-4 sm:p-5 lg:order-2 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className={cx('font-jp text-4xl leading-none font-medium', accentText)}>{kana.kana}</span>
              <div>
                <p className="text-sm font-semibold text-white">{kana.romaji}</p>
                <p className="text-xs text-sumi-500">
                  {SCRIPT_META[kana.script].name} · {row.gojuon} · {row.label}
                </p>
              </div>
            </div>
            <button type="button" onClick={() => speak(kana.kana)} className="btn btn-outline btn-sm">
              <SpeakerIcon className="h-4 w-4" />
              Écouter
            </button>
          </div>

          <WritingPad key={`${kana.kana}-${resetKey}`} kana={kana.kana} showGuide={showGuide} />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-sumi-300 select-none">
              <input
                type="checkbox"
                checked={showGuide}
                onChange={(e) => setShowGuide(e.target.checked)}
                className="h-4 w-4 accent-shu-500"
              />
              Afficher le modèle
            </label>
            <button type="button" onClick={() => setResetKey((k) => k + 1)} className="btn btn-ghost btn-sm">
              <ResetIcon className="h-4 w-4" />
              Effacer le tracé
            </button>
          </div>

          {!jaVoice && (
            <p className="mt-3 rounded-xl border border-gold-500/25 bg-gold-500/10 px-3 py-2 text-[11px] leading-relaxed text-gold-300">
              Aucune voix japonaise détectée sur cet appareil : le bouton « Écouter » peut rester muet.
            </p>
          )}
        </div>

        {/* Ordre des traits */}
        <div className="order-2 flex flex-col gap-5 lg:order-3 lg:col-span-3">
          <StrokePlayer
            kana={kana.kana}
            accent={kana.script === 'hiragana' ? 'shu' : 'ai'}
            autoPlay
            className="p-4"
          />
          <div className="card p-4 text-xs leading-relaxed text-sumi-400">
            <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-sumi-500 uppercase">Bon à savoir</p>
            <ul className="space-y-2">
              <li>• Un trait se trace toujours de haut en bas et de gauche à droite.</li>
              <li>• Les courbes se font en un seul geste, sans repasser sur le trait.</li>
              <li>• Chaque kana correspond à un son (sauf ん / ン, noté « n »).</li>
            </ul>
          </div>
        </div>

        {/* Sélecteur de kana */}
        <div className="card order-3 p-4 sm:p-5 lg:order-1 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-white">Choisir un kana</h2>
            <div className="inline-flex rounded-xl border border-white/10 bg-ink-900 p-1">
              {SCRIPTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => chooseScript(s)}
                  className={cx(
                    'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                    script === s
                      ? s === 'hiragana'
                        ? 'bg-shu-500/20 text-shu-300'
                        : 'bg-ai-500/20 text-ai-300'
                      : 'text-sumi-500 hover:text-sumi-300',
                  )}
                  aria-pressed={script === s}
                >
                  {SCRIPT_META[s].name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10 lg:grid-cols-8">
            {KANA_ROWS[script].flatMap((r) => r.items).map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => chooseKana(k.kana)}
                className={cx(
                  'aspect-square cursor-pointer rounded-lg font-jp text-lg leading-none font-medium transition-all duration-150 sm:text-xl',
                  k.kana === selectedChar
                    ? accentSelected
                    : 'bg-ink-800/70 text-sumi-300 hover:-translate-y-0.5 hover:bg-ink-700 hover:text-white',
                )}
                aria-label={`${k.kana} (${k.romaji})`}
                aria-pressed={k.kana === selectedChar}
                title={`${k.kana} — ${k.romaji}`}
              >
                {k.kana}
              </button>
            ))}
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-sumi-500">
            Astuce : commencez par la série des voyelles (あいうえお), puis ajoutez les séries K, S et T.
          </p>
        </div>
      </div>
    </div>
  )
}
