import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  KANA_ROWS,
  ROW_IDS,
  SCRIPTS,
  SCRIPT_KANA,
  rowsOfGroup,
  type Kana,
  type KanaScript,
  type RowGroup,
  type RowId,
} from '../data/kana'
import { getStrokes } from '../data/strokes'
import { kanaToRomaji } from '../lib/romaji'
import { MacronText } from '../components/MacronText'
import { WORDS, WORD_THEMES, wordsOfScript, type Word } from '../data/words'
import {
  buildQuestions,
  buildWordQuestions,
  findKanaByRomaji,
  findWordByRomaji,
  getPool,
  getWordPool,
  kanaTypedMatches,
  PRACTICE_MODE_IDS,
  typedAnswerMatches,
  WORD_PRACTICE_MODE_IDS,
  wordTypedMatches,
  type AnyQuestion,
  type Question,
  type PracticeConfig,
  type PracticeMode,
  type WordQuestion,
  type WordPracticeConfig,
  type WordPracticeMode,
} from '../lib/practice'
import { speak, stopSpeaking, useJaVoiceAvailable } from '../lib/audio'
import { useI18n } from '../i18n/I18nContext'
import { WritingPad, type WritingPadHandle } from '../components/WritingPad'
import { getReferenceStrokes, getReferenceSVG, strokeMatchesReference } from '../lib/strokeCheck'
import { StrokePlayer } from '../components/StrokePlayer'
import { cx } from '../components/ui'
import {
  ArrowRightIcon,
  CheckIcon,
  EyeIcon,
  ChevronLeftIcon,
  KeyboardIcon,
  PenIcon,
  SpeakerIcon,
  TrashIcon,
  XIcon,
} from '../components/Icons'

interface Props {
  onStats: (itemId: string, correct: boolean) => void
  /** Signale au parent qu'une session est en cours (masque la barre de navigation basse). */
  onPlayingChange?: (playing: boolean) => void
}

interface Answer {
  question: AnyQuestion
  chosen: Kana | Word | null
  correct: boolean
  typed?: string
  /** Dessin réalisé avec l'aide des pointillés (compté comme faux) */
  helped?: boolean
}

type Session =
  | { kind: 'kana'; config: PracticeConfig; list: Kana[] | undefined; label: string; questions: Question[] }
  | { kind: 'words'; config: WordPracticeConfig; list: Word[] | undefined; label: string; questions: WordQuestion[] }

type Stage = 'config' | 'playing' | 'done'

const DEFAULT_CONFIG: PracticeConfig = {
  scripts: ['hiragana'],
  rows: { hiragana: [...ROW_IDS], katakana: [...ROW_IDS] },
  modes: [...PRACTICE_MODE_IDS],
}

const DEFAULT_WORD_CONFIG: WordPracticeConfig = {
  scripts: ['hiragana'],
  words: {
    hiragana: wordsOfScript('hiragana').map((w) => w.id),
    katakana: wordsOfScript('katakana').map((w) => w.id),
  },
  modes: [...WORD_PRACTICE_MODE_IDS],
}

function SectionHead({ index, title }: { index: string; title: string }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="font-serif text-sm text-shu">{index}</span>
      <h2 className="label text-ink">{title}</h2>
    </div>
  )
}

/** Case de sélection (carré à coche, style tampon) */
function SelectMark({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[3px] border transition-colors duration-150',
        active
          ? 'border-shu bg-shu text-on-shu'
          : 'border-line-strong bg-transparent text-transparent group-hover:border-ink',
      )}
    >
      <svg
        viewBox="0 0 16 16"
        className="h-3 w-3"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.1}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3.2 8.4 6.5 11.8 12.8 4.6" />
      </svg>
    </span>
  )
}

/** Sceau de résultat (style tampon) : coche sur fond jade ou croix sur fond vermillon */
function ResultSeal({ correct }: { correct: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'animate-stamp-in relative mx-auto grid h-14 w-14 -rotate-6 place-items-center rounded-full shadow-[0_8px_20px_-8px_rgba(0,0,0,0.45)]',
        correct ? 'bg-jade text-paper' : 'bg-shu text-on-shu',
      )}
    >
      <span className="absolute inset-[3px] rounded-full border-2 border-current opacity-60" />
      <svg
        viewBox="0 0 24 24"
        className="relative h-7 w-7"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {correct ? <path d="M5 12.6 10 17.4 19 7" /> : <path d="M8 8l8 8M16 8l-8 8" />}
      </svg>
    </span>
  )
}

/** Petit aperçu visuel du type de question (ex. あ → a). */
function ModeExample({ id }: { id: PracticeMode }) {
  const arrow = <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-faint" />
  if (id === 'kana-to-romaji') {
    return (
      <>
        <span className="font-jp text-2xl leading-none text-ink">あ</span>
        {arrow}
        <span className="font-serif text-xl leading-none text-ink-soft">a</span>
      </>
    )
  }
  if (id === 'romaji-to-kana') {
    return (
      <>
        <span className="font-serif text-xl leading-none text-ink-soft">a</span>
        {arrow}
        <span className="font-jp text-2xl leading-none text-ink">あ</span>
      </>
    )
  }
  if (id === 'listen-to-kana') {
    return (
      <>
        <span className="grid h-7 w-7 place-items-center rounded-[3px] border border-line bg-paper text-shu">
          <SpeakerIcon className="h-4 w-4" />
        </span>
        {arrow}
        <span className="font-jp text-2xl leading-none text-ink">あ</span>
      </>
    )
  }
  if (id === 'kana-to-typing') {
    return (
      <>
        <span className="font-jp text-2xl leading-none text-ink">あ</span>
        {arrow}
        <span className="rounded-[3px] border border-line-strong bg-paper px-2 py-0.5 font-serif text-base leading-none text-ink-soft">
          a
        </span>
      </>
    )
  }
  if (id === 'romaji-to-kana-typing') {
    return (
      <>
        <span className="font-serif text-xl leading-none text-ink-soft">a</span>
        {arrow}
        <span className="grid h-7 w-7 place-items-center rounded-[3px] border border-line bg-paper text-shu">
          <KeyboardIcon className="h-4 w-4" />
        </span>
      </>
    )
  }
  return (
    <>
      <span className="font-serif text-xl leading-none text-ink-soft">a</span>
      {arrow}
      <span className="grid h-7 w-7 place-items-center rounded-[3px] border border-line bg-paper text-shu">
        <PenIcon className="h-4 w-4" />
      </span>
    </>
  )
}

/** Petit aperçu visuel du type de question sur les mots (ex. すし → sushi). */
function WordModeExample({ id }: { id: WordPracticeMode }) {
  const arrow = <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-faint" />
  const word = <span className="font-jp text-2xl leading-none text-ink">すし</span>
  const romaji = <span className="font-serif text-xl leading-none text-ink-soft">sushi</span>
  const speaker = (
    <span className="grid h-7 w-7 place-items-center rounded-[3px] border border-line bg-paper text-shu">
      <SpeakerIcon className="h-4 w-4" />
    </span>
  )
  if (id === 'word-to-romaji') {
    return (
      <>
        {word}
        {arrow}
        {romaji}
      </>
    )
  }
  if (id === 'romaji-to-word') {
    return (
      <>
        {romaji}
        {arrow}
        {word}
      </>
    )
  }
  if (id === 'listen-to-word') {
    return (
      <>
        {speaker}
        {arrow}
        {word}
      </>
    )
  }
  if (id === 'word-to-typing') {
    return (
      <>
        {word}
        {arrow}
        <span className="rounded-[3px] border border-line-strong bg-paper px-2 py-0.5 font-serif text-base leading-none text-ink-soft">
          sushi
        </span>
      </>
    )
  }
  return (
    <>
      {romaji}
      {arrow}
      <span className="grid h-7 w-7 place-items-center rounded-[3px] border border-line bg-paper text-shu">
        <KeyboardIcon className="h-4 w-4" />
      </span>
    </>
  )
}

/** Pavé de composition des kana (base, voisés, petits ゃゅょ, ー en katakana) */
function ComposeKeypad({
  script,
  onKey,
  withLong = true,
}: {
  script: KanaScript
  onKey: (ch: string) => void
  withLong?: boolean
}) {
  const { t } = useI18n()
  return (
    <div className="grid gap-1">
      {KANA_ROWS[script]
        .filter((r) => r.group === 'base' || r.group === 'voiced')
        .map((row) => (
          <div key={row.id} className="grid grid-cols-5 gap-1">
            {row.cells.map((k, i) =>
              k ? (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => onKey(k.kana)}
                  aria-label={t.practice.composeKeyAria(k.kana)}
                  className="grid h-10 cursor-pointer place-items-center rounded-[3px] font-jp text-lg leading-none text-ink transition-colors hover:bg-ink hover:text-paper active:scale-95"
                >
                  {k.kana}
                </button>
              ) : (
                <span key={`empty-${row.id}-${i}`} aria-hidden="true" />
              ),
            )}
          </div>
        ))}
      <div className="grid grid-cols-5 gap-1">
        <span aria-hidden="true" />
        {(script === 'katakana' ? ['ャ', 'ュ', 'ョ'] : ['ゃ', 'ゅ', 'ょ']).map((sm) => (
          <button
            key={sm}
            type="button"
            onClick={() => onKey(sm)}
            aria-label={t.practice.composeKeyAria(sm)}
            className="grid h-10 cursor-pointer place-items-center rounded-[3px] font-jp text-base leading-none text-ink-soft transition-colors hover:bg-ink hover:text-paper active:scale-95"
          >
            {sm}
          </button>
        ))}
        <span aria-hidden="true" />
      </div>
      {withLong && script === 'katakana' && (
        <div className="grid grid-cols-5 gap-1">
          <button
            type="button"
            onClick={() => onKey('ー')}
            aria-label={t.practice.composeKeyAria('ー')}
            className="col-span-5 grid h-9 cursor-pointer place-items-center rounded-[3px] bg-ink/[0.05] font-jp text-lg leading-none text-ink transition-colors hover:bg-ink hover:text-paper active:scale-95"
          >
            ー
          </button>
        </div>
      )}
    </div>
  )
}

