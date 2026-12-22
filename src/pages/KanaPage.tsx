import { useState } from 'react'
import { KANA_ROWS, SCRIPTS, SCRIPT_META, type Kana, type KanaScript } from '../data/kana'
import { masteryOf, type StatsMap } from '../lib/progress'
import { speakSequence } from '../lib/audio'
import { cx, MasteryDot } from '../components/ui'
import { KanaDetail } from '../components/KanaDetail'
import { ArrowRightIcon, KeyboardIcon, PenIcon, SpeakerIcon } from '../components/Icons'

interface Props {
  stats: StatsMap
  onPractice: (kana: string) => void
  onQuiz: () => void
}

export function KanaPage({ stats, onPractice, onQuiz }: Props) {
  const [script, setScript] = useState<KanaScript>('hiragana')
  const [selected, setSelected] = useState<Kana | null>(null)

  const learnedByScript = (s: KanaScript) =>
    KANA_ROWS[s]
      .flatMap((r) => r.items)
      .filter((k) => (stats[k.id]?.seen ?? 0) > 0).length

  const totalKana = KANA_ROWS[script].flatMap((r) => r.items).length
  const accentText = script === 'hiragana' ? 'text-shu-400' : 'text-ai-400'
  const accentBorder = script === 'hiragana' ? 'hover:border-shu-500/40' : 'hover:border-ai-500/40'

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-32 right-0 h-80 w-80 rounded-full bg-shu-500/10 blur-3xl" />
        <div className="pointer-events-none absolute top-10 -left-24 h-64 w-64 rounded-full bg-ai-500/10 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14 sm:pb-10">
          <p className="eyebrow text-shu-400">Hiragana &amp; Katakana · ひらがな・カタカナ</p>
          <h1 className="mt-3 max-w-2xl text-3xl leading-[1.1] font-extrabold tracking-tight text-white sm:text-5xl">
            Maîtrisez les kana,{' '}
            <span className="bg-gradient-to-r from-shu-400 via-gold-400 to-ai-400 bg-clip-text text-transparent">
              un trait à la fois.
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-sumi-400 sm:text-base">
            Les 46 hiragana et les 46 katakana, réunis dans un tableau interactif : cliquez sur un kana pour
            l'écouter, découvrir l'ordre de ses traits et vous entraîner à l'écrire. Puis vérifiez vos acquis avec
            des quiz ciblés.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" onClick={onQuiz} className="btn btn-primary btn-lg">
              Lancer un entraînement
              <ArrowRightIcon className="h-4.5 w-4.5" />
            </button>
            <a href="#tableaux" className="btn btn-outline btn-lg">
              Explorer les tableaux
            </a>
          </div>

          <ul className="mt-6 flex flex-wrap gap-2 text-xs font-medium text-sumi-300">
            <li className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5">
              <SpeakerIcon className="h-3.5 w-3.5 text-shu-400" />
              Audio japonais
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5">
              <PenIcon className="h-3.5 w-3.5 text-gold-400" />
              Ordre des traits animé
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5">
              <KeyboardIcon className="h-3.5 w-3.5 text-ai-400" />
              Quiz par série
            </li>
          </ul>
        </div>
      </section>

      {/* Tableaux */}
      <section id="tableaux" className="mx-auto max-w-6xl scroll-mt-20 px-4 sm:px-6">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">Tableaux gojūon</h2>
            <p className="mt-1 text-sm text-sumi-400">
              {totalKana} kana · {learnedByScript(script)} déjà découverts.{' '}
              <span className="text-sumi-500">Cliquez sur un kana pour l'écouter et le détailler.</span>
            </p>
          </div>

          <div className="inline-flex w-fit rounded-2xl border border-white/10 bg-ink-850 p-1.5" role="tablist" aria-label="Choisir l'écriture">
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
                    'flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-all sm:px-4',
                    active
                      ? s === 'hiragana'
                        ? 'bg-shu-500/15 ring-1 ring-shu-500/40'
                        : 'bg-ai-500/15 ring-1 ring-ai-500/40'
                      : 'hover:bg-white/[0.04]',
                  )}
                >
                  <span
                    className={cx(
                      'font-jp text-2xl leading-none',
                      active ? (s === 'hiragana' ? 'text-shu-400' : 'text-ai-400') : 'text-sumi-500',
                    )}
                  >
                    {SCRIPT_META[s].kana}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-white">{SCRIPT_META[s].name}</span>
                    <span className="block text-[11px] whitespace-nowrap text-sumi-500">
                      {learnedByScript(s)}/{KANA_ROWS[s].flatMap((r) => r.items).length} vus
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {KANA_ROWS[script].map((row) => (
            <article key={row.id} className="card p-3.5 sm:p-4">
              <header className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                  <h3 className={cx('font-jp text-lg font-bold', accentText)}>{row.gojuon}</h3>
                  <span className="text-[11px] font-semibold tracking-[0.14em] text-sumi-500 uppercase">
                    {row.label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => speakSequence(row.items.map((k) => k.kana))}
                  className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-sumi-400 transition-colors hover:bg-white/[0.07] hover:text-white"
                  aria-label={`Écouter toute la série ${row.label}`}
                  title={`Écouter la série ${row.label}`}
                >
                  <SpeakerIcon className="h-4 w-4" />
                </button>
              </header>

              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {row.cells.map((k, i) =>
                  k ? (
                    <button
                      key={k.id}
                      type="button"
                      onClick={() => setSelected(k)}
                      className={cx(
                        'group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border border-white/[0.06] bg-ink-800/80 py-2.5 transition-all duration-150 hover:-translate-y-0.5 hover:bg-ink-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-shu-400 sm:py-3',
                        accentBorder,
                      )}
                      aria-label={`${k.kana} — ${k.romaji}`}
                    >
                      <MasteryDot level={masteryOf(stats[k.id])} className="absolute top-2 right-2" />
                      <span className="font-jp text-[1.65rem] leading-none font-medium text-white sm:text-[2rem]">
                        {k.kana}
                      </span>
                      <span className="mt-1.5 text-[11px] font-medium text-sumi-500 transition-colors group-hover:text-sumi-300">
                        {k.romaji}
                      </span>
                    </button>
                  ) : (
                    <div key={`empty-${row.id}-${i}`} aria-hidden="true" className="rounded-xl bg-white/[0.015]" />
                  ),
                )}
              </div>
            </article>
          ))}
        </div>

        <p className="mt-5 text-xs leading-relaxed text-sumi-500">
          Le point coloré en haut à droite de chaque case indique votre progression :{' '}
          <span className="text-sumi-400">gris</span> = à découvrir, <span className="text-gold-400">or</span> = en
          cours, <span className="text-ai-400">bleu</span> = en bonne voie,{' '}
          <span className="text-jade-400">vert</span> = maîtrisé.
        </p>
      </section>

      {selected && (
        <KanaDetail
          kana={selected}
          stat={stats[selected.id]}
          onClose={() => setSelected(null)}
          onPractice={onPractice}
        />
      )}
    </div>
  )
}
