import { useEffect, useMemo, useRef, useState } from 'react'
import {
  KANA_ROWS,
  ROW_IDS,
  type Kana,
  type RowId,
} from '../data/kana'
import {
  buildQuestions,
  getPool,
  modeInfo,
  QUIZ_MODES,
  type Question,
  type QuizConfig,
  type QuizModeSetting,
  type QuizScriptSetting,
} from '../lib/quiz'
import { speak, stopSpeaking, useJaVoiceAvailable } from '../lib/audio'
import { cx } from '../components/ui'
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronRightIcon,
  KeyboardIcon,
  SpeakerIcon,
  XIcon,
} from '../components/Icons'

interface Props {
  onStats: (kanaId: string, correct: boolean) => void
}

interface Answer {
  question: Question
  chosen: Kana
  correct: boolean
}

interface Session {
  config: QuizConfig
  list: Kana[] | undefined
  label: string
  questions: Question[]
}

type Stage = 'config' | 'playing' | 'done'

const DEFAULT_CONFIG: QuizConfig = {
  script: 'hiragana',
  rows: ROW_IDS,
  mode: 'mix',
  count: 10,
}

const SCRIPT_CHOICES: { id: QuizScriptSetting; label: string; kana: string }[] = [
  { id: 'hiragana', label: 'Hiragana', kana: 'あ' },
  { id: 'katakana', label: 'Katakana', kana: 'ア' },
  { id: 'both', label: 'Les deux', kana: 'あア' },
]

const COUNT_CHOICES = [10, 20, 30]

const MODE_CHOICES: { id: QuizModeSetting; label: string; hint: string }[] = [
  { id: 'mix', label: 'Mix', hint: 'Les trois modes en alternance' },
  ...QUIZ_MODES.map((m) => ({ id: m.id as QuizModeSetting, label: m.label, hint: m.hint })),
]

