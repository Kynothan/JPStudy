import { ALL_KANA, KANA_ROWS, type Kana, type KanaScript, type RowId } from '../data/kana'
import { getStrokes } from '../data/strokes'
import { WORDS, type Word } from '../data/words'

export type QuizMode =
  | 'kana-to-romaji'
  | 'romaji-to-kana'
  | 'listen-to-kana'
  | 'kana-to-typing'
  | 'romaji-to-drawing'

export type WordQuizMode =
  | 'word-to-romaji'
  | 'romaji-to-word'
  | 'listen-to-word'
  | 'word-to-typing'
  | 'romaji-to-kana-typing'

export interface QuizConfig {
  /** Écritures incluses (hiragana et/ou katakana), cumulables */
  scripts: KanaScript[]
  /** Séries cochées, par écriture */
  rows: Record<KanaScript, RowId[]>
  /** Types de questions activés (au moins un) */
  modes: QuizMode[]
}

export interface WordQuizConfig {
  /** Mots cochés (ids) */
  wordIds: string[]
  /** Types de questions de mots activés (au moins un) */
  modes: WordQuizMode[]
}

export interface Question {
  kind: 'kana'
  key: string
  mode: QuizMode
  target: Kana
  /** Choix proposés pour les QCM ; vide pour la saisie clavier et le dessin */
  options: Kana[]
}

export interface WordQuestion {
  kind: 'word'
  key: string
  mode: WordQuizMode
  target: Word
  /** Choix proposés pour les QCM ; vide pour la saisie clavier et la composition */
  options: Word[]
}

export type AnyQuestion = Question | WordQuestion

export const QUIZ_MODE_IDS: QuizMode[] = [
  'kana-to-romaji',
  'romaji-to-kana',
  'listen-to-kana',
  'kana-to-typing',
  'romaji-to-drawing',
]

/** Modes à choix multiples (les autres se répondent au clavier, à la composition ou au dessin) */
export const MCQ_MODES: QuizMode[] = ['kana-to-romaji', 'romaji-to-kana', 'listen-to-kana']

export function isMcqMode(mode: QuizMode): boolean {
  return MCQ_MODES.includes(mode)
}

export const WORD_QUIZ_MODE_IDS: WordQuizMode[] = [
  'word-to-romaji',
  'romaji-to-word',
  'listen-to-word',
  'word-to-typing',
  'romaji-to-kana-typing',
]

export const WORD_MCQ_MODES: WordQuizMode[] = ['word-to-romaji', 'romaji-to-word', 'listen-to-word']

export function isWordMcqMode(mode: WordQuizMode): boolean {
  return WORD_MCQ_MODES.includes(mode)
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
    ALL_KANA.find((k) => k.script === script && (k.romaji === value || k.alts.includes(value))) ?? null
  )
}

