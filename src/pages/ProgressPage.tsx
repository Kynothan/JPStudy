import { useState } from 'react'
import { ALL_KANA, KANA_ROWS, SCRIPTS, SCRIPT_KANA } from '../data/kana'
import { WORDS, wordsOfScript } from '../data/words'
import { accuracyOf, masteryOf, type Mastery, type StatsMap } from '../lib/progress'
import { speak } from '../lib/audio'
import { useI18n } from '../i18n/I18nContext'
import { cx, MasteryDot } from '../components/ui'
import { ArrowRightIcon, ResetIcon, SpeakerIcon } from '../components/Icons'

interface Props {
  stats: StatsMap
  onReset: () => void
  onGoPractice: () => void
}

const TILE_STYLES: Record<Mastery, string> = {
  0: 'text-faint hover:bg-ink/[0.05]',
  1: 'bg-gold/[0.10] text-gold hover:bg-gold/[0.18]',
  2: 'bg-ai/[0.10] text-ai hover:bg-ai/[0.18]',
  3: 'bg-jade/[0.13] text-jade hover:bg-jade/[0.22]',
}

export function ProgressPage({ stats, onReset, onGoPractice }: Props) {
  const { t, lang } = useI18n()
  const [confirmReset, setConfirmReset] = useState(false)

  const totalKana = ALL_KANA.length
  const totalWords = WORDS.length
  const totalItems = totalKana + totalWords
  const discovered =
    ALL_KANA.filter((k) => (stats[k.id]?.seen ?? 0) > 0).length +
    WORDS.filter((w) => (stats[w.id]?.seen ?? 0) > 0).length
  const mastered =
    ALL_KANA.filter((k) => masteryOf(stats[k.id]) === 3).length +
    WORDS.filter((w) => masteryOf(stats[w.id]) === 3).length
  const totalAttempts =
    ALL_KANA.reduce((n, k) => n + (stats[k.id]?.seen ?? 0), 0) +
    WORDS.reduce((n, w) => n + (stats[w.id]?.seen ?? 0), 0)
  const totalCorrect =
    ALL_KANA.reduce((n, k) => n + (stats[k.id]?.correct ?? 0), 0) +
    WORDS.reduce((n, w) => n + (stats[w.id]?.correct ?? 0), 0)
  const globalAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null

  const weakItems = [
    ...ALL_KANA.map((k) => ({ id: k.id, kana: k.kana, romaji: k.romaji, meaning: '' })),
    ...WORDS.map((w) => ({
      id: w.id,
      kana: w.kana,
      romaji: w.romaji,
      meaning: t.practice.wordMeaningLine(w.emoji, lang === 'fr' ? w.fr : w.en),
    })),
  ]
  const weak = weakItems
    .flatMap((item) => {
      const st = stats[item.id]
      if (!st || st.seen < 1) return []
      const acc = Math.round((st.correct / st.seen) * 100)
      if (acc >= 80) return []
      return [{ ...item, accuracy: acc, seen: st.seen }]
    })
    .sort((a, b) => a.accuracy - b.accuracy || b.seen - a.seen || a.romaji.localeCompare(b.romaji))
    .slice(0, 8)

  const statCards: { label: string; value: string; sub: string }[] = [
    {
      label: t.progressPage.cards.discovered,
      value: `${discovered}`,
      sub: t.progressPage.cards.ofTotal(totalItems),
    },
    {
      label: t.progressPage.cards.mastered,
      value: `${mastered}`,
      sub: t.progressPage.cards.ofTotal(totalItems),
    },
    {
      label: t.progressPage.cards.accuracy,
      value: globalAccuracy === null ? '—' : `${globalAccuracy} %`,
      sub: t.progressPage.cards.accuracySub(totalCorrect, totalAttempts),
    },
    {
      label: t.progressPage.cards.answers,
      value: `${totalAttempts}`,
      sub: t.progressPage.cards.answersSub,
    },
  ]

  return (
    <div className="wrap py-9 sm:py-12">
      <header className="mb-8 max-w-2xl">
        <p className="label text-shu">{t.progressPage.eyebrow}</p>
        <h1 className="mt-3 font-serif text-[1.9rem] leading-tight font-semibold text-ink sm:text-[2.4rem]">
          {t.progressPage.title}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{t.progressPage.intro}</p>
      </header>

      <div className="tile-grid grid-cols-2 lg:grid-cols-4">
        {statCards.map((c) => (
          <div key={c.label} className="bg-surface p-4 sm:p-5">
            <p className="label text-faint">{c.label}</p>
            <p className="mt-2.5 font-serif text-[2rem] leading-none font-semibold text-ink tabular-nums">
              {c.value}
            </p>
            <p className="mt-2 text-xs text-faint">{c.sub}</p>
          </div>
        ))}
      </div>

      {totalAttempts === 0 && (
        <div className="mt-6 flex flex-col items-start gap-4 border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="font-serif text-base text-ink">{t.progressPage.empty.title}</p>
            <p className="mt-1 max-w-xl text-sm text-muted">{t.progressPage.empty.body}</p>
          </div>
          <button type="button" onClick={onGoPractice} className="btn btn-primary shrink-0">
            {t.progressPage.empty.cta}
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {SCRIPTS.map((s) => {
          const items = KANA_ROWS[s].flatMap((r) => r.items)
          const scriptMastered = items.filter((k) => masteryOf(stats[k.id]) === 3).length
          const scriptSeen = items.filter((k) => (stats[k.id]?.seen ?? 0) > 0).length
          const accent = s === 'hiragana' ? 'text-shu' : 'text-ai'
          const fill = s === 'hiragana' ? 'bg-shu' : 'bg-ai'
          const pct = Math.round((scriptMastered / items.length) * 100)
          return (
            <section key={s} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <span className={cx('font-serif text-3xl leading-none font-semibold', accent)}>
                    {SCRIPT_KANA[s]}
                  </span>
                  <div>
                    <h2 className="font-serif text-base leading-tight font-semibold text-ink">
                      {t.scripts[s].name}{' '}
                      <span className="font-jp text-xs font-normal text-faint">· {t.scripts[s].jp}</span>
                    </h2>
                    <p className="mt-1 text-xs text-faint">
                      {t.progressPage.scriptSeen(scriptSeen, scriptMastered, items.length)}
                    </p>
                  </div>
                </div>
                <span className={cx('font-serif text-2xl leading-none font-semibold tabular-nums', accent)}>
                  {pct}
                  <span className="text-sm font-normal">%</span>
                </span>
              </div>

              <div className="mt-4 h-[3px] overflow-hidden bg-ink/10">
                <div
                  className={cx('h-full transition-[width] duration-500', fill)}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="tile-grid mt-4 grid-cols-8 sm:grid-cols-10">
                {items.map((k) => {
                  const st = stats[k.id]
                  const level = masteryOf(st)
                  const acc = accuracyOf(st)
                  const statsText =
                    st && st.seen > 0 && acc !== null
                      ? t.progressPage.tileStats(st.correct, st.seen, acc)
                      : ''
                  const tip = t.progressPage.tileTitle(k.kana, k.romaji, t.mastery[level], statsText)
                  return (
                    <button
                      key={k.id}
                      type="button"
                      onClick={() => speak(k.kana)}
                      title={tip}
                      aria-label={t.progressPage.tileAria(k.kana, k.romaji, t.mastery[level])}
                      className={cx(
                        'grid aspect-square cursor-pointer place-items-center font-jp text-lg leading-none font-medium transition-colors duration-150 sm:text-xl',
                        TILE_STYLES[level],
                      )}
                    >
                      {k.kana}
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      {/* Mots : mêmes tuiles de maîtrise que les kana */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {SCRIPTS.map((sc) => {
          const items = wordsOfScript(sc)
          const wordMastered = items.filter((w) => masteryOf(stats[w.id]) === 3).length
          const wordSeen = items.filter((w) => (stats[w.id]?.seen ?? 0) > 0).length
          const accent = sc === 'hiragana' ? 'text-shu' : 'text-ai'
          const fill = sc === 'hiragana' ? 'bg-shu' : 'bg-ai'
          const pct = items.length > 0 ? Math.round((wordMastered / items.length) * 100) : 0
          return (
            <section key={sc} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <span className={cx('font-serif text-3xl leading-none font-semibold', accent)}>
                    {SCRIPT_KANA[sc]}
                  </span>
                  <div>
                    <h2 className="font-serif text-base leading-tight font-semibold text-ink">
                      {sc === 'hiragana' ? t.progressPage.wordsHiragana : t.progressPage.wordsKatakana}
                    </h2>
                    <p className="mt-1 text-xs text-faint">
                      {t.progressPage.scriptSeen(wordSeen, wordMastered, items.length)}
                    </p>
                  </div>
                </div>
                <span className={cx('font-serif text-2xl leading-none font-semibold tabular-nums', accent)}>
                  {pct}
                  <span className="text-sm font-normal">%</span>
                </span>
              </div>

              <div className="mt-4 h-[3px] overflow-hidden bg-ink/10">
                <div
                  className={cx('h-full transition-[width] duration-500', fill)}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="mt-4 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                {items.map((w) => {
                  const st = stats[w.id]
                  const level = masteryOf(st)
                  const acc = accuracyOf(st)
                  const statsText =
                    st && st.seen > 0 && acc !== null
                      ? t.progressPage.tileStats(st.correct, st.seen, acc)
                      : ''
                  const tip = t.progressPage.tileTitle(w.kana, w.romaji, t.mastery[level], statsText)
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => speak(w.kana)}
                      title={tip}
                      aria-label={t.progressPage.tileAria(w.kana, w.romaji, t.mastery[level])}
                      className={cx(
                        'grid min-h-11 cursor-pointer place-items-center rounded-[3px] px-1 py-1.5 font-jp leading-tight font-medium transition-colors duration-150',
                        w.kana.length > 3 ? 'text-[11px]' : w.kana.length > 2 ? 'text-[13px]' : 'text-base',
                        TILE_STYLES[level],
                      )}
                    >
                      {w.kana}
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
        <span className="label text-faint">{t.progressPage.legend}</span>
        {([0, 1, 2, 3] as Mastery[]).map((level) => (
          <span key={level} className="inline-flex items-center gap-2">
            <MasteryDot level={level} />
            {t.mastery[level]}
          </span>
        ))}
        <span className="ml-auto hidden text-faint sm:inline">{t.progressPage.clickHint}</span>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-semibold text-ink">{t.progressPage.weakTitle}</h2>
            {weak.length > 0 && (
              <button type="button" onClick={onGoPractice} className="btn btn-outline btn-sm">
                {t.progressPage.practice}
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          {weak.length === 0 ? (
            <p className="text-sm text-faint">
              {totalAttempts === 0
                ? t.progressPage.weakEmptyNoData
                : t.progressPage.weakEmptyGood}
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {weak.map(({ id, kana, romaji, meaning, accuracy, seen }) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => speak(kana)}
                    aria-label={t.voice.testAria(kana)}
                    title={t.voice.testAria(kana)}
                    className="group flex w-full cursor-pointer items-center gap-3 py-2.5 text-left transition-colors hover:bg-ink/[0.04]"
                  >
                    <span className="shrink-0 font-jp text-2xl leading-none text-ink">{kana}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm leading-snug font-medium break-words text-ink">
                        {romaji}
                        {meaning && <span className="ml-1.5 font-normal text-muted">{meaning}</span>}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-faint">
                        {t.progressPage.weakAnswers(seen)}
                      </span>
                    </span>
                    <span
                      className={cx(
                        'shrink-0 rounded-[3px] border px-1.5 py-0.5 text-[11px] font-medium tabular-nums',
                        accuracy < 50 ? 'border-shu/40 text-shu' : 'border-gold/40 text-gold',
                      )}
                    >
                      {accuracy} %
                    </span>
                    <span
                      aria-hidden="true"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-[3px] text-muted transition-colors group-hover:bg-ink group-hover:text-paper"
                    >
                      <SpeakerIcon className="h-4 w-4" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5">
          <h2 className="font-serif text-lg font-semibold text-ink">{t.progressPage.resetTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{t.progressPage.resetBody}</p>
          <div className="mt-4">
            {confirmReset ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onReset()
                    setConfirmReset(false)
                  }}
                  className="btn btn-danger"
                >
                  <ResetIcon className="h-4 w-4" />
                  {t.progressPage.resetConfirm}
                </button>
                <button type="button" onClick={() => setConfirmReset(false)} className="btn btn-ghost">
                  {t.progressPage.resetCancel}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                disabled={totalAttempts === 0}
                className="btn btn-outline"
              >
                <ResetIcon className="h-4 w-4" />
                {t.progressPage.resetButton}
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