export function QuizPage({ onStats }: Props) {
  const [config, setConfig] = useState<QuizConfig>(DEFAULT_CONFIG)
  const [stage, setStage] = useState<Stage>('config')
  const [session, setSession] = useState<Session | null>(null)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<Kana | null>(null)
  const [answers, setAnswers] = useState<Answer[]>([])
  const lockedRef = useRef(false)
  const timerRef = useRef<number | null>(null)
  const jaVoice = useJaVoiceAvailable()

  const pool = useMemo(() => getPool(config), [config])
  const question = stage === 'playing' && session ? session.questions[index] : undefined

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
      stopSpeaking()
    }
  }, [])

  // Audio automatique en mode écoute
  useEffect(() => {
    if (stage !== 'playing' || !question) return
    if (question.mode === 'listen-to-kana') {
      const t = window.setTimeout(() => speak(question.target.kana), 220)
      return () => window.clearTimeout(t)
    }
  }, [stage, question])

  const start = (cfg: QuizConfig, list?: Kana[], label = '') => {
    const questions = buildQuestions(cfg, list)
    if (questions.length === 0) return
    clearTimer()
    stopSpeaking()
    lockedRef.current = false
    setSession({ config: cfg, list, label, questions })
    setIndex(0)
    setSelected(null)
    setAnswers([])
    setStage('playing')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const advance = () => {
    if (!session) return
    if (index + 1 >= session.questions.length) {
      lockedRef.current = false
      setStage('done')
      return
    }
    lockedRef.current = false
    setSelected(null)
    setIndex(index + 1)
  }

  const next = () => {
    clearTimer()
    advance()
  }

  const select = (option: Kana) => {
    if (stage !== 'playing' || !question || lockedRef.current) return
    lockedRef.current = true
    const correct = option.kana === question.target.kana
    setSelected(option)
    setAnswers((prev) => [...prev, { question, chosen: option, correct }])
    onStats(question.target.id, correct)
    clearTimer()
    timerRef.current = window.setTimeout(advance, correct ? 950 : 1900)
  }

  const quit = () => {
    clearTimer()
    stopSpeaking()
    lockedRef.current = false
    setStage('config')
    setSession(null)
    setSelected(null)
    setAnswers([])
    setIndex(0)
  }

  // Raccourcis clavier : 1–4 pour répondre, Entrée / Espace pour continuer
  useEffect(() => {
    if (stage !== 'playing' || !question) return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (!lockedRef.current) {
        if (['1', '2', '3', '4'].includes(e.key)) {
          const opt = question.options[Number(e.key) - 1]
          if (opt) {
            e.preventDefault()
            select(opt)
          }
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  /* ------------------------------- CONFIG ------------------------------- */

  if (stage === 'config') {
    const allRowsSelected = config.rows.length === ROW_IDS.length
    const listenPossible = config.mode === 'mix' || config.mode === 'listen-to-kana'

    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <header className="mb-7">
          <p className="eyebrow text-shu-400">Entraînement · 練習</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Testez vos kana</h1>
          <p className="mt-2 max-w-2xl text-sm text-sumi-400">
            Choisissez les séries et le type de questions. Chaque réponse alimente votre suivi de progression.
          </p>
        </header>

        <div className="space-y-4">
          <section className="card p-5 sm:p-6">
            <span className="field-label">1 · Écriture</span>
            <div className="grid grid-cols-3 gap-2">
              {SCRIPT_CHOICES.map((c) => {
                const active = config.script === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, script: c.id }))}
                    aria-pressed={active}
                    className={cx(
                      'cursor-pointer rounded-xl border px-2 py-3.5 text-center transition-all duration-150',
                      active
                        ? 'border-shu-500/50 bg-shu-500/10'
                        : 'border-white/[0.08] bg-ink-800/60 hover:border-white/20 hover:bg-ink-800',
                    )}
                  >
                    <span
                      className={cx(
                        'block font-jp leading-none font-medium',
                        c.kana.length > 1 ? 'text-2xl' : 'text-3xl',
                        active ? 'text-shu-300' : 'text-sumi-300',
                      )}
                    >
                      {c.kana}
                    </span>
                    <span className="mt-2.5 block text-xs font-semibold text-white">{c.label}</span>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="field-label mb-0">2 · Séries à réviser</span>
              <button
                type="button"
                onClick={() =>
                  setConfig((prev) => ({
                    ...prev,
                    rows: prev.rows.length === ROW_IDS.length ? [] : [...ROW_IDS],
                  }))
                }
                className="cursor-pointer text-xs font-medium text-shu-400 transition-colors hover:text-shu-300"
              >
                {allRowsSelected ? 'Tout désélectionner' : 'Tout sélectionner'}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {KANA_ROWS.hiragana.map((row) => {
                const active = config.rows.includes(row.id)
                return (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        rows: prev.rows.includes(row.id)
                          ? prev.rows.filter((r: RowId) => r !== row.id)
                          : [...prev.rows, row.id],
                      }))
                    }
                    aria-pressed={active}
                    className={cx(
                      'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-150',
                      active
                        ? 'border-shu-500/50 bg-shu-500/15 text-white'
                        : 'border-white/10 bg-ink-800/60 text-sumi-400 hover:border-white/25 hover:text-sumi-200',
                    )}
                  >
                    {row.short}
                    {row.short !== row.gojuon && (
                      <span className={cx('font-jp', active ? 'text-shu-300' : 'text-sumi-500')}>{row.gojuon}</span>
                    )}
                  </button>
                )
              })}
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <span className="field-label">3 · Type de questions</span>
            <div className="grid gap-2 sm:grid-cols-2">
              {MODE_CHOICES.map((m) => {
                const active = config.mode === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, mode: m.id }))}
                    aria-pressed={active}
                    className={cx(
                      'cursor-pointer rounded-xl border px-4 py-3 text-left transition-all duration-150',
                      active
                        ? 'border-shu-500/50 bg-shu-500/10'
                        : 'border-white/[0.08] bg-ink-800/60 hover:border-white/20 hover:bg-ink-800',
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className={cx('text-sm font-semibold', active ? 'text-white' : 'text-sumi-200')}>
                        {m.label}
                      </span>
                      {active && <CheckIcon className="h-4 w-4 text-shu-400" />}
                    </span>
                    <span className="mt-1 block text-[11px] leading-snug text-sumi-500">{m.hint}</span>
                  </button>
                )
              })}
            </div>
            {listenPossible && !jaVoice && (
              <p className="mt-3 rounded-xl border border-gold-500/25 bg-gold-500/10 px-3 py-2 text-[11px] leading-relaxed text-gold-300">
                Aucune voix japonaise détectée sur cet appareil : le mode « Écoute » risque d'être muet. Vous pouvez
                installer une voix japonaise dans les paramètres linguistiques du système.
              </p>
            )}
          </section>

          <section className="card p-5 sm:p-6">
            <span className="field-label">4 · Nombre de questions</span>
            <div className="flex flex-wrap gap-2">
              {COUNT_CHOICES.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, count: n }))}
                  aria-pressed={config.count === n}
                  className={cx(
                    'min-w-[4.5rem] cursor-pointer rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-150',
                    config.count === n
                      ? 'border-shu-500/50 bg-shu-500/15 text-white'
                      : 'border-white/[0.08] bg-ink-800/60 text-sumi-400 hover:border-white/20 hover:text-sumi-200',
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </section>

          <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-sm font-semibold text-white">
                {pool.length} kana sélectionné{pool.length > 1 ? 's' : ''} · {config.count} questions
              </p>
              <p className="mt-0.5 text-xs text-sumi-500">
                {pool.length === 0
                  ? 'Sélectionnez au moins une série pour commencer.'
                  : 'Bon courage ! Chaque réponse est enregistrée localement.'}
              </p>
            </div>
            <button
              type="button"
              disabled={pool.length === 0}
              onClick={() => start(config)}
              className="btn btn-primary btn-lg shrink-0"
            >
              Lancer le quiz
              <ArrowRightIcon className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  /* ------------------------------- JOUER ------------------------------- */

  if (stage === 'playing' && session && question) {
    const total = session.questions.length
    const correctSoFar = answers.filter((a) => a.correct).length
    const info = modeInfo(question.mode)
    const answered = selected !== null
    const wasCorrect = selected !== null && selected.kana === question.target.kana

    return (
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="mb-3 flex items-center justify-between gap-3 text-sm">
          <button type="button" onClick={quit} className="btn btn-ghost btn-sm">
            ← Quitter
          </button>
          <span className="text-sumi-400">
            Question {index + 1} / {total}
            {session.label && <span className="ml-2 hidden text-shu-300 sm:inline">· {session.label}</span>}
          </span>
          <span className="font-semibold text-white">Score {correctSoFar}</span>
        </div>

        <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-shu-500 to-gold-400 transition-all duration-300"
            style={{ width: `${(index / total) * 100}%` }}
          />
        </div>

        <div className="card p-5 sm:p-8">
          <div className="text-center">
            <p className="eyebrow text-shu-400">{info.label}</p>
            <p className="mt-1.5 text-sm text-sumi-400">{info.prompt}</p>

            <div className="flex min-h-40 items-center justify-center py-6">
              {question.mode === 'kana-to-romaji' && (
                <span className="font-jp text-[6rem] leading-none font-medium text-white drop-shadow-[0_10px_40px_rgba(255,90,69,0.2)] sm:text-[7.5rem]">
                  {question.target.kana}
                </span>
              )}
              {question.mode === 'romaji-to-kana' && (
                <span className="text-5xl font-bold tracking-tight text-white sm:text-6xl">{question.target.romaji}</span>
              )}
              {question.mode === 'listen-to-kana' && (
                <button
                  type="button"
                  onClick={() => speak(question.target.kana)}
                  className="grid h-28 w-28 cursor-pointer place-items-center rounded-full bg-shu-500/15 text-shu-400 ring-1 ring-shu-500/40 transition-all duration-150 hover:scale-105 hover:bg-shu-500/25 active:scale-95"
                  aria-label="Écouter le son"
                  title="Écouter"
                >
                  <SpeakerIcon className="h-12 w-12" />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {question.options.map((opt, i) => {
              const isTarget = opt.kana === question.target.kana
              const isChosen = selected?.kana === opt.kana
              const state = !answered ? 'idle' : isTarget ? 'correct' : isChosen ? 'wrong' : 'dim'
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={answered}
                  onClick={() => select(opt)}
                  className={cx(
                    'relative flex min-h-[4.4rem] items-center justify-center rounded-2xl border px-4 py-3 transition-all duration-150',
                    state === 'idle' &&
                      'cursor-pointer border-white/10 bg-ink-800 hover:-translate-y-0.5 hover:border-shu-500/50 hover:bg-ink-700',
                    state === 'correct' && 'border-jade-400/70 bg-jade-500/15',
                    state === 'wrong' && 'border-shu-500/70 bg-shu-500/15',
                    state === 'dim' && 'border-white/5 bg-ink-800/40 opacity-40',
                    answered && 'cursor-default',
                  )}
                >
                  <span className="absolute top-2 left-2.5 text-[10px] font-semibold text-sumi-500">{i + 1}</span>
                  {question.mode === 'kana-to-romaji' ? (
                    <span className="text-xl font-bold text-white sm:text-2xl">{opt.romaji}</span>
                  ) : (
                    <span className="font-jp text-4xl leading-none font-medium text-white">{opt.kana}</span>
                  )}
                  {state === 'correct' && <CheckIcon className="absolute top-2.5 right-2.5 h-4 w-4 text-jade-400" />}
                  {state === 'wrong' && <XIcon className="absolute top-2.5 right-2.5 h-4 w-4 text-shu-400" />}
                </button>
              )
            })}
          </div>

          {answered && (
            <div
              className={cx(
                'animate-fade-in mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3',
                wasCorrect ? 'bg-jade-500/10' : 'bg-shu-500/10',
              )}
            >
              <div className={cx('flex items-center gap-2 text-sm font-medium', wasCorrect ? 'text-jade-300' : 'text-shu-300')}>
                {wasCorrect ? <CheckIcon className="h-5 w-5 shrink-0" /> : <XIcon className="h-5 w-5 shrink-0" />}
                {wasCorrect ? (
                  <span>Bonne réponse !</span>
                ) : (
                  <span className="flex flex-wrap items-center gap-1.5">
                    La bonne réponse était
                    {question.mode === 'kana-to-romaji' ? (
                      <strong className="font-bold text-white">{question.target.romaji}</strong>
                    ) : (
                      <>
                        <strong className="font-jp text-base font-bold text-white">{question.target.kana}</strong>
                        <span className="text-white/70">({question.target.romaji})</span>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => speak(question.target.kana)}
                      className="grid h-7 w-7 cursor-pointer place-items-center rounded-full transition-colors hover:bg-white/10"
                      aria-label="Écouter la bonne réponse"
                    >
                      <SpeakerIcon className="h-4 w-4" />
                    </button>
                  </span>
                )}
              </div>
              <button type="button" onClick={next} className="btn btn-ghost btn-sm text-white">
                Suivant
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-sumi-500">
          <KeyboardIcon className="h-3.5 w-3.5" />
          Astuce : touches 1–4 pour répondre, Entrée pour continuer.
        </p>
      </div>
    )
  }

  /* ------------------------------- TERMINÉ ------------------------------- */

  if (stage === 'done' && session) {
    const total = answers.length
    const score = answers.filter((a) => a.correct).length
    const pct = total > 0 ? Math.round((score / total) * 100) : 0
    const mistakes = answers.filter((a) => !a.correct)

    const uniqueMistakes: Kana[] = []
    const seenIds = new Set<string>()
    for (const m of mistakes) {
      if (!seenIds.has(m.question.target.id)) {
        seenIds.add(m.question.target.id)
        uniqueMistakes.push(m.question.target)
      }
    }

    const message =
      pct === 100
        ? 'Parfait, aucun faux pas ! 完璧'
        : pct >= 80
          ? 'Excellent travail !'
          : pct >= 60
            ? 'Bien joué, ça progresse !'
            : "C'est en pratiquant que ça rentre."

    const reviewCount = Math.min(session.config.count, Math.max(uniqueMistakes.length * 2, 4))

    return (
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="card overflow-hidden">
          <div className="border-b border-white/[0.06] bg-gradient-to-b from-shu-500/10 to-transparent px-6 py-8 text-center">
            <p className="eyebrow text-shu-400">Session terminée</p>
            <p className="mt-3 text-6xl font-extrabold tracking-tight text-white">
              {pct}
              <span className="text-2xl text-sumi-400"> %</span>
            </p>
            <p className="mt-2 text-base font-semibold text-white">{message}</p>
            <div className="mt-5 flex justify-center gap-3">
              <div className="rounded-xl border border-white/[0.07] bg-ink-900/60 px-5 py-2.5">
                <p className="text-lg font-bold text-white">
                  {score}/{total}
                </p>
                <p className="text-[10px] font-semibold tracking-wider text-sumi-500 uppercase">Bonnes réponses</p>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-ink-900/60 px-5 py-2.5">
                <p className="text-lg font-bold text-white">{total - score}</p>
                <p className="text-[10px] font-semibold tracking-wider text-sumi-500 uppercase">Erreurs</p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            {mistakes.length === 0 ? (
              <p className="rounded-xl bg-jade-500/10 px-4 py-3 text-center text-sm text-jade-300">
                Aucune erreur à revoir. Changez de mode ou augmentez le nombre de questions pour corser le tout !
              </p>
            ) : (
              <>
                <h2 className="mb-3 text-sm font-semibold text-white">
                  À revoir <span className="font-normal text-sumi-500">({uniqueMistakes.length} kana)</span>
                </h2>
                <ul className="max-h-80 space-y-2 overflow-y-auto pr-1">
                  {mistakes.map((m, i) => (
                    <li
                      key={`${m.question.key}-${i}`}
                      className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-ink-800/60 px-3 py-2.5"
                    >
                      <span className="font-jp text-2xl leading-none text-white">{m.question.target.kana}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-white">{m.question.target.romaji}</p>
                        <p className="truncate text-[11px] text-sumi-500">
                          Vous avez répondu «{' '}
                          {m.question.mode === 'kana-to-romaji' ? m.chosen.romaji : m.chosen.kana} »
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speak(m.question.target.kana)}
                        className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full text-sumi-400 transition-colors hover:bg-white/[0.07] hover:text-white"
                        aria-label={`Écouter ${m.question.target.kana}`}
                      >
                        <SpeakerIcon className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <div className="mt-6 flex flex-wrap gap-2.5">
              {mistakes.length > 0 && (
                <button
                  type="button"
                  onClick={() => start(session.config, uniqueMistakes, 'Révision des erreurs')}
                  className="btn btn-primary flex-1"
                >
                  Réviser mes erreurs ({reviewCount})
                </button>
              )}
              <button
                type="button"
                onClick={() => start(session.config, session.list, session.label)}
                className="btn btn-outline flex-1"
              >
                Rejouer
              </button>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking()
                  setStage('config')
                  setSession(null)
                }}
                className="btn btn-ghost flex-1"
              >
                Nouvelle session
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return null
}
