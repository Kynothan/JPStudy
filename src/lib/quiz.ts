import { ALL_KANA, KANA_ROWS, type Kana, type KanaScript, type RowId } from '../data/kana'

export type QuizMode = 'kana-to-romaji' | 'romaji-to-kana' | 'listen-to-kana'
export type QuizModeSetting = 'mix' | QuizMode
export type QuizScriptSetting = KanaScript | 'both'

export interface QuizConfig {
  script: QuizScriptSetting
  rows: RowId[]
  mode: QuizModeSetting
  count: number
}

export interface Question {
  key: string
  mode: QuizMode
  target: Kana
  options: Kana[]
}

export interface ModeInfo {
  id: QuizMode
  label: string
  prompt: string
  hint: string
}

export const QUIZ_MODES: ModeInfo[] = [
  {
    id: 'kana-to-romaji',
    label: 'Kana → Rōmaji',
    prompt: 'Comment se lit ce kana ?',
    hint: 'Lisez le kana et choisissez sa transcription.',
  },
  {
    id: 'romaji-to-kana',
    label: 'Rōmaji → Kana',
    prompt: 'Quel kana correspond à ce son ?',
    hint: 'Retrouvez le kana qui se prononce ainsi.',
  },
  {
    id: 'listen-to-kana',
    label: 'Écoute → Kana',
    prompt: 'Quel kana entendez-vous ?',
    hint: 'Écoutez le son, puis choisissez le kana.',
  },
]

export function modeInfo(mode: QuizMode): ModeInfo {
  const info = QUIZ_MODES.find((m) => m.id === mode)
  if (!info) throw new Error(`Mode inconnu : ${mode}`)
  return info
}

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function getPool(cfg: Pick<QuizConfig, 'script' | 'rows'>): Kana[] {
  const scripts: KanaScript[] = cfg.script === 'both' ? ['hiragana', 'katakana'] : [cfg.script]
  const rows = new Set<RowId>(cfg.rows)
  return scripts.flatMap((s) =>
    KANA_ROWS[s]
      .filter((r) => rows.has(r.id))
      .flatMap((r) => r.items),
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
 * Construit une série de questions.
 * `poolOverride` restreint les kana interrogés (ex. révision des erreurs).
 */
export function buildQuestions(cfg: QuizConfig, poolOverride?: Kana[]): Question[] {
  const fullPool = getPool(cfg)
  const basePool = poolOverride && poolOverride.length > 0 ? poolOverride : fullPool
  if (basePool.length === 0) return []

  const count = poolOverride
    ? Math.min(cfg.count, Math.max(poolOverride.length * 2, 4))
    : cfg.count

  // Cibles : on mélange le pool puis on boucle si le pool est plus petit que le nombre de questions.
  const targets: Kana[] = []
  while (targets.length < count) {
    for (const k of shuffle(basePool)) {
      if (targets.length >= count) break
      targets.push(k)
    }
  }

  // Modes : en mode « mix », on alterne les trois modes de façon équilibrée.
  let modes: QuizMode[]
  if (cfg.mode === 'mix') {
    modes = []
    while (modes.length < count) {
      modes.push(...shuffle<QuizMode>(['kana-to-romaji', 'romaji-to-kana', 'listen-to-kana']))
    }
    modes = modes.slice(0, count)
  } else {
    const fixed: QuizMode = cfg.mode
    modes = Array.from({ length: count }, () => fixed)
  }

  const distractorPool = fullPool.length > 0 ? fullPool : basePool

  return targets.map((target, i) => ({
    key: `${i}-${target.id}-${modes[i]}`,
    mode: modes[i],
    target,
    options: makeOptions(target, distractorPool),
  }))
}
