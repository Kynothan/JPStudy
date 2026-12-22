import { useEffect, useRef, useState } from 'react'
import {
  KANA_BY_CHAR,
  KANA_ROWS,
  SCRIPTS,
  SCRIPT_KANA,
  rowOf,
  scriptOfChar,
  type KanaScript,
} from '../data/kana'
import { getStrokes } from '../data/strokes'
import { speak, useJaVoiceAvailable } from '../lib/audio'
import { useI18n } from '../i18n/I18nContext'
import { StrokePlayer } from '../components/StrokePlayer'
import { WritingPad, type WritingPadHandle } from '../components/WritingPad'
import { cx } from '../components/ui'
import { ResetIcon, SpeakerIcon, TrashIcon } from '../components/Icons'

interface Props {
  target: string | null
}

export function WritingPage({ target }: Props) {
  const { t } = useI18n()
  const initial = target && KANA_BY_CHAR[target] ? target : 'あ'
  const [script, setScript] = useState<KanaScript>(() => scriptOfChar(initial))
  const [selectedChar, setSelectedChar] = useState(initial)
  const [showGuide, setShowGuide] = useState(true)
  const [strokeCount, setStrokeCount] = useState(0)
  const padRef = useRef<WritingPadHandle>(null)
  const jaVoice = useJaVoiceAvailable()

  useEffect(() => {
    if (target && KANA_BY_CHAR[target]) {
      setSelectedChar(target)
      setScript(scriptOfChar(target))
    }
  }, [target])

  const kana = KANA_BY_CHAR[selectedChar] ?? KANA_BY_CHAR['あ']
  const row = rowOf(kana)
  const accentText = kana.script === 'hiragana' ? 'text-shu' : 'text-ai'
  const selectedButton =
    kana.script === 'hiragana'
      ? 'bg-shu text-on-shu'
      : 'bg-ai text-on-shu'

  const chooseScript = (s: KanaScript) => {
    setScript(s)
    if (s !== kana.script) {
      setSelectedChar(KANA_ROWS[s][0].items[0].kana)
    }
  }

  const chooseKana = (ch: string) => {
    setSelectedChar(ch)
    // On entend le kana choisi (même s'il était déjà sélectionné)
    speak(ch)
  }

  return (
    <div className="wrap py-9 sm:py-12">
      <header className="mb-8 max-w-2xl">
        <p className="label text-shu">{t.writingPage.eyebrow}</p>
        <h1 className="mt-3 font-serif text-[1.9rem] leading-tight font-semibold text-ink sm:text-[2.4rem]">
          {t.writingPage.title}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{t.writingPage.intro}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Zone de tracé */}
        <div className="card order-1 p-4 sm:p-5 lg:order-2 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <span className={cx('font-serif text-[2.6rem] leading-none font-medium', accentText)}>
                {kana.kana}
              </span>
              <div>
                <p className="font-serif text-base leading-tight text-ink">{kana.romaji}</p>
                <p className="mt-1 text-xs text-faint">
                  {t.writingPage.infoLine(t.scripts[kana.script].name, row.gojuon, t.rows[row.id].label)}
                </p>
              </div>
            </div>
            <button type="button" onClick={() => speak(kana.kana)} className="btn btn-outline btn-sm">
              <SpeakerIcon className="h-4 w-4" />
              {t.common.listen}
            </button>
          </div>

          <WritingPad
            ref={padRef}
            kana={kana.kana}
            showGuide={showGuide}
            accent={kana.script === 'hiragana' ? 'shu' : 'ai'}
            onStrokesChange={setStrokeCount}
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-muted select-none hover:text-ink">
              <input
                type="checkbox"
                checked={showGuide}
                onChange={(e) => setShowGuide(e.target.checked)}
                className="h-4 w-4 accent-shu"
              />
              {t.writingPage.showGuide}
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => padRef.current?.undo()}
                disabled={strokeCount === 0}
                className="btn btn-outline btn-sm"
              >
                <ResetIcon className="h-3.5 w-3.5" />
                {t.writingPage.undoStroke}
              </button>
              <button
                type="button"
                onClick={() => padRef.current?.clear()}
                disabled={strokeCount === 0}
                className="btn btn-ghost btn-sm"
              >
                <TrashIcon className="h-3.5 w-3.5" />
                {t.writingPage.clearPad}
              </button>
            </div>
          </div>

          {!jaVoice && (
            <p className="mt-3 border border-gold/40 bg-gold/[0.08] px-3 py-2 text-[11px] leading-relaxed text-gold">
              {t.writingPage.noVoiceWarning}
            </p>
          )}
        </div>

        {/* Ordre des traits + conseils */}
        <div className="order-2 flex flex-col gap-6 lg:order-3 lg:col-span-3">
          <div className="card p-4">
            <StrokePlayer
              kana={kana.kana}
              accent={kana.script === 'hiragana' ? 'shu' : 'ai'}
              autoPlay
            />
          </div>
          <div className="card p-4">
            <p className="label mb-3 text-faint">{t.writingPage.tipsTitle}</p>
            <ol className="space-y-2.5 text-[13px] leading-relaxed text-muted">
              {t.writingPage.tips.map((tip, i) => (
                <li key={tip} className="flex gap-2.5">
                  <span className="font-serif text-faint">0{i + 1}</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Sélecteur de kana */}
        <div className="card order-3 self-start p-4 sm:p-5 lg:order-1 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-serif text-base font-semibold text-ink">{t.writingPage.pickerTitle}</h2>
            <div
              className="flex items-center rounded-[3px] border border-line"
              role="tablist"
              aria-label={t.writingPage.scriptTabsAria}
            >
              {SCRIPTS.map((s) => {
                const active = script === s
                return (
                  <button
                    key={s}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => chooseScript(s)}
                    className={cx(
                      'h-7 cursor-pointer px-2 text-[11px] font-semibold transition-colors',
                      active ? 'bg-ink text-paper' : 'text-muted hover:text-ink',
                    )}
                  >
                    {t.scripts[s].name}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="tile-grid grid-cols-7 min-[430px]:grid-cols-8 sm:grid-cols-10 lg:grid-cols-8">
            {KANA_ROWS[script]
              .flatMap((r) => r.items)
              .filter((k) => Boolean(getStrokes(k.kana)))
              .map((k) => {
              const active = k.kana === selectedChar
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => chooseKana(k.kana)}
                  aria-label={t.writingPage.kanaAria(k.kana, k.romaji)}
                  aria-pressed={active}
                  title={`${k.kana} — ${k.romaji}`}
                  className={cx(
                    'grid aspect-square cursor-pointer place-items-center font-jp text-lg leading-none transition-colors sm:text-xl',
                    active
                      ? selectedButton
                      : 'text-ink-soft hover:bg-ink hover:text-paper',
                  )}
                >
                  {k.kana}
                </button>
              )
            })}
          </div>

          <p className="mt-3.5 text-[12px] leading-relaxed text-faint">{t.writingPage.pickerTip}</p>

          <div className="mt-4 hidden items-center gap-2 border-t border-line pt-3 text-[11px] text-faint lg:flex">
            <span className="font-jp text-shu">{SCRIPT_KANA.hiragana}</span>
            <span>{t.scripts.hiragana.tagline}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
