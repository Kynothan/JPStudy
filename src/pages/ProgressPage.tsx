import { useState } from 'react'
import { ALL_KANA, KANA_ROWS, SCRIPTS, SCRIPT_META, type Kana } from '../data/kana'
import {
  accuracyOf,
  MASTERY_LABELS,
  masteryOf,
  type Mastery,
  type StatsMap,
} from '../lib/progress'
import { speak } from '../lib/audio'
import { cx, MASTERY_TILE_STYLES, MasteryDot } from '../components/ui'
import { ArrowRightIcon, ResetIcon, SpeakerIcon } from '../components/Icons'

interface Props {
  stats: StatsMap
  onReset: () => void
  onQuiz: () => void
}

const MASTERY_ORDER: Mastery[] = [0, 1, 2, 3]

export function ProgressPage({ stats, onReset, onQuiz }: Props) {
  const [confirmReset, setConfirmReset] = useState(false)

  const totalKana = ALL_KANA.length
  const discovered = ALL_KANA.filter((k) => (stats[k.id]?.seen ?? 0) > 0).length
  const mastered = ALL_KANA.filter((k) => masteryOf(stats[k.id]) === 3).length
  const totalAttempts = ALL_KANA.reduce((n, k) => n + (stats[k.id]?.seen ?? 0), 0)
  const totalCorrect = ALL_KANA.reduce((n, k) => n + (stats[k.id]?.correct ?? 0), 0)
  const globalAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null

  const weak: { kana: Kana; accuracy: number; seen: number }[] = ALL_KANA.flatMap((k) => {
    const st = stats[k.id]
    if (!st || st.seen < 1) return []
    const acc = Math.round((st.correct / st.seen) * 100)
    if (acc >= 80) return []
    return [{ kana: k, accuracy: acc, seen: st.seen }]
  })
    .sort((a, b) => a.accuracy - b.accuracy || b.seen - a.seen || a.kana.romaji.localeCompare(b.kana.romaji))
    .slice(0, 8)

  const statCards: { label: string; value: string; sub: string }[] = [
    { label: 'Kana découverts', value: `${discovered}`, sub: `sur ${totalKana}` },
    { label: 'Kana maîtrisés', value: `${mastered}`, sub: `sur ${totalKana}` },
    {
      label: 'Précision',
      value: globalAccuracy === null ? '—' : `${globalAccuracy} %`,
      sub: `${totalCorrect} / ${totalAttempts} réponses`,
    },
    { label: 'Réponses données', value: `${totalAttempts}`, sub: 'quiz terminés ou en cours' },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-7">
        <p className="eyebrow text-shu-400">Progression · 進捗</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Votre parcours kana</h1>
        <p className="mt-2 max-w-2xl text-sm text-sumi-400">
          Les statistiques sont calculées à partir de vos réponses aux quiz et enregistrées uniquement dans ce
          navigateur.
        </p>
      </header>

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statCards.map((c) => (
          <div key={c.label} className="card p-4 sm:p-5">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-sumi-500 uppercase">{c.label}</p>
            <p className="mt-2 text-3xl font-extrabold tracking-tight text-white">{c.value}</p>
            <p className="mt-1 text-xs text-sumi-500">{c.sub}</p>
          </div>
        ))}
      </div>

      {totalAttempts === 0 && (
        <div className="card mb-5 flex flex-col items-start gap-4 border-shu-500/20 bg-gradient-to-r from-shu-500/10 to-transparent p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="text-sm font-semibold text-white">Aucune réponse enregistrée pour l'instant</p>
            <p className="mt-1 text-sm text-sumi-400">
              Lancez votre premier entraînement : les kana travaillés apparaîtront ici avec leur niveau de maîtrise.
            </p>
          </div>
          <button type="button" onClick={onQuiz} className="btn btn-primary shrink-0">
            Lancer un entraînement
            <ArrowRightIcon className="h-4.5 w-4.5" />
          </button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {SCRIPTS.map((s) => {
          const items = KANA_ROWS[s].flatMap((r) => r.items)
          const scriptMastered = items.filter((k) => masteryOf(stats[k.id]) === 3).length
          const scriptSeen = items.filter((k) => (stats[k.id]?.seen ?? 0) > 0).length
          const accent = s === 'hiragana' ? 'text-shu-400' : 'text-ai-400'
          const bar = s === 'hiragana' ? 'from-shu-500 to-gold-400' : 'from-ai-500 to-jade-400'
          return (
            <section key={s} className="card p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className={cx('font-jp text-3xl leading-none font-bold', accent)}>
                    {SCRIPT_META[s].kana}
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      {SCRIPT_META[s].name} <span className="font-normal text-sumi-500">· {SCRIPT_META[s].jp}</span>
                    </h2>
                    <p className="text-xs text-sumi-500">
                      {scriptSeen} découvert{scriptSeen > 1 ? 's' : ''} · {scriptMastered} maîtrisé
                      {scriptMastered > 1 ? 's' : ''} sur {items.length}
                    </p>
                  </div>
                </div>
                <span className={cx('text-lg font-bold', accent)}>
                  {Math.round((scriptMastered / items.length) * 100)} %
                </span>
              </div>

              <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className={cx('h-full rounded-full bg-gradient-to-r transition-all duration-500', bar)}
                  style={{ width: `${(scriptMastered / items.length) * 100}%` }}
                />
              </div>

              <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10 lg:grid-cols-12">
                {items.map((k) => {
                  const st = stats[k.id]
                  const level = masteryOf(st)
                  const acc = accuracyOf(st)
                  const tip =
                    `${k.kana} (${k.romaji}) — ${MASTERY_LABELS[level]}` +
                    (st && st.seen > 0 ? ` · ${st.correct}/${st.seen} réussites (${acc} %)` : '')
                  return (
                    <button
                      key={k.id}
                      type="button"
                      onClick={() => speak(k.kana)}
                      title={tip}
                      aria-label={`${tip}. Écouter`}
                      className={cx(
                        'grid aspect-square cursor-pointer place-items-center rounded-lg border font-jp text-lg leading-none font-medium transition-all duration-150 hover:-translate-y-0.5 hover:brightness-125',
                        MASTERY_TILE_STYLES[level],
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

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-sumi-500">
        <span className="font-semibold text-sumi-400">Légende :</span>
        {MASTERY_ORDER.map((level) => (
          <span key={level} className="inline-flex items-center gap-1.5">
            <MasteryDot level={level} />
            {MASTERY_LABELS[level]}
          </span>
        ))}
        <span className="ml-auto hidden sm:inline">Cliquez sur un kana pour l'écouter.</span>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-white">Kana à revoir en priorité</h2>
            {weak.length > 0 && (
              <button type="button" onClick={onQuiz} className="btn btn-outline btn-sm">
                S'entraîner
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          {weak.length === 0 ? (
            <p className="text-sm text-sumi-500">
              {totalAttempts === 0
                ? "Pas encore de données : vos kana fragiles s'afficheront après quelques quiz."
                : 'Aucun kana sous 80 % de réussite. Continuez comme ça !'}
            </p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {weak.map(({ kana, accuracy, seen }) => (
                <li key={kana.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-ink-800/60 px-3 py-2">
                  <span className="font-jp text-2xl leading-none text-white">{kana.kana}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white">{kana.romaji}</p>
                    <p className="text-[11px] text-sumi-500">
                      {seen} réponse{seen > 1 ? 's' : ''}
                    </p>
                  </div>
                  <span
                    className={cx(
                      'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                      accuracy < 50 ? 'bg-shu-500/15 text-shu-300' : 'bg-gold-500/15 text-gold-300',
                    )}
                  >
                    {accuracy} %
                  </span>
                  <button
                    type="button"
                    onClick={() => speak(kana.kana)}
                    className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full text-sumi-400 transition-colors hover:bg-white/[0.07] hover:text-white"
                    aria-label={`Écouter ${kana.kana}`}
                  >
                    <SpeakerIcon className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5">
          <h2 className="mb-3 text-sm font-semibold text-white">Réinitialiser</h2>
          <p className="text-sm leading-relaxed text-sumi-400">
            Efface toutes les statistiques enregistrées dans ce navigateur (kana découverts, précision, erreurs). Cette
            action est irréversible.
          </p>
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
                  Oui, tout effacer
                </button>
                <button type="button" onClick={() => setConfirmReset(false)} className="btn btn-ghost">
                  Annuler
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
                Réinitialiser ma progression
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
