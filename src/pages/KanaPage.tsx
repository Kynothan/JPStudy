import { useState } from 'react'
import { KANA_ROWS, SCRIPTS, SCRIPT_KANA, rowsOfGroup, type Kana, type KanaRow, type KanaScript } from '../data/kana'
import { masteryOf, type StatsMap } from '../lib/progress'
import { speak, speakSequence, stopSpeaking } from '../lib/audio'
import { useI18n } from '../i18n/I18nContext'
import { cx, MasteryDot } from '../components/ui'
import { MacronText } from '../components/MacronText'
import { KanaDetail } from '../components/KanaDetail'
import { ArrowDownIcon, ArrowRightIcon, HeartIcon, SpeakerIcon } from '../components/Icons'

interface Props {
  stats: StatsMap
  onPractice: (kana: string) => void
  onGoPractice: () => void
}

export function KanaPage({ stats, onPractice, onGoPractice }: Props) {
  const { t } = useI18n()
  const [script, setScript] = useState<KanaScript>('hiragana')
  const [selected, setSelected] = useState<Kana | null>(null)

  const learnedByScript = (s: KanaScript) =>
    KANA_ROWS[s]
      .flatMap((r) => r.items)
      .filter((k) => (stats[k.id]?.seen ?? 0) > 0).length

  const totalKana = KANA_ROWS[script].flatMap((r) => r.items).length
  const accentText = script === 'hiragana' ? 'text-shu' : 'text-ai'
  const hoverText = script === 'hiragana' ? 'group-hover:text-shu' : 'group-hover:text-ai'
  const vowelsH = KANA_ROWS.hiragana[0].items
  const vowelsK = KANA_ROWS.katakana[0].items

  const renderRow = (row: KanaRow) => {
    const multi = row.group === 'yoon'
    return (
      <article key={row.id} className="border-b border-line py-5">
        <header className="mb-3 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2.5">
            <h3
              className={cx(
                'font-serif font-semibold',
                multi ? 'text-base sm:text-[1.05rem]' : 'text-lg',
                accentText,
              )}
            >
              {row.gojuon}
            </h3>
            <span className="label text-faint">{t.rows[row.id].label}</span>
          </div>
          <button
            type="button"
            onClick={() => speakSequence(row.items.map((k) => k.kana))}
            aria-label={t.kanaPage.rowListenAria(t.rows[row.id].label)}
            title={t.kanaPage.rowListenTitle(t.rows[row.id].label)}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-[3px] text-muted transition-colors hover:bg-ink hover:text-paper"
          >
            <SpeakerIcon className="h-3.5 w-3.5" />
          </button>
        </header>

        <div className="tile-grid grid-cols-5">
          {row.cells.map((k, i) => {
            if (!k) return <div key={`empty-${row.id}-${i}`} aria-hidden="true" />
            const level = masteryOf(stats[k.id])
            return (
              <button
                key={k.id}
                type="button"
                onClick={() => {
                  speak(k.kana)
                  setSelected(k)
                }}
                aria-label={t.kanaPage.kanaAria(k.kana, k.romaji)}
                className="group relative flex cursor-pointer flex-col items-center justify-center gap-1.5 py-3.5 transition-colors hover:bg-ink/[0.05] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-shu sm:py-4"
              >
                {level > 0 && (
                  <MasteryDot level={level} label={t.mastery[level]} className="absolute top-2 right-2" />
                )}
                <span
                  className={cx(
                    'font-jp leading-none text-ink transition-colors',
                    multi ? 'text-[1.2rem] sm:text-[1.4rem]' : 'text-[1.75rem] sm:text-[2.05rem]',
                    hoverText,
                  )}
                >
                  {k.kana}
                </span>
                <span className="text-[11px] text-faint">{k.romaji}</span>
              </button>
            )
          })}
        </div>
      </article>
    )
  }

  return (
    <div>
      {/* Masthead */}
      <section className="border-b border-line">
        <div className="wrap grid gap-10 py-10 sm:py-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16">
          <div>
            <p className="label flex flex-wrap items-baseline gap-x-2 text-shu">
              {t.kanaPage.eyebrow}
              <span className="font-jp text-[11px] font-medium tracking-normal text-faint">
                {t.kanaPage.eyebrowJp}
              </span>
            </p>
            <h1 className="mt-5 font-serif text-[2.3rem] leading-[1.08] font-semibold tracking-[-0.01em] text-ink sm:text-[3.35rem]">
              {t.kanaPage.titleLead}
              <br />
              <span className="text-shu">{t.kanaPage.titleAccent}</span>
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted">{t.kanaPage.intro}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              <button type="button" onClick={onGoPractice} className="btn btn-primary">
                {t.kanaPage.ctaQuiz}
                <ArrowRightIcon className="h-4 w-4" />
              </button>
              <a
                href="#tableaux"
                className="group inline-flex items-center gap-2 text-sm font-medium text-ink underline decoration-line-strong underline-offset-[6px] transition-colors hover:decoration-shu"
              >
                {t.kanaPage.ctaTables}
                <ArrowDownIcon className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
              </a>
            </div>
            <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-muted">
              {[t.kanaPage.factAudio, t.kanaPage.factStrokes, t.kanaPage.factQuiz].map((fact, i) => (
                <li key={fact} className="flex items-center gap-2">
                  <span
                    className={cx('h-1 w-1 rounded-full', i === 0 ? 'bg-shu' : i === 1 ? 'bg-gold' : 'bg-ai')}
                  />
                  {fact}
                </li>
              ))}
            </ul>
          </div>

          {/* Spécimen : les cinq voyelles */}
          <div className="card">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <span className="label text-faint">{t.kanaPage.specimenLabel}</span>
              <span className="font-serif text-xs text-faint">あ〜お</span>
            </div>
            <div className="px-4 pt-4 pb-4 sm:px-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-serif text-lg text-ink">{t.kanaPage.specimenTitle}</h2>
                <span className="text-[11px] text-faint">{t.kanaPage.specimenHint}</span>
              </div>
              <div className="tile-grid mt-4 grid-cols-5">
                {vowelsH.map((k, i) => {
                  const kk = vowelsK[i]
                  return (
                    <div key={k.id} className="flex flex-col items-center gap-1.5 px-1 py-4">
                      <button
                        type="button"
                        onClick={() => speak(k.kana)}
                        aria-label={`${k.kana} — ${k.romaji}`}
                        className="cursor-pointer font-serif text-[1.9rem] leading-none text-ink transition-colors hover:text-shu sm:text-[2.35rem]"
                      >
                        {k.kana}
                      </button>
                      <button
                        type="button"
                        onClick={() => speak(kk.kana)}
                        aria-label={`${kk.kana} — ${kk.romaji}`}
                        className="cursor-pointer font-jp text-lg leading-none text-muted transition-colors hover:text-ai sm:text-xl"
                      >
                        {kk.kana}
                      </button>
                      <span className="mt-0.5 text-[10px] tracking-wider text-faint uppercase">{k.romaji}</span>
                    </div>
                  )
                })}
              </div>
              <div className="mt-3 flex justify-between text-[11px] text-faint">
                <span>
                  <span className="font-serif text-shu">あ</span> {t.scripts.hiragana.name}
                </span>
                <span>
                  <span className="font-jp text-ai">ア</span> {t.scripts.katakana.name}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Petit bloc : site gratuit, soutien possible sur Ko-fi */}
      <section className="border-b border-line">
        <div className="wrap py-6 sm:py-7">
          <div className="flex flex-col gap-4 border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6">
            <div className="flex items-start gap-3">
              <a
                href="https://ko-fi.com/kynothan"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.kanaPage.supportCta}
                title={t.kanaPage.supportCta}
                className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-[3px] border border-shu/40 bg-shu/[0.07] text-shu transition-colors hover:bg-shu hover:text-on-shu"
              >
                <HeartIcon className="h-4 w-4" />
              </a>
              <div>
                <h2 className="font-serif text-base leading-tight font-semibold text-ink sm:text-lg">
                  {t.kanaPage.supportTitle}
                </h2>
                <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-muted">{t.kanaPage.supportBody}</p>
              </div>
            </div>
            <a
              href="https://ko-fi.com/kynothan"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit shrink-0 items-center gap-2 rounded-[3px] border border-shu/50 bg-shu/[0.08] px-4 py-2.5 text-sm font-semibold text-shu transition-colors hover:bg-shu hover:text-on-shu"
            >
              <HeartIcon className="h-4 w-4" />
              {t.kanaPage.supportCta}
            </a>
          </div>
        </div>
      </section>

      {/* Hiragana ou katakana ? — petit explicatif avant les tableaux */}
      <section className="border-b border-line">
        <div className="wrap py-8 sm:py-10">
          <div className="card">
            <div className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-2.5 sm:px-5">
              <span className="label text-faint">{t.kanaPage.scriptsLabel}</span>
              <span className="font-jp text-xs text-faint">ひらがな・カタカナ</span>
            </div>
            <div className="grid gap-px bg-line sm:grid-cols-2">
              {(['hiragana', 'katakana'] as const).map((s) => (
                <div key={s} className="flex gap-4 bg-surface px-4 py-4 sm:px-5">
                  <span
                    className={cx(
                      'mt-0.5 shrink-0 font-serif text-4xl leading-none',
                      s === 'hiragana' ? 'text-shu' : 'text-ai',
                    )}
                    aria-hidden="true"
                  >
                    {SCRIPT_KANA[s]}
                  </span>
                  <div>
                    <h2 className="font-serif text-base leading-tight font-semibold text-ink">
                      {t.scripts[s].name}{' '}
                      <span className="font-jp text-xs font-medium text-faint">{t.scripts[s].jp}</span>
                    </h2>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{t.kanaPage.scriptNotes[s]}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="border-t border-line px-4 py-3 text-[12px] leading-relaxed text-faint sm:px-5">
              {t.kanaPage.scriptsNote}
            </p>
          </div>
        </div>
      </section>

      {/* Tableaux gojūon */}
      <section id="tableaux" className="wrap scroll-mt-24 py-10 sm:py-14">
        <div className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-[1.7rem] leading-tight font-semibold text-ink sm:text-[2rem]">
              <MacronText text={t.kanaPage.tablesTitle} />
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              {t.kanaPage.tablesSummary(totalKana, learnedByScript(script))}{' '}
              <span className="text-faint">{t.kanaPage.tablesHint}</span>
            </p>
          </div>

          <div
            className="flex w-fit items-stretch rounded-[3px] border border-line"
            role="tablist"
            aria-label={t.kanaPage.scriptTabAria}
          >
            {SCRIPTS.map((s) => {
              const active = script === s
              return (
                <button
                  key={s}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setScript(s)}
                  className={cx(
                    'flex cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left transition-colors',
                    active ? 'bg-ink text-paper' : 'text-muted hover:text-ink',
                  )}
                >
                  <span
                    className={cx(
                      'font-jp text-xl leading-none',
                      active ? 'text-paper' : s === 'hiragana' ? 'text-shu' : 'text-ai',
                    )}
                  >
                    {SCRIPT_KANA[s]}
                  </span>
                  <span>
                    <span className="block text-[13px] leading-tight font-semibold">{t.scripts[s].name}</span>
                    <span
                      className={cx(
                        'block text-[10px] leading-tight tabular-nums',
                        active ? 'text-paper/70' : 'text-faint',
                      )}
                    >
                      {t.kanaPage.seenCount(learnedByScript(s), KANA_ROWS[s].flatMap((r) => r.items).length)}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid gap-x-10 md:grid-cols-2">
          {rowsOfGroup(script, 'base').map(renderRow)}
        </div>

        {/* Sons voisés (dakuten / handakuten) */}
        <div className="mt-8 border-t border-line pt-8 sm:mt-10 sm:pt-10">
          <div className="border-b border-line pb-3">
            <h2 className="font-serif text-[1.35rem] leading-tight font-semibold text-ink sm:text-[1.55rem]">
              {t.kanaPage.voicedTitle}
            </h2>
            <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted">{t.kanaPage.voicedNote}</p>
          </div>
          <div className="grid gap-x-10 md:grid-cols-2">
            {rowsOfGroup(script, 'voiced').map(renderRow)}
          </div>
        </div>

        {/* Combinaisons (yōon) */}
        <div className="mt-8 border-t border-line pt-8 sm:pt-10">
          <div className="border-b border-line pb-3">
            <h2 className="font-serif text-[1.35rem] leading-tight font-semibold text-ink sm:text-[1.55rem]">
              <MacronText text={t.kanaPage.yoonTitle} />
            </h2>
            <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted">{t.kanaPage.yoonNote}</p>
          </div>
          <div className="grid gap-x-10 md:grid-cols-2">
            {rowsOfGroup(script, 'yoon').map(renderRow)}
          </div>
        </div>

        <p className="mt-5 max-w-2xl text-xs leading-relaxed text-faint">{t.kanaPage.legendNote}</p>
      </section>

      {selected && (
        <KanaDetail
          kana={selected}
          stat={stats[selected.id]}
          onClose={() => {
            stopSpeaking()
            setSelected(null)
          }}
          onPractice={onPractice}
        />
      )}
    </div>
  )
}
