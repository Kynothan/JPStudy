import { ALL_KANA, KANA_ROWS, type Kana, type KanaScript, type RowId } from '../data/kana'

export type QuizMode =
  | 'kana-to-romaji'
  | 'romaji-to-kana'
  | 'listen-to-kana'
  | 'kana-to-typing'
  | 'romaji-to-drawing'

export interface QuizConfig {
  /** Écritures incluses (hiragana et/ou katakana), cumulables */
  scripts: KanaScript[]
  /** Séries cochées, par écriture */
  rows: Record<KanaScript, RowId[]>
  /** Types de questions activés (au moins un) */
  modes: QuizMode[]
}

export interface Question {
  key: string
  mode: QuizMode
  target: Kana
  /** Choix proposés pour les QCM ; vide pour la saisie clavier et le dessin */
  options: Kana[]
}

export const QUIZ_MODE_IDS: QuizMode[] = [
  'kana-to-romaji',
  'romaji-to-kana',
  'listen-to-kana',
  'kana-to-typing',
  'romaji-to-drawing',
]

/** Modes à choix multiples (les autres se répondent au clavier ou au dessin) */
export const MCQ_MODES: QuizMode[] = ['kana-to-romaji', 'romaji-to-kana', 'listen-to-kana']

export function isMcqMode(mode: QuizMode): boolean {
  return MCQ_MODES.includes(mode)
}

/** Taille d'un lot de questions généré (la session illimitée en enchaîne autant qu'il faut) */
export const QUESTION_BATCH_SIZE = 12

let batchSeq = 0

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function getPool(cfg: Pick<QuizConfig, 'scripts' | 'rows'>): Kana[] {
  return cfg.scripts.flatMap((s) => {
    const rows = new Set<RowId>(cfg.rows[s])
    return KANA_ROWS[s]
      .filter((r) => rows.has(r.id))
      .flatMap((r) => r.items)
  })
}

/** Vrai si la saisie clavier correspond au rōmaji attendu (variantes Hepburn/Kunrei acceptées) */
export function typedAnswerMatches(input: string, target: Kana): boolean {
  const value = input.trim().toLowerCase().replace(/\s+/g, '')
  if (!value) return false
  return value === target.romaji || target.alts.includes(value)
}

/** Kana d'une écriture donnée dont la lecture (ou une variante) correspond à la saisie */
export function findKanaByRomaji(input: string, script: KanaScript): Kana | null {
  const value = input.trim().toLowerCase().replace(/\s+/g, '')
  if (!value) return null
  return (
    ALL_KANA.find(
      (k) => k.script === script && (k.romaji === value || k.alts.includes(value)),
    ) ?? null
  )
}

function makeOptions(target: Kana, preferredPool: Kana[]): Kana[] {
  const sameScriptAll = ALL_KANA.filter((k) => k.script === target.script && k.kana !== target.kana)
  const preferred = shuffle(preferredPool.filter((k) => k.script === target.script && k.kana !== target.kana))
  const picked: Kana[] = []
  const seen = new Set<string>([target.kana])
  for (const cand of [...preferred, ...shuffle(sameScriptAll)]) {
    if (picked.length >= 3) break
    if (seen.has(cand.kana)) continue
    seen.add(cand.kana)
    picked.push(cand)
  }
  return shuffle([target, ...picked])
}

/**
 * Construit un lot de questions (mode illimité : l'appelant en enchaîne autant
 * qu'il faut). `poolOverride` restreint les kana interrogés (ex. révision des
 * erreurs).
 */
export function buildQuestions(cfg: QuizConfig, poolOverride?: Kana[]): Question[] {
  if (cfg.modes.length === 0) return []
  const fullPool = getPool(cfg)
  const basePool = poolOverride && poolOverride.length > 0 ? poolOverride : fullPool
  if (basePool.length === 0) return []

  const count = poolOverride
    ? Math.max(poolOverride.length * 2, 4)
    : QUESTION_BATCH_SIZE

  // Cibles : on mélange le pool puis on boucle si le pool est plus petit que le lot.
  const targets: Kana[] = []
  while (targets.length < count) {
    for (const k of shuffle(basePool)) {
      if (targets.length >= count) break
      targets.push(k)
    }
  }

  // Modes : on alterne équitablement les types de questions cochés.
  let modes: QuizMode[]
  if (cfg.modes.length === 1) {
    const fixed = cfg.modes[0]
    modes = Array.from({ length: count }, () => fixed)
  } else {
    modes = []
    while (modes.length < count) {
      modes.push(...shuffle(cfg.modes))
    }
    modes = modes.slice(0, count)
  }

  const distractorPool = fullPool.length > 0 ? fullPool : basePool
  const batch = ++batchSeq

  return targets.map((target, i) => ({
    key: `${batch}-${i}-${target.id}-${modes[i]}`,
    mode: modes[i],
    target,
    options: isMcqMode(modes[i]) ? makeOptions(target, distractorPool) : [],
  }))
}