/** Vrai si au moins un mode affiché joue un son (hors lecture/écriture silencieuses) */
function listenPossible(modes: Array<PracticeMode | WordPracticeMode>): boolean {
  return modes.some(
    (m) =>
      m !== 'kana-to-romaji' &&
      m !== 'kana-to-typing' &&
      m !== 'word-to-romaji' &&
      m !== 'word-to-typing' &&
      m !== 'romaji-to-kana-typing',
  )
}

export function PracticePage({ onStats, onPlayingChange }: Props) {
  const { t, lang } = useI18n()
  const [category, setCategory] = useState<'kana' | 'words'>('kana')
  const [config, setConfig] = useState<PracticeConfig>(DEFAULT_CONFIG)
  const [wordConfig, setWordConfig] = useState<WordPracticeConfig>(DEFAULT_WORD_CONFIG)
  const [stage, setStage] = useState<Stage>('config')
  const [session, setSession] = useState<Session | null>(null)
  const [index, setIndex] = useState(0)
  const [outcome, setOutcome] = useState<Answer | null>(null)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [typed, setTyped] = useState('')
  const [drawStrokes, setDrawStrokes] = useState(0)
  const [drawValidated, setDrawValidated] = useState(0)
  const [drawHint, setDrawHint] = useState(false)
  const [drawHelp, setDrawHelp] = useState(false)
  const [drawHelped, setDrawHelped] = useState(false)
  const [showWriting, setShowWriting] = useState(false)
  const lockedRef = useRef(false)
  /** Autorise le passage à la question suivante par clic (désarmé pendant le clic qui a répondu) */
  const advanceArmedRef = useRef(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const drawRef = useRef<WritingPadHandle>(null)
  const drawValidatedRef = useRef(0)
  const writingPanelRef = useRef<HTMLDivElement>(null)
  const jaVoice = useJaVoiceAvailable()

  const pool = useMemo(() => getPool(config), [config])
  const wordPool = useMemo(() => getWordPool(wordConfig), [wordConfig])
  const question: AnyQuestion | undefined = stage === 'playing' && session ? session.questions[index] : undefined
  const drawRefStrokes = useMemo(
    () =>
      question && question.kind === 'kana' && question.mode === 'romaji-to-drawing'
        ? getReferenceStrokes(question.target.kana)
        : [],
    [question],
  )
  const drawRefSvg = useMemo(
    () =>
      question && question.kind === 'kana' && question.mode === 'romaji-to-drawing'
        ? getReferenceSVG(question.target.kana)
        : null,
    [question],
  )

  useEffect(() => {
    return () => {
      stopSpeaking()
    }
  }, [])

  // Prévenir le parent (barre de navigation basse masquée pendant les questions)
  useEffect(() => {
    onPlayingChange?.(stage === 'playing')
    return () => onPlayingChange?.(false)
  }, [stage, onPlayingChange])

  // Audio automatique : modes avec son (écoute, retrouver le kana/le mot, dessiner le kana)
  useEffect(() => {
    if (stage !== 'playing' || !question) return
    const auto =
      question.kind === 'kana'
        ? question.mode === 'listen-to-kana' ||
          question.mode === 'romaji-to-kana' ||
          question.mode === 'romaji-to-drawing'
        : question.mode === 'listen-to-word' || question.mode === 'romaji-to-word'
    if (auto) {
      const timer = window.setTimeout(() => speak(question.target.kana), 300)
      return () => window.clearTimeout(timer)
    }
  }, [stage, question])

  // Panneau d'écriture : l'amener dans la vue quand on l'ouvre
  useEffect(() => {
    if (!showWriting) return
    // 'instant' : le CSS global `scroll-behavior: smooth` sinon retarde/impose une animation
    writingPanelRef.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [showWriting])

  // Champ de saisie : focus automatique en mode « Écrire la lecture »
  useEffect(() => {
    if (stage !== 'playing' || !question) return
    const needsInput =
      question.kind === 'kana'
        ? question.mode === 'kana-to-typing' || question.mode === 'romaji-to-kana-typing'
        : question.mode === 'word-to-typing' || question.mode === 'romaji-to-kana-typing'
    if (needsInput) inputRef.current?.focus()
  }, [stage, question])

  const resetQuestionState = () => {
    lockedRef.current = false
    advanceArmedRef.current = false
    setOutcome(null)
    setTyped('')
    setDrawStrokes(0)
    drawValidatedRef.current = 0
    setDrawValidated(0)
    setDrawHint(false)
    setDrawHelp(false)
    setDrawHelped(false)
    setShowWriting(false)
  }

  const begin = (next: Session) => {
    stopSpeaking()
    resetQuestionState()
    setSession(next)
    setIndex(0)
    setAnswers([])
    setStage('playing')
  }

  const start = (cfg: PracticeConfig, list?: Kana[], label = '') => {
    const questions = buildQuestions(cfg, list)
    if (questions.length === 0) return
    begin({ kind: 'kana', config: cfg, list, label, questions })
  }

  const startWords = (cfg: WordPracticeConfig, list?: Word[], label = '') => {
    const questions = buildWordQuestions(cfg, list)
    if (questions.length === 0) return
    begin({ kind: 'words', config: cfg, list, label, questions })
  }

  // Session illimitée : on enchaîne les lots de questions sans fin
  const advance = () => {
    if (!session) return
    if (index + 1 >= session.questions.length) {
      const more =
        session.kind === 'kana'
          ? buildQuestions(session.config, session.list)
          : buildWordQuestions(session.config, session.list)
      if (more.length === 0) {
        lockedRef.current = false
        setStage('done')
        return
      }
      if (session.kind === 'kana') {
        setSession({ ...session, questions: [...session.questions, ...(more as Question[])] })
      } else {
        setSession({ ...session, questions: [...session.questions, ...(more as WordQuestion[])] })
      }
    }
    resetQuestionState()
    setIndex(index + 1)
  }

  const next = () => {
    advance()
  }

  const record = (
    chosen: Kana | Word | null,
    correct: boolean,
    typedValue?: string,
    helped?: boolean,
  ): boolean => {
    if (stage !== 'playing' || !question || lockedRef.current) return false
    lockedRef.current = true
    const active = document.activeElement
    if (active instanceof HTMLInputElement) active.blur()
    const entry: Answer = { question, chosen, correct, typed: typedValue, helped }
    setOutcome(entry)
    setAnswers((prev) => [...prev, entry])
    onStats(question.target.id, correct)
    // Pas d'enchaînement automatique : le retour reste affiché jusqu'à un clic
    // n'importe où sur l'écran (ou Entrée). On n'arme le clic qu'après la fin de
    // l'événement en cours, pour que le clic qui vient de répondre ne compte pas.
    window.setTimeout(() => {
      advanceArmedRef.current = true
    }, 0)
    return true
  }

  const select = (option: Kana | Word) => {
    if (!question) return
    // On joue le son du kana (ou du mot) qui correspond au choix fait par l'utilisateur
    if (record(option, option.id === question.target.id)) speak(option.kana)
  }

  const submitTyping = () => {
    if (!question || lockedRef.current) return
    const value = typed.trim()
    if (!value) return
    inputRef.current?.blur()
    if (question.kind === 'kana') {
      const ok = typedAnswerMatches(value, question.target)
      const matched = findKanaByRomaji(value, question.target.script)
      if (record(null, ok, value)) speak((matched ?? question.target).kana)
    } else {
      const ok = wordTypedMatches(value, question.target)
      const matched = findWordByRomaji(value)
      if (record(null, ok, value)) speak((matched ?? question.target).kana)
    }
  }

  /** Composition en kana (mot ou kana) avec le clavier kana virtuel */
  const submitCompose = () => {
    if (!question || question.mode !== 'romaji-to-kana-typing') return
    if (lockedRef.current || !typed) return
    const ok =
      question.kind === 'kana'
        ? kanaTypedMatches(typed, question.target)
        : typed === question.target.kana
    if (record(null, ok, typed)) speak(question.target.kana)
  }

  const appendKana = (ch: string) => {
    if (lockedRef.current) return
    setTyped((v) => (v.length >= 12 ? v : v + ch))
  }

  const backspaceKana = () => {
    if (lockedRef.current) return
    setTyped((v) => v.slice(0, -1))
  }

  // Dessin : chaque trait est comparé au trait de référence attendu. Accepté, il
  // reste ; refusé, il est retiré (les pointillés ne s'affichent que via « Aide »).
  const handleDrawStroke = (points: { nx: number; ny: number }[]): boolean => {
    if (lockedRef.current || !question || question.kind !== 'kana') return false
    const ref = drawRefStrokes[drawValidatedRef.current]
    if (!ref) return false
    if (strokeMatchesReference(points, ref)) {
      const next = drawValidatedRef.current + 1
      drawValidatedRef.current = next
      setDrawValidated(next)
      setDrawHint(false)
      return true
    }
    setDrawHint(true)
    return false
  }

  // Tous les traits validés → résultat automatique (faux si l'aide a été utilisée)
  useEffect(() => {
    if (stage !== 'playing' || !question || question.kind !== 'kana' || question.mode !== 'romaji-to-drawing')
      return
    if (drawRefStrokes.length > 0 && drawValidated >= drawRefStrokes.length) {
      record(null, !drawHelped, undefined, drawHelped)
    }
  })

  const quit = () => {
    stopSpeaking()
    resetQuestionState()
    setStage('config')
    setSession(null)
    setAnswers([])
    setIndex(0)
  }

  // Terminer la session en cours et afficher le bilan
  const finish = () => {
    stopSpeaking()
    lockedRef.current = false
    if (answers.length === 0) {
      quit()
      return
    }
    setStage('done')
  }

  // Raccourcis clavier : 1–4 pour les QCM, Entrée / Espace pour continuer
  useEffect(() => {
    if (stage !== 'playing' || !question) return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      if (!lockedRef.current) {
        if (question.options.length > 0 && ['1', '2', '3', '4'].includes(e.key)) {
          const opt = question.options[Number(e.key) - 1]
          if (opt) {
            e.preventDefault()
            select(opt)
          }
        } else if (e.key === 'Enter' && question.mode === 'romaji-to-kana-typing') {
          e.preventDefault()
          submitCompose()
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (
          target?.tagName === 'BUTTON' &&
          (e.key === ' ' || target.hasAttribute('data-advance-ignore'))
        ) {
          return
        }
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Clic n'importe où sur l'écran pour passer à la question suivante une fois
  // la réponse affichée (les boutons d'écoute de la bonne réponse sont exclus).
  useEffect(() => {
    if (stage !== 'playing') return
    const onClick = (e: MouseEvent) => {
      if (!lockedRef.current || !advanceArmedRef.current) return
      // composedPath (et non closest sur la cible) : la cible d'un clic peut avoir
      // été remplacée par un re-rendu (icône du bouton) avant d'atteindre window.
      const ignored = e
        .composedPath()
        .some((node) => node instanceof HTMLElement && node.hasAttribute('data-advance-ignore'))
      if (ignored) return
      next()
    }
    window.addEventListener('click', onClick)
    return () => window.removeEventListener('click', onClick)
  })

  /* ------------------------------- CONFIG ------------------------------- */

  const configScreen = (() => {
    const allKanaModesSelected = config.modes.length === PRACTICE_MODE_IDS.length
    const allWordModesSelected = wordConfig.modes.length === WORD_PRACTICE_MODE_IDS.length
    const kanaDrawable = pool.filter((k) => Boolean(getStrokes(k.kana))).length

    const toggleScript = (s: KanaScript) =>
      setConfig((prev) => ({
        ...prev,
        scripts: prev.scripts.includes(s) ? prev.scripts.filter((x) => x !== s) : [...prev.scripts, s],
      }))

    const toggleRow = (s: KanaScript, id: RowId) =>
      setConfig((prev) => {
        const rows = prev.rows[s]
        return {
          ...prev,
          rows: {
            ...prev.rows,
            [s]: rows.includes(id) ? rows.filter((r) => r !== id) : [...rows, id],
          },
        }
      })

    const toggleAllRows = (s: KanaScript) =>
      setConfig((prev) => ({
        ...prev,
        rows: {
          ...prev.rows,
          [s]: prev.rows[s].length === ROW_IDS.length ? [] : [...ROW_IDS],
        },
      }))

    const toggleRowGroup = (s: KanaScript, group: RowGroup) => {
      const ids = rowsOfGroup(s, group).map((r) => r.id)
      setConfig((prev) => {
        const current = prev.rows[s]
        const allOn = ids.every((id) => current.includes(id))
        return {
          ...prev,
          rows: {
            ...prev.rows,
            [s]: allOn
              ? current.filter((id) => !ids.includes(id))
              : Array.from(new Set([...current, ...ids])),
          },
        }
      })
    }

    const toggleMode = (m: PracticeMode) =>
      setConfig((prev) => ({
        ...prev,
        modes: prev.modes.includes(m) ? prev.modes.filter((x) => x !== m) : [...prev.modes, m],
      }))

    const toggleAllModes = () =>
      setConfig((prev) => ({
        ...prev,
        modes: prev.modes.length === PRACTICE_MODE_IDS.length ? [] : [...PRACTICE_MODE_IDS],
      }))

    const toggleWord = (sc: KanaScript, id: string) =>
      setWordConfig((prev) => {
        const current = prev.words[sc] ?? []
        return {
          ...prev,
          words: {
            ...prev.words,
            [sc]: current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
          },
        }
      })

    const toggleThemeWords = (sc: KanaScript, theme: (typeof WORD_THEMES)[number]['id']) => {
      const ids = WORDS.filter((w) => w.script === sc && w.theme === theme).map((w) => w.id)
      setWordConfig((prev) => {
        const current = prev.words[sc] ?? []
        const allOn = ids.every((id) => current.includes(id))
        return {
          ...prev,
          words: {
            ...prev.words,
            [sc]: allOn
              ? current.filter((id) => !ids.includes(id))
              : Array.from(new Set([...current, ...ids])),
          },
        }
      })
    }

    const toggleAllWords = (sc: KanaScript) => {
      const all = wordsOfScript(sc).map((w) => w.id)
      setWordConfig((prev) => {
        const current = prev.words[sc] ?? []
        return {
          ...prev,
          words: {
            ...prev.words,
            [sc]: current.length === all.length ? [] : all,
          },
        }
      })
    }

    const toggleWordMode = (m: WordPracticeMode) =>
      setWordConfig((prev) => ({
        ...prev,
        modes: prev.modes.includes(m) ? prev.modes.filter((x) => x !== m) : [...prev.modes, m],
      }))

    const toggleAllWordModes = () =>
      setWordConfig((prev) => ({
        ...prev,
        modes: prev.modes.length === WORD_PRACTICE_MODE_IDS.length ? [] : [...WORD_PRACTICE_MODE_IDS],
      }))

    const drawOnlyBlocked =
      config.modes.length > 0 &&
      config.modes.every((m) => m === 'romaji-to-drawing') &&
      kanaDrawable === 0
    const kanaStartDisabled = pool.length === 0 || config.modes.length === 0 || drawOnlyBlocked
    const toggleWordScript = (sc: KanaScript) =>
      setWordConfig((prev) => ({
        ...prev,
        scripts: prev.scripts.includes(sc) ? prev.scripts.filter((x) => x !== sc) : [...prev.scripts, sc],
      }))
    const wordsStartDisabled =
      wordPool.length === 0 || wordConfig.scripts.length === 0 || wordConfig.modes.length === 0

    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-9 sm:px-8 sm:py-12">
        <header className="mb-8">
          <p className="label text-shu">{t.practice.eyebrow}</p>
          <h1 className="mt-3 font-serif text-[1.9rem] leading-tight font-semibold text-ink sm:text-[2.4rem]">
            {category === 'kana' ? t.practice.title : t.practice.titleWords}
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
            {category === 'kana' ? t.practice.intro : t.practice.introWords}
          </p>
        </header>

        <div className="space-y-8">
          {/* Catégorie : kana ou mots */}
          <section>
            <p className="label mb-2.5 text-faint">{t.practice.categoryLabel}</p>
            <div className="grid grid-cols-2 gap-2 sm:max-w-md" role="tablist" aria-label={t.practice.categoryLabel}>
              {(['kana', 'words'] as const).map((c) => {
                const active = category === c
                return (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(c)}
                    className={cx('choice group flex items-center gap-2.5 px-3 py-3 text-left', active && 'choice-active')}
                  >
                    <span
                      className={cx(
                        'leading-none',
                        c === 'kana'
                          ? cx('font-serif text-2xl', active ? 'text-shu' : 'text-faint')
                          : cx('font-jp text-lg', active ? 'text-shu' : 'text-faint'),
                      )}
                    >
                      {c === 'kana' ? 'あ' : t.practice.categoryWordsJp}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] leading-tight font-medium text-ink">
                        {c === 'kana' ? t.practice.categoryKana : t.practice.categoryWords}
                      </span>
                    </span>
                    <span className="ml-auto">
                      <SelectMark active={active} />
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {category === 'kana' ? (
            <>
              <section className="border-t border-line pt-6">
                <SectionHead index="01" title={t.practice.sectionScript} />
                <div className="mt-4 grid grid-cols-2 gap-2 sm:max-w-md">
                  {SCRIPTS.map((s) => {
                    const active = config.scripts.includes(s)
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleScript(s)}
                        aria-pressed={active}
                        className={cx('choice group flex items-center gap-2.5 px-3 py-3 text-left', active && 'choice-active')}
                      >
                        <span
                          className={cx(
                            'font-serif text-2xl leading-none',
                            active ? (s === 'hiragana' ? 'text-shu' : 'text-ai') : 'text-faint',
                          )}
                        >
                          {SCRIPT_KANA[s]}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[13px] leading-tight font-medium text-ink">
                            {t.scripts[s].name}
                          </span>
                          <span className="font-jp mt-0.5 block text-[10px] leading-tight text-faint">
                            {t.scripts[s].jp}
                          </span>
                        </span>
                        <span className="ml-auto">
                          <SelectMark active={active} />
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>

              <section className="border-t border-line pt-6">
                <SectionHead index="02" title={t.practice.sectionRows} />
                {config.scripts.length === 0 ? (
                  <p className="mt-4 text-sm text-faint">{t.practice.poolEmptyHint}</p>
                ) : (
                  <div
                    className={cx(
                      'mt-4 grid gap-x-6 gap-y-6',
                      config.scripts.length > 1 && 'md:grid-cols-2',
                    )}
                  >
                    {SCRIPTS.filter((s) => config.scripts.includes(s)).map((s) => {
                      const selectedRows = config.rows[s]
                      const allSelected = selectedRows.length === ROW_IDS.length
                      return (
                        <div key={s}>
                          <div className="mb-2 flex items-baseline justify-between gap-2">
                            <span className="flex items-baseline gap-1.5">
                              <span
                                className={cx(
                                  'font-serif text-base leading-none font-semibold',
                                  s === 'hiragana' ? 'text-shu' : 'text-ai',
                                )}
                              >
                                {SCRIPT_KANA[s]}
                              </span>
                              <span className="label text-faint">{t.scripts[s].name}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleAllRows(s)}
                              className="cursor-pointer text-xs font-medium text-shu underline decoration-shu/40 underline-offset-4 transition-colors hover:decoration-shu"
                            >
                              {allSelected ? t.practice.selectNone : t.practice.selectAll}
                            </button>
                          </div>
                          {(['base', 'voiced', 'yoon'] as const).map((group) => {
                            const groupRows = rowsOfGroup(s, group)
                            const groupIds = groupRows.map((r) => r.id)
                            const groupAllOn = groupIds.every((id) => selectedRows.includes(id))
                            const groupOnCount = groupIds.filter((id) => selectedRows.includes(id)).length
                            return (
                            <div key={group} className="mt-3 first:mt-0">
                              <button
                                type="button"
                                onClick={() => toggleRowGroup(s, group)}
                                aria-pressed={groupAllOn}
                                className="mb-1.5 flex w-full cursor-pointer items-center justify-between gap-2 rounded-[3px] px-1 py-0.5 text-left"
                              >
                                <span className="label text-[10px] text-ink">
                                  {group === 'base'
                                    ? t.kanaPage.tablesTitle
                                    : group === 'voiced'
                                      ? t.kanaPage.voicedTitle
                                      : t.kanaPage.yoonTitle}
                                </span>
                                <span className="flex items-center gap-1.5 text-[11px] text-faint">
                                  {groupOnCount > 0 && groupOnCount < groupIds.length ? (
                                    <span className="tabular-nums">
                                      {groupOnCount}/{groupIds.length}
                                    </span>
                                  ) : null}
                                  <SelectMark active={groupAllOn} />
                                </span>
                              </button>
                              <div className="grid gap-1.5">
                                {rowsOfGroup(s, group).map((row) => {
                                  const active = selectedRows.includes(row.id)
                                  return (
                                    <button
                                      key={row.id}
                                      type="button"
                                      onClick={() => toggleRow(s, row.id)}
                                      aria-pressed={active}
                                      className={cx(
                                        'choice group flex items-center gap-2.5 px-2.5 py-2 text-left',
                                        active && 'choice-active',
                                      )}
                                    >
                                      <SelectMark active={active} />
                                      <span className="min-w-0">
                                        <span className="block text-[13px] leading-tight font-medium text-ink">
                                          {t.rows[row.id].label}
                                        </span>
                                        <span className="font-jp mt-0.5 block text-[10px] leading-tight text-faint">
                                          {row.gojuon}
                                        </span>
                                      </span>
                                      <span className="ml-auto flex shrink-0 gap-1">
                                        {row.items.map((item) => (
                                          <span
                                            key={item.id}
                                            className="flex flex-col items-center"
                                            style={{ width: item.kana.length > 1 ? '2rem' : '1.1rem' }}
                                          >
                                            <span
                                              className={cx(
                                                'font-jp leading-none',
                                                item.kana.length > 1 ? 'text-[12px]' : 'text-[15px]',
                                                active ? 'text-ink' : 'text-ink-soft',
                                              )}
                                            >
                                              {item.kana}
                                            </span>
                                            <span className="mt-0.5 text-[8px] leading-none text-faint">
                                              {item.romaji}
                                            </span>
                                          </span>
                                        ))}
                                      </span>
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                            )
                          })}
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>

              <section className="border-t border-line pt-6">
                <div className="flex items-baseline justify-between gap-3">
                  <SectionHead index="03" title={t.practice.sectionMode} />
                  <button
                    type="button"
                    onClick={toggleAllModes}
                    className="cursor-pointer text-xs font-medium text-shu underline decoration-shu/40 underline-offset-4 transition-colors hover:decoration-shu"
                  >
                    {allKanaModesSelected ? t.practice.selectNone : t.practice.selectAll}
                  </button>
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {PRACTICE_MODE_IDS.map((id) => {
                    const active = config.modes.includes(id)
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleMode(id)}
                        aria-pressed={active}
                        className={cx('choice group relative px-4 py-3 text-left', active && 'choice-active')}
                      >
                        <span className="flex items-center justify-between gap-3">
                          <span className="flex min-h-7 flex-wrap items-center gap-2">
                            <ModeExample id={id} />
                          </span>
                          <SelectMark active={active} />
                        </span>
                        <span className="mt-2 block text-sm font-medium text-ink">{t.practice.modes[id].label}</span>
                        <span className="mt-1 block text-[11px] leading-snug text-muted">
                          {t.practice.modes[id].hint}
                        </span>
                      </button>
                    )
                  })}
                </div>
                {listenPossible(config.modes) && jaVoice === false && config.modes.length > 0 && (
                  <p className="mt-3 border border-gold/40 bg-gold/[0.08] px-3 py-2 text-[11px] leading-relaxed text-gold">
                    {t.practice.noVoiceWarning}
                  </p>
                )}
              </section>

              <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-ink">{t.practice.poolSummary(pool.length)}</p>
                  <p className="mt-1 text-xs text-faint">
                    {pool.length === 0
                      ? t.practice.poolEmptyHint
                      : config.modes.length === 0
                        ? t.practice.modesEmptyHint
                        : drawOnlyBlocked
                          ? t.practice.drawNeedsStrokesHint
                          : t.practice.poolReadyHint}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={kanaStartDisabled}
                  onClick={() => start(config)}
                  className="btn btn-primary btn-lg shrink-0"
                >
                  {t.practice.start}
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <section className="border-t border-line pt-6">
                <SectionHead index="01" title={t.practice.sectionScript} />
                <div className="mt-4 grid grid-cols-2 gap-2 sm:max-w-md">
                  {SCRIPTS.map((sc) => {
                    const active = wordConfig.scripts.includes(sc)
                    return (
                      <button
                        key={sc}
                        type="button"
                        onClick={() => toggleWordScript(sc)}
                        aria-pressed={active}
                        className={cx('choice group flex items-center gap-2.5 px-3 py-3 text-left', active && 'choice-active')}
                      >
                        <span
                          className={cx(
                            'font-serif text-2xl leading-none',
                            active ? (sc === 'hiragana' ? 'text-shu' : 'text-ai') : 'text-faint',
                          )}
                        >
                          {SCRIPT_KANA[sc]}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[13px] leading-tight font-medium text-ink">
                            {t.scripts[sc].name}
                          </span>
                          <span className="font-jp mt-0.5 block text-[10px] leading-tight text-faint">
                            {t.scripts[sc].jp}
                          </span>
                        </span>
                        <span className="ml-auto">
                          <SelectMark active={active} />
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>

              <section className="border-t border-line pt-6">
                <SectionHead index="02" title={t.practice.sectionWords} />
                {wordConfig.scripts.length === 0 ? (
                  <p className="mt-4 text-sm text-faint">{t.practice.wordScriptEmptyHint}</p>
                ) : (
                  <div
                    className={cx(
                      'mt-4 grid gap-x-6 gap-y-6',
                      wordConfig.scripts.length > 1 && 'md:grid-cols-2',
                    )}
                  >
                    {SCRIPTS.filter((sc) => wordConfig.scripts.includes(sc)).map((sc) => {
                      const list = wordsOfScript(sc)
                      const selected = wordConfig.words[sc] ?? []
                      const allSelected = list.length > 0 && selected.length === list.length
                      return (
                        <div key={sc}>
                          <div className="mb-2 flex items-baseline justify-between gap-2">
                            <span className="flex items-baseline gap-1.5">
                              <span
                                className={cx(
                                  'font-serif text-base leading-none font-semibold',
                                  sc === 'hiragana' ? 'text-shu' : 'text-ai',
                                )}
                              >
                                {SCRIPT_KANA[sc]}
                              </span>
                              <span className="label text-faint">{t.scripts[sc].name}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleAllWords(sc)}
                              className="cursor-pointer text-xs font-medium text-shu underline decoration-shu/40 underline-offset-4 transition-colors hover:decoration-shu"
                            >
                              {allSelected ? t.practice.selectNone : t.practice.selectAll}
                            </button>
                          </div>
                          <div className="grid gap-1">
                            {WORD_THEMES.map((theme) => {
                              const items = list.filter((w) => w.theme === theme.id)
                              if (items.length === 0) return null
                              const ids = items.map((w) => w.id)
                              const allOn = ids.every((id) => selected.includes(id))
                              const onCount = ids.filter((id) => selected.includes(id)).length
                              return (
                                <div key={theme.id} className="mt-2 first:mt-0">
                                  <button
                                    type="button"
                                    onClick={() => toggleThemeWords(sc, theme.id)}
                                    aria-pressed={allOn}
                                    className="mb-1 flex w-full cursor-pointer items-center justify-between gap-2 rounded-[3px] px-1 py-0.5 text-left"
                                  >
                                    <span className="flex items-baseline gap-1.5">
                                      <span aria-hidden="true" className="text-sm leading-none">
                                        {theme.emoji}
                                      </span>
                                      <span className="label text-ink">{t.wordThemes[theme.id]}</span>
                                    </span>
                                    <span className="flex items-center gap-1.5 text-[11px] text-faint">
                                      {onCount > 0 && onCount < ids.length ? (
                                        <span className="tabular-nums">
                                          {onCount}/{ids.length}
                                        </span>
                                      ) : null}
                                      <SelectMark active={allOn} />
                                    </span>
                                  </button>
                                  <div className="grid gap-1">
                                    {items.map((w) => {
                                      const active = selected.includes(w.id)
                                      return (
                                        <button
                                          key={w.id}
                                          type="button"
                                          onClick={() => {
                                            if (!active) speak(w.kana)
                                            toggleWord(sc, w.id)
                                          }}
                                          aria-pressed={active}
                                          className={cx(
                                            'choice group flex items-center gap-2 px-2 py-1.5 text-left',
                                            active && 'choice-active',
                                          )}
                                        >
                                          <SelectMark active={active} />
                                          <span aria-hidden="true" className="text-sm leading-none">
                                            {w.emoji}
                                          </span>
                                          <span className="min-w-0">
                                            <span
                                              className={cx(
                                                'block font-jp text-[14px] leading-tight',
                                                active ? 'text-ink' : 'text-ink-soft',
                                              )}
                                            >
                                              {w.kana}
                                            </span>
                                            <span className="mt-0.5 block truncate text-[10px] leading-tight text-faint">
                                              {w.romaji} · {lang === 'fr' ? w.fr : w.en}
                                            </span>
                                          </span>
                                        </button>
                                      )
                                    })}
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>

              <section className="border-t border-line pt-6">
                <div className="flex items-baseline justify-between gap-3">
                  <SectionHead index="03" title={t.practice.sectionMode} />
                  <button
                    type="button"
                    onClick={toggleAllWordModes}
                    className="cursor-pointer text-xs font-medium text-shu underline decoration-shu/40 underline-offset-4 transition-colors hover:decoration-shu"
                  >
                    {allWordModesSelected ? t.practice.selectNone : t.practice.selectAll}
                  </button>
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {WORD_PRACTICE_MODE_IDS.map((id) => {
                    const active = wordConfig.modes.includes(id)
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleWordMode(id)}
                        aria-pressed={active}
                        className={cx('choice group relative px-4 py-3 text-left', active && 'choice-active')}
                      >
                        <span className="flex items-center justify-between gap-3">
                          <span className="flex min-h-7 flex-wrap items-center gap-2">
                            <WordModeExample id={id} />
                          </span>
                          <SelectMark active={active} />
                        </span>
                        <span className="mt-2 block text-sm font-medium text-ink">
                          {t.practice.wordModes[id].label}
                        </span>
                        <span className="mt-1 block text-[11px] leading-snug text-muted">
                          {t.practice.wordModes[id].hint}
                        </span>
                      </button>
                    )
                  })}
                </div>
                {listenPossible(wordConfig.modes) && jaVoice === false && wordConfig.modes.length > 0 && (
                  <p className="mt-3 border border-gold/40 bg-gold/[0.08] px-3 py-2 text-[11px] leading-relaxed text-gold">
                    {t.practice.noVoiceWarning}
                  </p>
                )}
              </section>

              <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-ink">
                    {t.practice.wordPoolSummary(wordPool.length, wordConfig.scripts.length)}
                  </p>
                  <p className="mt-1 text-xs text-faint">
                    {wordPool.length === 0
                      ? t.practice.wordPoolEmptyHint
                      : wordConfig.scripts.length === 0
                        ? t.practice.wordScriptEmptyHint
                        : wordConfig.modes.length === 0
                          ? t.practice.modesEmptyHint
                          : t.practice.poolReadyHint}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={wordsStartDisabled}
                  onClick={() => startWords(wordConfig)}
                  className="btn btn-primary btn-lg shrink-0"
                >
                  {t.practice.start}
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    )
  })()

  /* ------------------------------- JOUER ------------------------------- */

  let playingScreen: ReactNode = null
  if (stage === 'playing' && session && question) {
    const correctSoFar = answers.filter((a) => a.correct).length
    const info = question.kind === 'kana' ? t.practice.modes[question.mode] : t.practice.wordModes[question.mode]
    const answered = outcome !== null
    const wasCorrect = outcome?.correct ?? false
    const isMcq = question.options.length > 0
    const optionList: Array<Kana | Word> = question.options
    const targetHasStrokes = question.kind === 'kana' && Boolean(getStrokes(question.target.kana))
    const wordDisplay = question.kind === 'word' ? question.target.kana : ''
    const wordKanaSize = (k: string) =>
      k.length >= 5
        ? 'text-[2rem] sm:text-[2.6rem]'
        : k.length > 2
          ? 'text-[3.2rem] sm:text-[4.2rem]'
          : k.length > 1
            ? 'text-[4rem] sm:text-[5.2rem]'
            : 'text-[5rem] sm:text-[6.5rem]'
    const romajiSize = (r: string) =>
      r.length > 9
        ? 'text-3xl sm:text-4xl'
        : r.length > 6
          ? 'text-4xl sm:text-5xl'
          : 'text-5xl sm:text-6xl'
    const keyboardHint = isMcq
      ? t.practice.keyboardHint
      : question.kind === 'kana'
        ? question.mode === 'kana-to-typing'
          ? t.practice.keyboardHintTyping
          : question.mode === 'romaji-to-kana-typing'
            ? t.practice.keyboardHintCompose
            : t.practice.keyboardHintDraw
        : question.mode === 'word-to-typing'
          ? t.practice.keyboardHintTyping
          : t.practice.keyboardHintCompose
    const wrongAnswer =
      answered && !wasCorrect && outcome
        ? (() => {
            if (outcome.chosen) {
              const chosen = outcome.chosen
              return (
                <span className="flex flex-col items-center gap-0.5">
                  <span className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5">
                    <span>{t.practice.youAnswered}</span>
                    <strong className="font-jp text-sm leading-none font-semibold text-ink">
                      {chosen.kana}
                    </strong>
                    <span className="font-serif">({chosen.romaji})</span>
                  </span>
                  {question.kind === 'word' && (
                    <span className="text-[11px] leading-snug text-faint">
                      {t.practice.wordMeaningLine(
                        (chosen as Word).emoji,
                        lang === 'fr' ? (chosen as Word).fr : (chosen as Word).en,
                      )}
                    </span>
                  )}
                </span>
              )
            }
            const q = question
            if (q.kind === 'kana') {
              if (q.mode === 'kana-to-typing') {
                const typedValue = outcome.typed ?? ''
                const typedKana = findKanaByRomaji(typedValue, q.target.script)
                return typedKana ? (
                  <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    <span>{t.practice.youAnswered}</span>
                    <strong className="font-jp text-sm leading-none font-semibold text-ink">
                      {typedKana.kana}
                    </strong>
                    <span className="font-serif">({typedValue})</span>
                  </span>
                ) : (
                  t.practice.answeredWrong(typedValue || '—')
                )
              }
              if (q.mode === 'romaji-to-kana-typing') {
                const typedKana = outcome.typed ?? ''
                if (!typedKana) return t.practice.answeredWrong('—')
                const phonetic = kanaToRomaji(typedKana)
                return (
                  <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    <span>{t.practice.youAnswered}</span>
                    <strong className="font-jp text-sm leading-none font-semibold text-ink">
                      {typedKana}
                    </strong>
                    {phonetic && <span className="font-serif">({phonetic})</span>}
                  </span>
                )
              }
              return outcome.helped ? t.practice.answeredHelp : t.practice.answeredDraw
            }
            if (q.mode === 'word-to-typing') {
              const typedValue = outcome.typed ?? ''
              const matched = findWordByRomaji(typedValue)
              return matched ? (
                <span className="flex flex-col items-center gap-0.5">
                  <span className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5">
                    <span>{t.practice.youAnswered}</span>
                    <strong className="font-jp text-sm leading-none font-semibold text-ink">
                      {matched.kana}
                    </strong>
                    <span className="font-serif">({typedValue})</span>
                  </span>
                  <span className="text-[11px] leading-snug text-faint">
                    {t.practice.wordMeaningLine(matched.emoji, lang === 'fr' ? matched.fr : matched.en)}
                  </span>
                </span>
              ) : (
                t.practice.answeredWrong(typedValue || '—')
              )
            }
            // Composition en kana : phonétique de la réponse saisie (mot connu ou non)
            const typedKana = outcome.typed ?? ''
            if (!typedKana) return t.practice.answeredWrong('—')
            const composed = WORDS.find((w) => w.script === q.script && w.kana === typedKana)
            const phonetic = composed ? composed.romaji : kanaToRomaji(typedKana)
            return (
              <span className="flex flex-col items-center gap-0.5">
                <span className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5">
                  <span>{t.practice.youAnswered}</span>
                  <strong className="font-jp text-sm leading-none font-semibold text-ink">
                    {typedKana}
                  </strong>
                  {phonetic && <span className="font-serif">({phonetic})</span>}
                </span>
                {composed && (
                  <span className="text-[11px] leading-snug text-faint">
                    {t.practice.wordMeaningLine(composed.emoji, lang === 'fr' ? composed.fr : composed.en)}
                  </span>
                )}
              </span>
            )
          })()
        : null

    playingScreen = (
      <>
        <div className="mx-auto w-full max-w-2xl px-5 py-8 sm:px-8" inert={answered}>
          <div className="mb-5 flex items-center justify-between gap-3 text-sm">
          <button
            type="button"
            onClick={quit}
            className="inline-flex cursor-pointer items-center gap-1 text-muted transition-colors hover:text-ink"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            {t.practice.quit}
          </button>
          <span className="text-muted tabular-nums">
            {t.practice.questionNumber(index + 1)}
            <span className="mx-1.5 text-faint">·</span>
            <span className="font-medium text-ink">{t.practice.score(correctSoFar)}</span>
            {session.label && <span className="ml-2 hidden text-shu sm:inline">· {session.label}</span>}
          </span>
          <button type="button" onClick={finish} className="btn btn-outline btn-sm">
            {t.practice.finish}
          </button>
        </div>

        <div className="border border-line bg-surface px-5 py-7 sm:px-8 sm:py-9">
          <div className="text-center">
            <p className="label text-shu">{info.label}</p>
            <p className="mt-2 text-sm text-muted">{info.prompt}</p>

            {/* Écriture demandée pour les questions de mots et le mode « Écrire un kana » */}
            {(() => {
              const shownScript =
                question.kind === 'word'
                  ? question.script
                  : question.mode === 'romaji-to-kana-typing'
                    ? question.target.script
                    : null
              if (!shownScript) return null
              return (
                <div className="mt-3 flex items-center justify-center">
                  <span
                    className={cx(
                      'label rounded-[3px] border px-2 py-1 text-[10px] leading-none',
                      shownScript === 'hiragana'
                        ? 'border-shu/45 bg-shu/[0.07] text-shu'
                        : 'border-ai/45 bg-ai/[0.07] text-ai',
                    )}
                  >
                    {t.scripts[shownScript].name}
                  </span>
                </div>
              )
            })()}

            {/* Lire un kana */}
            {question.kind === 'kana' && question.mode === 'kana-to-romaji' && (
              <div className="flex min-h-44 items-center justify-center py-6">
                <span
                  className={cx(
                    'font-serif leading-none font-medium text-ink',
                    question.target.kana.length > 1
                      ? 'text-[4.5rem] sm:text-[5.5rem]'
                      : 'text-[6.5rem] sm:text-[8rem]',
                  )}
                >
                  {question.target.kana}
                </span>
              </div>
            )}

            {/* Écrire la lecture (champ texte) */}
            {question.kind === 'kana' && question.mode === 'kana-to-typing' && (
              <div className="py-5">
                <div className="flex min-h-40 items-center justify-center">
                  <span
                    className={cx(
                      'font-serif leading-none font-medium text-ink',
                      question.target.kana.length > 1
                        ? 'text-[4.5rem] sm:text-[5.5rem]'
                        : 'text-[6.5rem] sm:text-[8rem]',
                    )}
                  >
                    {question.target.kana}
                  </span>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    submitTyping()
                  }}
                  className="mx-auto flex w-full max-w-xs flex-col gap-2"
                >
                  <input
                    ref={inputRef}
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    disabled={answered}
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder={t.practice.typePlaceholder}
                    aria-label={t.practice.typeAria}
                    className="w-full rounded-[3px] border border-line-strong bg-paper px-4 py-3 text-center font-serif text-2xl text-ink outline-none placeholder:text-faint focus:border-ink disabled:opacity-60"
                  />
                  {!answered && (
                    <button type="submit" disabled={typed.trim() === ''} className="btn btn-primary">
                      {t.practice.typeCheck}
                    </button>
                  )}
                </form>
              </div>
            )}

            {/* Retrouver le kana (le son est joué automatiquement) */}
            {question.kind === 'kana' && question.mode === 'romaji-to-kana' && (
              <div className="flex min-h-44 flex-col items-center justify-center gap-4 py-6">
                <span className={cx('font-serif leading-none font-medium text-ink', romajiSize(question.target.romaji))}>
                  <MacronText text={question.target.romaji} />
                </span>
                <button
                  type="button"
                  onClick={() => speak(question.target.kana)}
                  className="grid h-11 w-11 cursor-pointer place-items-center rounded-[4px] border border-line-strong bg-paper text-shu transition-colors hover:bg-ink hover:text-paper"
                  aria-label={t.practice.listenAria}
                  title={t.practice.listenAria}
                >
                  <SpeakerIcon className="h-5 w-5" />
                </button>
              </div>
            )}

            {/* Écouter un son */}
            {question.kind === 'kana' && question.mode === 'listen-to-kana' && (
              <div className="flex min-h-44 items-center justify-center py-6">
                <button
                  type="button"
                  onClick={() => speak(question.target.kana)}
                  className="grid h-28 w-28 cursor-pointer place-items-center rounded-[4px] border border-line-strong bg-paper text-shu transition-colors duration-150 hover:bg-ink hover:text-paper active:scale-95"
                  aria-label={t.practice.listenAria}
                  title={t.practice.listenAria}
                >
                  <SpeakerIcon className="h-11 w-11" />
                </button>
              </div>
            )}

            {/* Dessiner le kana : chaque trait est vérifié automatiquement */}
            {question.kind === 'kana' && question.mode === 'romaji-to-drawing' && (
              <div className="py-2">
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 pb-3">
                  <span
                    className={cx(
                      'label rounded-[3px] border px-2 py-1 text-[10px] leading-none',
                      question.target.script === 'hiragana'
                        ? 'border-shu/45 bg-shu/[0.07] text-shu'
                        : 'border-ai/45 bg-ai/[0.07] text-ai',
                    )}
                  >
                    {t.scripts[question.target.script].name}
                  </span>
                  <span className="font-serif text-4xl leading-none font-medium text-ink sm:text-5xl">
                    {question.target.romaji}
                  </span>
                  <button
                    type="button"
                    onClick={() => speak(question.target.kana)}
                    className="grid h-10 w-10 cursor-pointer place-items-center rounded-[4px] border border-line-strong bg-paper text-shu transition-colors hover:bg-ink hover:text-paper"
                    aria-label={t.practice.listenAria}
                    title={t.practice.listenAria}
                  >
                    <SpeakerIcon className="h-4 w-4" />
                  </button>
                </div>

                <div className="relative mx-auto w-full max-w-[230px]">
                  <WritingPad
                    key={question.key}
                    ref={drawRef}
                    kana={question.key}
                    showGuide={false}
                    ariaLabel={t.practice.drawAria}
                    accent={question.target.script === 'hiragana' ? 'shu' : 'ai'}
                    onStrokesChange={setDrawStrokes}
                    onStrokeEnd={handleDrawStroke}
                  />
                  {drawHelp && drawRefSvg && !answered && (
                    <svg
                      viewBox={drawRefSvg.vb}
                      className={cx(
                        'pointer-events-none absolute inset-0 h-full w-full',
                        question.target.script === 'hiragana' ? 'text-shu/50' : 'text-ai/50',
                      )}
                      aria-hidden="true"
                    >
                      <path
                        d={drawRefSvg.strokes[drawValidated] ?? ''}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeDasharray="5 6"
                      />
                    </svg>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !drawHelp
                      setDrawHelp(next)
                      if (next) setDrawHelped(true)
                    }}
                    aria-pressed={drawHelp}
                    disabled={answered}
                    className={cx('btn btn-sm cursor-pointer', drawHelp ? 'btn-primary' : 'btn-outline')}
                    title={t.practice.drawHelpAria}
                  >
                    <EyeIcon className="h-4 w-4" />
                    {t.practice.drawHelp}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      drawRef.current?.clear()
                      drawValidatedRef.current = 0
                      setDrawValidated(0)
                      setDrawHint(false)
                      setDrawStrokes(0)
                    }}
                    disabled={(drawStrokes === 0 && drawValidated === 0) || answered}
                    className="btn btn-ghost btn-sm"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                    {t.practice.drawClear}
                  </button>
                </div>
                <p className="mt-1.5 text-center text-xs leading-relaxed text-muted">
                  {t.practice.drawProgress(drawValidated, drawRefStrokes.length)}
                </p>
                {drawHint && (
                  <p className="mt-1 text-center text-xs leading-relaxed text-shu">
                    {drawHelp ? t.practice.drawWrongStrokeHelp : t.practice.drawWrongStroke}
                  </p>
                )}
                {drawHelped && (
                  <p className="mt-1 text-center text-xs leading-relaxed text-gold">
                    {t.practice.drawHelpPenalty}
                  </p>
                )}
              </div>
            )}
            {/* ---- Modes sur les mots ---- */}

            {/* Lire un mot */}
            {question.kind === 'word' && question.mode === 'word-to-romaji' && (
              <div className="flex min-h-44 items-center justify-center py-6">
                <span
                  className={cx('font-jp leading-none font-medium text-ink', wordKanaSize(wordDisplay))}
                >
                  {wordDisplay}
                </span>
              </div>
            )}

            {/* Retrouver un mot (le son est joué automatiquement) */}
            {question.kind === 'word' && question.mode === 'romaji-to-word' && (
              <div className="flex min-h-44 flex-col items-center justify-center gap-3 py-6">
                <span className={cx('font-serif leading-none font-medium text-ink', romajiSize(question.target.romaji))}>
                  <MacronText text={question.target.romaji} />
                </span>
                <button
                  type="button"
                  onClick={() => speak(question.target.kana)}
                  className="grid h-11 w-11 cursor-pointer place-items-center rounded-[4px] border border-line-strong bg-paper text-shu transition-colors hover:bg-ink hover:text-paper"
                  aria-label={t.practice.listenAria}
                  title={t.practice.listenAria}
                >
                  <SpeakerIcon className="h-5 w-5" />
                </button>
              </div>
            )}

            {/* Écouter un mot */}
            {question.kind === 'word' && question.mode === 'listen-to-word' && (
              <div className="flex min-h-44 items-center justify-center py-6">
                <button
                  type="button"
                  onClick={() => speak(question.target.kana)}
                  className="grid h-28 w-28 cursor-pointer place-items-center rounded-[4px] border border-line-strong bg-paper text-shu transition-colors duration-150 hover:bg-ink hover:text-paper active:scale-95"
                  aria-label={t.practice.listenAria}
                  title={t.practice.listenAria}
                >
                  <SpeakerIcon className="h-11 w-11" />
                </button>
              </div>
            )}

            {/* Écrire la lecture d'un mot (champ texte) */}
            {question.kind === 'word' && question.mode === 'word-to-typing' && (
              <div className="py-5">
                <div className="flex min-h-40 items-center justify-center">
                  <span
                    className={cx('font-jp leading-none font-medium text-ink', wordKanaSize(wordDisplay))}
                  >
                    {wordDisplay}
                  </span>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    submitTyping()
                  }}
                  className="mx-auto flex w-full max-w-xs flex-col gap-2"
                >
                  <input
                    ref={inputRef}
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    disabled={answered}
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder={t.practice.typePlaceholderWord}
                    aria-label={t.practice.typeAria}
                    className="w-full rounded-[3px] border border-line-strong bg-paper px-4 py-3 text-center font-serif text-2xl text-ink outline-none placeholder:text-faint focus:border-ink disabled:opacity-60"
                  />
                  {!answered && (
                    <button type="submit" disabled={typed.trim() === ''} className="btn btn-primary">
                      {t.practice.typeCheck}
                    </button>
                  )}
                </form>
              </div>
            )}

            {/* Écrire en japonais : composer le mot avec les kana */}
            {question.kind === 'word' && question.mode === 'romaji-to-kana-typing' && (
              <div className="py-5">
                <div className="flex min-h-24 flex-col items-center justify-center gap-1.5">
                  <span className={cx('font-serif leading-none font-medium text-ink', romajiSize(question.target.romaji))}>
                    <MacronText text={question.target.romaji} />
                  </span>
                </div>

                <div className="mx-auto mt-4 w-full max-w-sm">
                  <input
                    value={typed}
                    onChange={(e) => {
                      if (lockedRef.current) return
                      setTyped(e.target.value.slice(0, 12))
                    }}
                    onKeyDown={(e) => {
                      if (e.key !== 'Enter') return
                      // Pendant la composition IME (clavier japonais), Entrée valide la conversion, pas la réponse
                      const composing = e.nativeEvent.isComposing || e.keyCode === 229
                      if (composing) return
                      e.preventDefault()
                      submitCompose()
                    }}
                    ref={inputRef}
                    disabled={answered}
                    lang="ja"
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder={t.practice.composeEmpty}
                    aria-label={t.practice.composeAria}
                    className="min-h-[3.6rem] w-full rounded-[3px] border border-line-strong bg-paper px-4 py-2 text-center font-jp text-3xl leading-none tracking-wide text-ink outline-none placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:text-faint focus:border-ink disabled:opacity-60"
                  />
                  {!answered && (
                    <>
                      <div className="mt-2 flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={backspaceKana}
                          disabled={typed.length === 0}
                          aria-label={t.practice.composeBackspace}
                          title={t.practice.composeBackspace}
                          className="btn btn-outline btn-sm"
                        >
                          ⌫
                        </button>
                        <button
                          type="button"
                          onClick={() => setTyped('')}
                          disabled={typed.length === 0}
                          className="btn btn-ghost btn-sm"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                          {t.practice.composeClear}
                        </button>
                        <button
                          type="button"
                          onClick={submitCompose}
                          disabled={typed.length === 0}
                          className="btn btn-primary btn-sm"
                        >
                          {t.practice.composeValidate}
                        </button>
                      </div>

                      <div className="mt-4 rounded-[3px] border border-line bg-paper p-2">
                        <ComposeKeypad script={question.script} onKey={appendKana} />
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
            {/* Écrire un kana : composer le kana (clavier japonais ou pavé) */}
            {question.kind === 'kana' && question.mode === 'romaji-to-kana-typing' && (
              <div className="py-5">
                <div className="flex min-h-24 flex-col items-center justify-center gap-1.5">
                  <span className={cx('font-serif leading-none font-medium text-ink', romajiSize(question.target.romaji))}>
                    <MacronText text={question.target.romaji} />
                  </span>
                </div>

                <div className="mx-auto mt-4 w-full max-w-sm">
                  <input
                    value={typed}
                    onChange={(e) => {
                      if (lockedRef.current) return
                      setTyped(e.target.value.slice(0, 4))
                    }}
                    onKeyDown={(e) => {
                      if (e.key !== 'Enter') return
                      // Pendant la composition IME (clavier japonais), Entrée valide la conversion, pas la réponse
                      const composing = e.nativeEvent.isComposing || e.keyCode === 229
                      if (composing) return
                      e.preventDefault()
                      submitCompose()
                    }}
                    ref={inputRef}
                    disabled={answered}
                    lang="ja"
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder={t.practice.composeEmpty}
                    aria-label={t.practice.composeAria}
                    className="min-h-[3.6rem] w-full rounded-[3px] border border-line-strong bg-paper px-4 py-2 text-center font-jp text-3xl leading-none tracking-wide text-ink outline-none placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:text-faint focus:border-ink disabled:opacity-60"
                  />
                  {!answered && (
                    <>
                      <div className="mt-2 flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={backspaceKana}
                          disabled={typed.length === 0}
                          aria-label={t.practice.composeBackspace}
                          title={t.practice.composeBackspace}
                          className="btn btn-outline btn-sm"
                        >
                          ⌫
                        </button>
                        <button
                          type="button"
                          onClick={() => setTyped('')}
                          disabled={typed.length === 0}
                          className="btn btn-ghost btn-sm"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                          {t.practice.composeClear}
                        </button>
                        <button
                          type="button"
                          onClick={submitCompose}
                          disabled={typed.length === 0}
                          className="btn btn-primary btn-sm"
                        >
                          {t.practice.composeValidate}
                        </button>
                      </div>

                      <div className="mt-4 rounded-[3px] border border-line bg-paper p-2">
                        <ComposeKeypad script={question.target.script} onKey={appendKana} withLong={false} />
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {isMcq && (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {optionList.map((opt, i) => {
                const isTarget = opt.id === question.target.id
                const isChosen = outcome?.chosen?.id === opt.id
                const optKana = opt.kana
                const state = !answered ? 'idle' : isTarget ? 'correct' : isChosen ? 'wrong' : 'dim'
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-disabled={answered}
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
                    {(question.kind === 'word' && question.mode === 'word-to-romaji') ||
                    (question.kind === 'kana' && question.mode === 'kana-to-romaji') ? (
                      <span
                        className={cx(
                          'font-medium',
                          opt.romaji.length > 8 ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl',
                        )}
                      >
                        {opt.romaji}
                      </span>
                    ) : (
                      <span
                        className={cx('font-jp leading-none', optKana.length > 1 ? 'text-3xl' : 'text-3xl sm:text-4xl')}
                      >
                        {optKana}
                      </span>
                    )}
                    {state === 'correct' && (
                      <CheckIcon className="absolute top-2.5 right-2.5 h-4 w-4 text-jade" />
                    )}
                    {state === 'wrong' && <XIcon className="absolute top-2.5 right-2.5 h-4 w-4 text-shu" />}
                  </button>
                )
              })}
            </div>
          )}

        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-faint">
          <KeyboardIcon className="h-3.5 w-3.5" />
          {keyboardHint}
        </p>
        </div>

        {/* Écran de retour après la réponse : docké en bas, fenêtre légèrement teintée */}
        {answered && outcome && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-[68] bg-black/35 backdrop-blur-[1px]"
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label={wasCorrect ? t.practice.goodAnswer : t.practice.correctWas}
              className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain"
            >
              <div className="flex min-h-full flex-col justify-end p-3 pb-[calc(0.85rem+env(safe-area-inset-bottom))] sm:p-5">
                <div
                  className={cx(
                    'animate-fade-in relative mx-auto w-full max-w-md rounded-[4px] border px-5 pt-6 pb-5 text-center shadow-[0_18px_55px_rgba(0,0,0,0.4)]',
                    wasCorrect ? 'result-good' : 'result-bad',
                  )}
                >
                  <ResultSeal correct={wasCorrect} />
                  <p
                    className={cx(
                      'mt-3 font-serif text-lg font-semibold',
                      wasCorrect ? 'text-jade' : 'text-shu',
                    )}
                  >
                    {wasCorrect ? t.practice.goodAnswer : t.practice.correctWas}
                  </p>
                  <p className="mt-1.5 flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-1">
                    <span
                      className={cx(
                        'font-serif leading-none font-medium text-ink',
                        question.kind === 'word'
                          ? wordDisplay.length >= 5
                            ? 'text-2xl'
                            : wordDisplay.length > 2
                              ? 'text-3xl'
                              : 'text-4xl'
                          : question.target.kana.length > 1
                            ? 'text-4xl'
                            : 'text-5xl',
                      )}
                    >
                      {question.kind === 'word' ? wordDisplay : question.target.kana}
                    </span>
                    <span className="font-serif text-2xl text-muted">(<MacronText text={question.target.romaji} />)</span>
                  </p>
                  {question.kind === 'word' && (
                    <p className="mt-1.5 text-sm text-muted">
                      {t.practice.wordMeaningLine(
                        question.target.emoji,
                        lang === 'fr' ? question.target.fr : question.target.en,
                      )}
                    </p>
                  )}
                  {!wasCorrect && wrongAnswer && (
                    <p className="mt-2 text-sm leading-relaxed text-muted">{wrongAnswer}</p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      data-advance-ignore="true"
                      onClick={() => speak(question.target.kana)}
                      className="btn btn-outline btn-sm"
                      aria-label={t.practice.listenAnswerAria}
                      title={t.practice.listenAnswerAria}
                    >
                      <SpeakerIcon className="h-4 w-4" />
                      {t.practice.listenAnswer}
                    </button>
                    {targetHasStrokes && (
                      <button
                        type="button"
                        data-advance-ignore="true"
                        onClick={() => setShowWriting((v) => !v)}
                        aria-pressed={showWriting}
                        className={cx('btn btn-sm cursor-pointer', showWriting ? 'btn-primary' : 'btn-outline')}
                        aria-label={t.practice.showWritingAria}
                        title={t.practice.showWritingAria}
                      >
                        <PenIcon className="h-4 w-4" />
                        {t.practice.showWriting}
                      </button>
                    )}
                  </div>

                  {showWriting && targetHasStrokes && (
                    <div
                      ref={writingPanelRef}
                      className="mt-4 border-t border-line pt-4"
                      data-advance-ignore="true"
                    >
                      <div className="mx-auto w-full max-w-[190px]">
                        <StrokePlayer
                          key={question.key}
                          kana={question.target.kana}
                          autoPlay
                          accent={question.target.script === 'hiragana' ? 'shu' : 'ai'}
                        />
                      </div>
                    </div>
                  )}

                  <p className="mt-4 text-xs text-faint">{t.practice.clickHint}</p>
                </div>
              </div>
            </div>
          </>
        )}
      </>
    )
  }

  /* ------------------------------- TERMINÉ ------------------------------- */

  let doneScreen: ReactNode = null
  if (stage === 'done' && session) {
    const total = answers.length
    const score = answers.filter((a) => a.correct).length
    const pct = total > 0 ? Math.round((score / total) * 100) : 0
    const mistakes = answers.filter((a) => !a.correct)

    const uniqueMistakes: Array<Kana | Word> = []
    const seenIds = new Set<string>()
    for (const m of mistakes) {
      const tgt = m.question.target
      if (!seenIds.has(tgt.id)) {
        seenIds.add(tgt.id)
        uniqueMistakes.push(tgt)
      }
    }

    const message =
      pct === 100
        ? t.practice.done.perfect
        : pct >= 80
          ? t.practice.done.great
          : pct >= 60
            ? t.practice.done.good
            : t.practice.done.keepGoing

    const meaningOf = (w: Word): string => t.practice.wordMeaningLine(w.emoji, lang === 'fr' ? w.fr : w.en)
    const mistakeLine = (m: Answer): string => {
      const q = m.question
      if (m.chosen) {
        const suffix = q.kind === 'word' ? ` · ${meaningOf(m.chosen as Word)}` : ''
        return t.practice.answeredWrong(`${m.chosen.kana} (${m.chosen.romaji})${suffix}`)
      }
      if (q.kind === 'kana') {
        if (q.mode === 'kana-to-typing') {
          const typedValue = m.typed ?? '—'
          const typedKana = findKanaByRomaji(typedValue, q.target.script)
          return t.practice.answeredWrong(typedKana ? `${typedKana.kana} (${typedValue})` : typedValue)
        }
        if (m.helped) return t.practice.answeredHelp
        return t.practice.answeredDraw
      }
      if (q.mode === 'word-to-typing') {
        const typedValue = m.typed ?? '—'
        const matched = findWordByRomaji(typedValue)
        return t.practice.answeredWrong(
          matched ? `${matched.kana} (${typedValue}) · ${meaningOf(matched)}` : typedValue,
        )
      }
      const composed = WORDS.find((w) => w.script === q.script && w.kana === m.typed)
      if (composed) {
        return t.practice.answeredWrong(`${composed.kana} (${composed.romaji}) · ${meaningOf(composed)}`)
      }
      const typedKana = m.typed ?? '—'
      const phonetic = m.typed ? kanaToRomaji(m.typed) : ''
      return t.practice.answeredWrong(phonetic ? `${typedKana} (${phonetic})` : typedKana)
    }

    doneScreen = (
      <div className="mx-auto w-full max-w-2xl px-5 py-9 sm:px-8">
        <div className="border border-line bg-surface">
          <div className="border-b border-line px-6 py-9 text-center">
            <p className="label text-shu">{t.practice.done.sessionDone}</p>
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
                <p className="label mt-1.5 text-faint">{t.practice.done.correctAnswers}</p>
              </div>
              <div className="px-4 py-3">
                <p className="font-serif text-2xl text-ink tabular-nums">{total - score}</p>
                <p className="label mt-1.5 text-faint">{t.practice.done.mistakes}</p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            {mistakes.length === 0 ? (
              <p className="border border-jade/35 bg-jade/[0.07] px-4 py-3 text-center text-sm text-jade">
                {t.practice.done.noMistakes}
              </p>
            ) : (
              <>
                <h2 className="mb-1 flex items-baseline gap-2 text-sm font-medium text-ink">
                  {t.practice.done.toReview}
                  <span className="text-xs font-normal text-faint">
                    {session.kind === 'kana'
                      ? t.practice.done.kanaCount(uniqueMistakes.length)
                      : t.practice.done.wordCount(uniqueMistakes.length)}
                  </span>
                </h2>
                <ul className="max-h-80 divide-y divide-line overflow-y-auto pr-1">
                  {mistakes.map((m, i) => (
                    <li key={`${m.question.key}-${i}`}>
                      <button
                        type="button"
                        onClick={() => speak(m.question.target.kana)}
                        aria-label={t.voice.testAria(m.question.target.kana)}
                        title={t.voice.testAria(m.question.target.kana)}
                        className="group flex w-full cursor-pointer items-center gap-3 py-2.5 text-left transition-colors hover:bg-ink/[0.04]"
                      >
                        <span className="shrink-0 font-jp text-2xl leading-none text-ink">
                          {m.question.target.kana}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm leading-snug font-medium break-words text-ink">
                            {m.question.target.romaji}
                            {m.question.kind === 'word' && (
                              <span className="ml-1.5 font-normal text-muted">
                                {t.practice.wordMeaningLine(
                                  m.question.target.emoji,
                                  lang === 'fr' ? m.question.target.fr : m.question.target.en,
                                )}
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block text-[11px] leading-snug break-words text-faint">
                            {mistakeLine(m)}
                          </span>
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
              </>
            )}

            <div className="mt-6 flex flex-wrap gap-2.5 border-t border-line pt-5">
              {mistakes.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    session.kind === 'kana'
                      ? start(session.config, uniqueMistakes as Kana[], t.practice.reviewSession)
                      : startWords(session.config, uniqueMistakes as Word[], t.practice.reviewSession)
                  }
                  className="btn btn-primary flex-1"
                >
                  {t.practice.done.reviewMistakes} ({uniqueMistakes.length})
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  session.kind === 'kana'
                    ? start(session.config, session.list, session.label)
                    : startWords(session.config, session.list, session.label)
                }
                className="btn btn-outline flex-1"
              >
                {t.practice.done.replay}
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
                {t.practice.done.newSession}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  /* ------------------------------ AFFICHAGE ------------------------------ */

  if (stage === 'config') return configScreen
  if (stage === 'playing' && playingScreen) return playingScreen
  if (stage === 'done' && doneScreen) return doneScreen
  return null
}
