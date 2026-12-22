import { ALL_KANA, KANA_BY_CHAR, KANA_ROWS, type Kana, type KanaScript, type RowId } from '../data/kana'
import { getStrokes } from '../data/strokes'
import { WORDS, type Word } from '../data/words'

export type PracticeMode =
  | 'kana-to-romaji'
  | 'romaji-to-kana'
  | 'listen-to-kana'
  | 'kana-to-typing'
  | 'romaji-to-kana-typing'
  | 'romaji-to-drawing'

export type WordPracticeMode =
  | 'word-to-romaji'
  | 'romaji-to-word'
  | 'listen-to-word'
  | 'word-to-typing'
  | 'romaji-to-kana-typing'

export interface PracticeConfig {
  /** Écritures incluses (hiragana et/ou katakana), cumulables */
  scripts: KanaScript[]
  /** Séries cochées, par écriture */
  rows: Record<KanaScript, RowId[]>
  /** Types de questions activés (au moins un) */
  modes: PracticeMode[]
}

export interface WordPracticeConfig {
  /** Écritures incluses pour les mots (hiragana et/ou katakana), cumulables */
  scripts: KanaScript[]
  /** Mots cochés, par écriture (chaque mot n'existe que dans son écriture réelle) */
  words: Record<KanaScript, string[]>
  /** Types de questions de mots activés (au moins un) */
  modes: WordPracticeMode[]
}

export interface Question {
  kind: 'kana'
  key: string
  mode: PracticeMode
  target: Kana
  /** Choix proposés pour les QCM ; vide pour la saisie clavier et le dessin */
  options: Kana[]
}

export interface WordQuestion {
  kind: 'word'
  key: string
  mode: WordPracticeMode
  target: Word
  /** Écriture dans laquelle le mot est présenté (hiragana ou katakana) */
  script: KanaScript
  /** Choix proposés pour les QCM ; vide pour la saisie clavier et la composition */
  options: Word[]
}

export type AnyQuestion = Question | WordQuestion

export const PRACTICE_MODE_IDS: PracticeMode[] = [
  'kana-to-romaji',
  'romaji-to-kana',
  'listen-to-kana',
  'kana-to-typing',
  'romaji-to-kana-typing',
  'romaji-to-drawing',
]

/** Modes à choix multiples (les autres se répondent au clavier, à la composition ou au dessin) */
export const MCQ_MODES: PracticeMode[] = ['kana-to-romaji', 'romaji-to-kana', 'listen-to-kana']

export function isMcqMode(mode: PracticeMode): boolean {
  return MCQ_MODES.includes(mode)
}

export const WORD_PRACTICE_MODE_IDS: WordPracticeMode[] = [
  'word-to-romaji',
  'romaji-to-word',
  'listen-to-word',
  'word-to-typing',
  'romaji-to-kana-typing',
]

export const WORD_MCQ_MODES: WordPracticeMode[] = ['word-to-romaji', 'romaji-to-word', 'listen-to-word']

export function isWordMcqMode(mode: WordPracticeMode): boolean {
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

export function getPool(cfg: Pick<PracticeConfig, 'scripts' | 'rows'>): Kana[] {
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

/**
 * Vrai si les kana saisis correspondent au kana attendu (mode « Écrire un kana »).
 * Accepte aussi un kana homophone de la même écriture (ex. じ / ぢ tous deux « ji »).
 */
export function kanaTypedMatches(input: string, target: Kana): boolean {
  const value = input.trim()
  if (!value) return false
  if (value === target.kana) return true
  const typed = KANA_BY_CHAR[value]
  return !!typed && typed.script === target.script && typed.romaji === target.romaji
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
export function buildQuestions(cfg: PracticeConfig, poolOverride?: Kana[]): Question[] {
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
  let modes: PracticeMode[]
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

export function getWordPool(cfg: Pick<WordPracticeConfig, 'scripts' | 'words'>): Word[] {
  return WORDS.filter((w) => cfg.scripts.includes(w.script) && (cfg.words[w.script] ?? []).includes(w.id))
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
    if (w.script !== target.script) return false
    if (distinctRomaji && seenRomaji.has(w.romaji)) return false
    return true
  }
  const take = (w: Word) => {
    seenKana.add(w.kana)
    seenRomaji.add(w.romaji)
    picked.push(w)
  }
  // 1) même thème, même écriture, dans les mots sélectionnés
  for (const w of shuffle(preferredPool.filter((w) => w.theme === target.theme && canTake(w)))) {
    if (!canTake(w)) continue
    take(w)
    if (picked.length >= 3) break
  }
  // 2) autres mots sélectionnés de la même écriture
  if (picked.length < 3) {
    for (const w of shuffle(preferredPool.filter(canTake))) {
      if (!canTake(w)) continue
      take(w)
      if (picked.length >= 3) break
    }
  }
  // 3) à défaut, tous les mots de la même écriture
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
export function buildWordQuestions(cfg: WordPracticeConfig, poolOverride?: Word[]): WordQuestion[] {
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

  let modes: WordPracticeMode[]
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
      key: `${batch}-${i}-${target.id}-${target.script}-${mode}`,
      mode,
      target,
      script: target.script,
      options: isWordMcqMode(mode)
        ? makeWordOptions(target, distractorPool, mode === 'word-to-romaji')
        : [],
    }
  })
}
