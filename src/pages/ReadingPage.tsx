import { useEffect } from 'react'
import { READING_RULES } from '../data/reading'
import { speak, stopSpeaking } from '../lib/audio'
import { MacronText } from '../components/MacronText'
import { useI18n } from '../i18n/I18nContext'
import { SpeakerIcon } from '../components/Icons'

export function ReadingPage() {
  const { t, lang } = useI18n()

  useEffect(() => () => stopSpeaking(), [])

  return (
    <div className="wrap py-9 sm:py-12">
      <header className="mb-8 max-w-2xl">
        <p className="label text-shu">{t.reading.eyebrow}</p>
        <h1 className="mt-3 font-serif text-[1.9rem] leading-tight font-semibold text-ink sm:text-[2.4rem]">
          {t.reading.title}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{t.reading.intro}</p>
      </header>

      <div className="grid gap-5 lg:grid-cols-2">
        {READING_RULES.map((rule, index) => {
          const info = t.reading.rules[rule.id]
          return (
            <article key={rule.id} className="card flex flex-col">
              <div className="flex items-baseline gap-3 border-b border-line px-4 py-3 sm:px-5">
                <span className="font-serif text-sm text-shu">0{index + 1}</span>
                <h2 className="font-serif text-base leading-tight font-semibold text-ink sm:text-lg">
                  <MacronText text={info.title} />
                </h2>
              </div>
              <div className="flex flex-1 flex-col gap-4 px-4 py-4 sm:px-5">
                <p className="text-[13.5px] leading-relaxed text-muted">{info.body}</p>
                <ul className="mt-auto grid gap-2">
                  {rule.examples.map((ex) => (
                    <li key={ex.id}>
                      <button
                        type="button"
                        onClick={() => speak(ex.kana)}
                        aria-label={t.reading.examplesAria(ex.kana)}
                        title={t.reading.listenHint}
                        className="group flex w-full cursor-pointer items-center gap-3 rounded-[3px] border border-line bg-paper px-3 py-2.5 text-left transition-colors hover:border-ink"
                      >
                        <span className="font-jp text-xl leading-none text-ink">{ex.kana}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-serif text-sm leading-tight text-ink">
                            <MacronText text={ex.romaji} />
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] leading-tight text-faint">
                            {lang === 'fr' ? ex.fr : ex.en}
                          </span>
                        </span>
                        <SpeakerIcon className="h-4 w-4 shrink-0 text-faint transition-colors group-hover:text-shu" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