function makeOptions(target: Kana, preferredPool: Kana[], distinctRomaji: boolean): Kana[] {
  const sameKind = (k: Kana) => k.script === target.script && k.kind === target.kind
  const usable = (k: Kana) =>
    k.script === target.script &&
    k.kana !== target.kana &&
    k.id !== target.id &&
    k.kind === target.kind &&
    (!distinctRomaji || k.romaji !== target.romaji)
  const secondary = (k: Kana) =>
    k.script === target.script &&
    k.kana !== target.kana &&
    k.id !== target.id &&
    (!distinctRomaji || k.romaji !== target.romaji)

  const picked: Kana[] = []
  const seenKana = new Set<string>([target.kana])
  const seenRomaji = new Set<string>([target.romaji])
  const canTake = (k: Kana) => {
    if (picked.length >= 3) return false
    if (seenKana.has(k.kana)) return false
    if (distinctRomaji && seenRomaji.has(k.romaji)) return false
    return true
  }
  const take = (k: Kana) => {
    seenKana.add(k.kana)
    seenRomaji.add(k.romaji)
    picked.push(k)
  }

  // 1) même famille (base / voisé / combinaison) dans le pool sélectionné
  for (const k of shuffle(preferredPool.filter((k) => usable(k) && sameKind(k)))) {
    if (!canTake(k)) continue
    take(k)
    if (picked.length >= 3) break
  }
  // 2) même famille parmi tous les kana
  if (picked.length < 3) {
    for (const k of shuffle(ALL_KANA.filter((k) => usable(k) && sameKind(k)))) {
      if (!canTake(k)) continue
      take(k)
      if (picked.length >= 3) break
    }
  }
  // 3) à défaut, les autres familles
  if (picked.length < 3) {
    for (const k of shuffle([...preferredPool, ...ALL_KANA].filter((k) => secondary(k)))) {
      if (!canTake(k)) continue
      take(k)
      if (picked.length >= 3) break
    }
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

  const count = poolOverride ? Math.max(poolOverride.length * 2, 4) : QUESTION_BATCH_SIZE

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
  const strokePool = shuffle(basePool.filter((k) => getStrokes(k.kana)))
  const batch = ++batchSeq
  const questions: Question[] = []
  let strokeIdx = 0

  for (let i = 0; i < targets.length; i++) {
    const mode = modes[i]
    let target = targets[i]
    // Le dessin compare des traits : on n'interroge que des kana qui ont des tracés de référence
    if (mode === 'romaji-to-drawing' && !getStrokes(target.kana)) {
      if (strokePool.length === 0) continue
      target = strokePool[strokeIdx++ % strokePool.length]
    }
    questions.push({
      kind: 'kana',
      key: `${batch}-${i}-${target.id}-${mode}`,
      mode,
      target,
      options: isMcqMode(mode) ? makeOptions(target, distractorPool, mode === 'kana-to-romaji') : [],
    })
  }
  return questions
}

/* ------------------------------- MOTS ------------------------------- */

export function getWordPool(cfg: Pick<WordQuizConfig, 'wordIds'>): Word[] {
  const ids = new Set(cfg.wordIds)
  return WORDS.filter((w) => ids.has(w.id))
}

/** Vrai si la saisie clavier correspond au rōmaji attendu pour le mot */
export function wordTypedMatches(input: string, target: Word): boolean {
  const value = input.trim().toLowerCase().replace(/\s+/g, '')
  if (!value) return false
  return value === target.romaji || (target.alts ?? []).includes(value)
}

/** Mot dont la lecture (ou une variante) correspond à la saisie */
export function findWordByRomaji(input: string): Word | null {
  const value = input.trim().toLowerCase().replace(/\s+/g, '')
  if (!value) return null
  return WORDS.find((w) => w.romaji === value || (w.alts ?? []).includes(value)) ?? null
}

function makeWordOptions(target: Word, preferredPool: Word[], distinctRomaji: boolean): Word[] {
  const picked: Word[] = []
  const seenKana = new Set<string>([target.kana])
  const seenRomaji = new Set<string>([target.romaji])
  const canTake = (w: Word) => {
    if (picked.length >= 3) return false
    if (w.id === target.id || seenKana.has(w.kana)) return false
    if (distinctRomaji && seenRomaji.has(w.romaji)) return false
    return true
  }
  const take = (w: Word) => {
    seenKana.add(w.kana)
    seenRomaji.add(w.romaji)
    picked.push(w)
  }
  // 1) même thème dans les mots sélectionnés
  for (const w of shuffle(preferredPool.filter((w) => w.theme === target.theme && canTake(w)))) {
    if (!canTake(w)) continue
    take(w)
    if (picked.length >= 3) break
  }
  // 2) autres mots sélectionnés
  if (picked.length < 3) {
    for (const w of shuffle(preferredPool.filter(canTake))) {
      if (!canTake(w)) continue
      take(w)
      if (picked.length >= 3) break
    }
  }
  // 3) à défaut, tous les mots
  if (picked.length < 3) {
    for (const w of shuffle(WORDS.filter(canTake))) {
      if (!canTake(w)) continue
      take(w)
      if (picked.length >= 3) break
    }
  }
  return shuffle([target, ...picked])
}

/**
 * Construit un lot de questions sur les mots (session illimitée).
 * `poolOverride` restreint les mots interrogés (ex. révision des erreurs).
 */
export function buildWordQuestions(cfg: WordQuizConfig, poolOverride?: Word[]): WordQuestion[] {
  if (cfg.modes.length === 0) return []
  const fullPool = getWordPool(cfg)
  const basePool = poolOverride && poolOverride.length > 0 ? poolOverride : fullPool
  if (basePool.length === 0) return []

  const count = poolOverride ? Math.max(poolOverride.length * 2, 4) : QUESTION_BATCH_SIZE

  const targets: Word[] = []
  while (targets.length < count) {
    for (const w of shuffle(basePool)) {
      if (targets.length >= count) break
      targets.push(w)
    }
  }

  let modes: WordQuizMode[]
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

  return targets.map((target, i) => {
    const mode = modes[i]
    return {
      kind: 'word',
      key: `${batch}-${i}-${target.id}-${mode}`,
      mode,
      target,
      options: isWordMcqMode(mode)
        ? makeWordOptions(target, distractorPool, mode === 'word-to-romaji')
        : [],
    }
  })
}
