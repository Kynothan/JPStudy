import { useEffect, useMemo, useRef, useState } from 'react'
import { KANA_ROWS, ROW_IDS, SCRIPT_KANA, type Kana, type RowId } from '../data/kana'
import {
  buildQuestions,
  getPool,
  QUIZ_MODE_SETTINGS,
  type Question,
  type QuizConfig,
  type QuizScriptSetting,
} from '../lib/quiz'
import { speak, stopSpeaking, useJaVoiceAvailable } from '../lib/audio'
import { useI18n } from '../i18n/I18nContext'
import { cx } from '../components/ui'
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  KeyboardIcon,
  SpeakerIcon,
  XIcon,
} from '../components/Icons'

interface Props {
  onStats: (kanaId: string, correct: boolean) => void
  /** Signale au parent qu'une session est en cours (masque la barre de navigation basse). */
  onPlayingChange?: (playing: boolean) => void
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

const SCRIPT_CHOICES: QuizScriptSetting[] = ['hiragana', 'katakana', 'both']
const COUNT_CHOICES = [10, 20, 30]

function SectionHead({ index, title }: { index: string; title: string }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="font-serif text-sm text-shu">{index}</span>
      <h2 className="label text-ink">{title}</h2>
    </div>
  )
}

export function QuizPage({ onStats, onPlayingChange }: Props) {
  const { t } = useI18n()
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

  // Prévenir le parent (barre de navigation basse masquée pendant les questions)
  useEffect(() => {
    onPlayingChange?.(stage === 'playing')
    return () => onPlayingChange?.(false)
  }, [stage, onPlayingChange])

  // Audio automatique en mode écoute
  useEffect(() => {
    if (stage !== 'playing' || !question) return
    if (question.mode === 'listen-to-kana') {
      const timer = window.setTimeout(() => speak(question.target.kana), 300)
      return () => window.clearTimeout(timer)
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
    window.scrollTo(0, 0)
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
      <div className="mx-auto w-full max-w-2xl px-5 py-9 sm:px-8 sm:py-12">
        <header className="mb-9">
          <p className="label text-shu">{t.quiz.eyebrow}</p>
          <h1 className="mt-3 font-serif text-[1.9rem] leading-tight font-semibold text-ink sm:text-[2.4rem]">
            {t.quiz.title}
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">{t.quiz.intro}</p>
        </header>

        <div className="space-y-8">
          <section className="border-t border-line pt-6">
            <SectionHead index="01" title={t.quiz.sectionScript} />
            <div className="mt-4 grid grid-cols-3 gap-2">
              {SCRIPT_CHOICES.map((id) => {
                const active = config.script === id
                const glyph = id === 'both' ? 'あア' : SCRIPT_KANA[id]
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, script: id }))}
                    aria-pressed={active}
                    className={cx('choice relative px-2 py-3.5 text-center', active && 'choice-active')}
                  >
                    {active && <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-shu" />}
                    <span
                      className={cx(
                        'block font-serif leading-none',
                        id === 'both' ? 'text-2xl' : 'text-3xl',
                        !active && id === 'hiragana' && 'text-shu',
                        !active && id === 'katakana' && 'text-ai',
                      )}
                    >
                      {glyph}
                    </span>
                    <span className="mt-2.5 block text-xs font-medium text-ink-soft">
                      {t.quiz.scriptChoices[id]}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="border-t border-line pt-6">
            <div className="flex items-baseline justify-between gap-3">
              <SectionHead index="02" title={t.quiz.sectionRows} />
              <button
                type="button"
                onClick={() =>
                  setConfig((prev) => ({
                    ...prev,
                    rows: prev.rows.length === ROW_IDS.length ? [] : [...ROW_IDS],
                  }))
                }
                className="cursor-pointer text-xs font-medium text-shu underline decoration-shu/40 underline-offset-4 transition-colors hover:decoration-shu"
              >
                {allRowsSelected ? t.quiz.selectNone : t.quiz.selectAll}
              </button>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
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
                      'inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border px-2.5 py-1.5 text-xs transition-colors',
                      active
                        ? 'border-ink bg-ink text-paper'
                        : 'border-line text-muted hover:border-line-strong hover:text-ink',
                    )}
                  >
                    {t.rows[row.id].short}
                    {t.rows[row.id].short !== row.gojuon && (
                      <span className={cx('font-jp', active ? 'text-paper/70' : 'text-faint')}>{row.gojuon}</span>
                    )}
                  </button>
                )
              })}
            </div>
          </section>

          <section className="border-t border-line pt-6">
            <SectionHead index="03" title={t.quiz.sectionMode} />
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {QUIZ_MODE_SETTINGS.map((id) => {
                const active = config.mode === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, mode: id }))}
                    aria-pressed={active}
                    className={cx('choice relative px-4 py-3 text-left', active && 'choice-active')}
                  >
                    {active && <span className="absolute top-2.5 right-2.5 h-1.5 w-1.5 rounded-full bg-shu" />}
                    <span className="block text-sm font-medium text-ink">{t.quiz.modes[id].label}</span>
                    <span className="mt-1 block text-[11px] leading-snug text-faint">
                      {t.quiz.modes[id].hint}
                    </span>
                  </button>
                )
              })}
            </div>
            {listenPossible && !jaVoice && (
              <p className="mt-3 border border-gold/40 bg-gold/[0.08] px-3 py-2 text-[11px] leading-relaxed text-gold">
                {t.quiz.noVoiceWarning}
              </p>
            )}
          </section>

          <section className="border-t border-line pt-6">
            <SectionHead index="04" title={t.quiz.sectionCount} />
            <div className="mt-4 flex flex-wrap gap-2">
              {COUNT_CHOICES.map((n) => {
                const active = config.count === n
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, count: n }))}
                    aria-pressed={active}
                    className={cx(
                      'min-w-[4.5rem] cursor-pointer rounded-[3px] border px-4 py-2.5 text-sm font-medium tabular-nums transition-colors',
                      active
                        ? 'border-ink bg-ink text-paper'
                        : 'border-line text-muted hover:border-line-strong hover:text-ink',
                    )}
                  >
                    {n}
                  </button>
                )
              })}
            </div>
          </section>

          <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-ink">{t.quiz.poolSummary(pool.length, config.count)}</p>
              <p className="mt-1 text-xs text-faint">
                {pool.length === 0 ? t.quiz.poolEmptyHint : t.quiz.poolReadyHint}
              </p>
            </div>
            <button
              type="button"
              disabled={pool.length === 0}
              onClick={() => start(config)}
              className="btn btn-primary btn-lg shrink-0"
            >
              {t.quiz.start}
              <ArrowRightIcon className="h-4 w-4" />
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
    const info = t.quiz.modes[question.mode]
    const answered = selected !== null
    const wasCorrect = selected !== null && selected.kana === question.target.kana

    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-8 sm:px-8">
        <div className="mb-3 flex items-center justify-between gap-3 text-sm">
          <button
            type="button"
            onClick={quit}
            className="inline-flex cursor-pointer items-center gap-1 text-muted transition-colors hover:text-ink"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            {t.quiz.quit}
          </button>
          <span className="text-muted tabular-nums">
            {t.quiz.questionOf(index + 1, total)}
            {session.label && <span className="ml-2 hidden text-shu sm:inline">· {session.label}</span>}
          </span>
          <span className="font-medium text-ink tabular-nums">{t.quiz.score(correctSoFar)}</span>
        </div>

        <div className="h-[2px] overflow-hidden bg-ink/10">
          <div
            className="h-full bg-shu transition-[width] duration-300"
            style={{ width: `${(index / total) * 100}%` }}
          />
        </div>

        <div className="mt-6 border border-line bg-surface px-5 py-7 sm:px-8 sm:py-9">
          <div className="text-center">
            <p className="label text-shu">{info.label}</p>
            <p className="mt-2 text-sm text-muted">{info.prompt}</p>

            <div className="flex min-h-44 items-center justify-center py-6">
              {question.mode === 'kana-to-romaji' && (
                <span className="font-serif text-[6.5rem] leading-none font-medium text-ink sm:text-[8rem]">
                  {question.target.kana}
                </span>
              )}
              {question.mode === 'romaji-to-kana' && (
                <span className="font-serif text-5xl leading-none font-medium text-ink sm:text-6xl">
                  {question.target.romaji}
                </span>
              )}
              {question.mode === 'listen-to-kana' && (
                <button
                  type="button"
                  onClick={() => speak(question.target.kana)}
                  className="grid h-28 w-28 cursor-pointer place-items-center rounded-[4px] border border-line-strong bg-paper text-shu transition-colors duration-150 hover:bg-ink hover:text-paper active:scale-95"
                  aria-label={t.quiz.listenAria}
                  title={t.quiz.listenAria}
                >
                  <SpeakerIcon className="h-11 w-11" />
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
                    'group relative flex min-h-[4.25rem] items-center justify-center rounded-[3px] border px-4 py-3 text-ink transition-colors duration-150',
                    state === 'idle' &&
                      'cursor-pointer border-line bg-paper hover:border-ink hover:bg-ink hover:text-paper',
                    state === 'correct' && 'border-jade bg-jade/[0.08]',
                    state === 'wrong' && 'border-shu bg-shu/[0.08]',
                    state === 'dim' && 'border-line opacity-40',
                    answered && 'cursor-default',
                  )}
                >
                  <span
                    className={cx(
                      'absolute top-2 left-2.5 text-[10px] font-medium',
                      state === 'idle' ? 'text-faint group-hover:text-paper/60' : 'text-faint',
                    )}
                  >
                    {i + 1}
                  </span>
                  {question.mode === 'kana-to-romaji' ? (
                    <span className="text-xl font-medium sm:text-2xl">{opt.romaji}</span>
                  ) : (
                    <span className="font-jp text-4xl leading-none">{opt.kana}</span>
                  )}
                  {state === 'correct' && (
                    <CheckIcon className="absolute top-2.5 right-2.5 h-4 w-4 text-jade" />
                  )}
                  {state === 'wrong' && <XIcon className="absolute top-2.5 right-2.5 h-4 w-4 text-shu" />}
                </button>
              )
            })}
          </div>

          {answered && (
            <div
              className={cx(
                'animate-fade-in mt-5 flex flex-wrap items-center justify-between gap-3 px-4 py-3',
                wasCorrect ? 'bg-jade/[0.09]' : 'bg-shu/[0.08]',
              )}
            >
              <div className="flex items-center gap-2 text-sm font-medium text-ink-soft">
                {wasCorrect ? (
                  <>
                    <CheckIcon className="h-4 w-4 text-jade" />
                    <span>{t.quiz.goodAnswer}</span>
                  </>
                ) : (
                  <>
                    <XIcon className="h-4 w-4 text-shu" />
                    <span className="flex flex-wrap items-center gap-1.5">
                      {t.quiz.correctWas}
                      {question.mode === 'kana-to-romaji' ? (
                        <strong className="font-semibold text-ink">{question.target.romaji}</strong>
                      ) : (
                        <>
                          <strong className="font-jp text-base font-semibold text-ink">
                            {question.target.kana}
                          </strong>
                          <span className="text-faint">({question.target.romaji})</span>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => speak(question.target.kana)}
                        className="grid h-7 w-7 cursor-pointer place-items-center rounded-[3px] text-muted transition-colors hover:bg-ink hover:text-paper"
                        aria-label={t.quiz.listenAnswerAria}
                      >
                        <SpeakerIcon className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  </>
                )}
              </div>
              <button type="button" onClick={next} className="btn btn-outline btn-sm">
                {t.common.next}
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-faint">
          <KeyboardIcon className="h-3.5 w-3.5" />
          {t.quiz.keyboardHint}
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
        ? t.quiz.done.perfect
        : pct >= 80
          ? t.quiz.done.great
          : pct >= 60
            ? t.quiz.done.good
            : t.quiz.done.keepGoing

    const reviewCount = Math.min(session.config.count, Math.max(uniqueMistakes.length * 2, 4))

    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-9 sm:px-8">
        <div className="border border-line bg-surface">
          <div className="border-b border-line px-6 py-9 text-center">
            <p className="label text-shu">{t.quiz.done.sessionDone}</p>
            <p className="mt-4 font-serif text-[4.25rem] leading-none font-semibold text-ink">
              {pct}
              <span className="ml-1 text-2xl font-normal text-faint">%</span>
            </p>
            <p className="mt-3 font-serif text-lg text-ink">{message}</p>

            <div className="tile-grid mx-auto mt-7 grid max-w-sm grid-cols-2 text-center">
              <div className="px-4 py-3">
                <p className="font-serif text-2xl text-ink tabular-nums">
                  {score}/{total}
                </p>
                <p className="label mt-1.5 text-faint">{t.quiz.done.correctAnswers}</p>
              </div>
              <div className="px-4 py-3">
                <p className="font-serif text-2xl text-ink tabular-nums">{total - score}</p>
                <p className="label mt-1.5 text-faint">{t.quiz.done.mistakes}</p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            {mistakes.length === 0 ? (
              <p className="border border-jade/35 bg-jade/[0.07] px-4 py-3 text-center text-sm text-jade">
                {t.quiz.done.noMistakes}
              </p>
            ) : (
              <>
                <h2 className="mb-1 flex items-baseline gap-2 text-sm font-medium text-ink">
                  {t.quiz.done.toReview}
                  <span className="text-xs font-normal text-faint">
                    {t.quiz.done.kanaCount(uniqueMistakes.length)}
                  </span>
                </h2>
                <ul className="max-h-80 divide-y divide-line overflow-y-auto pr-1">
                  {mistakes.map((m, i) => (
                    <li key={`${m.question.key}-${i}`} className="flex items-center gap-3 py-2.5">
                      <span className="font-jp text-2xl leading-none text-ink">
                        {m.question.target.kana}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-ink">{m.question.target.romaji}</p>
                        <p className="truncate text-[11px] text-faint">
                          {t.quiz.answeredWrong(
                            m.question.mode === 'kana-to-romaji' ? m.chosen.romaji : m.chosen.kana,
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speak(m.question.target.kana)}
                        className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-[3px] text-muted transition-colors hover:bg-ink hover:text-paper"
                        aria-label={t.voice.testAria(m.question.target.kana)}
                      >
                        <SpeakerIcon className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <div className="mt-6 flex flex-wrap gap-2.5 border-t border-line pt-5">
              {mistakes.length > 0 && (
                <button
                  type="button"
                  onClick={() => start(session.config, uniqueMistakes, t.quiz.reviewSession)}
                  className="btn btn-primary flex-1"
                >
                  {t.quiz.done.reviewMistakes} ({reviewCount})
                </button>
              )}
              <button
                type="button"
                onClick={() => start(session.config, session.list, session.label)}
                className="btn btn-outline flex-1"
              >
                {t.quiz.done.replay}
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
                {t.quiz.done.newSession}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return null
}
