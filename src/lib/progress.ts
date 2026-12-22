export interface KanaStat {
  /** Nombre de fois où le kana a été posé en question */
  seen: number
  correct: number
  wrong: number
  /** Série de bonnes réponses en cours */
  streak: number
  best: number
  /** Timestamp de la dernière réponse */
  last: number
}

export type StatsMap = Record<string, KanaStat>

export const EMPTY_STAT: KanaStat = { seen: 0, correct: 0, wrong: 0, streak: 0, best: 0, last: 0 }

const STORAGE_KEY = 'jpstudy.stats.v1'

function sanitizeStat(raw: unknown): KanaStat | null {
  if (typeof raw !== 'object' || raw === null) return null
  const r = raw as Record<string, unknown>
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0)
  return {
    seen: num(r.seen),
    correct: num(r.correct),
    wrong: num(r.wrong),
    streak: num(r.streak),
    best: num(r.best),
    last: num(r.last),
  }
}

export function loadStats(): StatsMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return {}
    const out: StatsMap = {}
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      const stat = sanitizeStat(value)
      if (stat) out[key] = stat
    }
    return out
  } catch {
    return {}
  }
}

export function saveStats(stats: StatsMap): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
  } catch {
    // localStorage indisponible (navigation privée, etc.) : on ignore.
  }
}

export function applyAnswer(stats: StatsMap, key: string, correct: boolean): StatsMap {
  const prev = stats[key] ?? EMPTY_STAT
  const streak = correct ? prev.streak + 1 : 0
  const next: KanaStat = {
    seen: prev.seen + 1,
    correct: prev.correct + (correct ? 1 : 0),
    wrong: prev.wrong + (correct ? 0 : 1),
    streak,
    best: Math.max(prev.best, streak),
    last: Date.now(),
  }
  return { ...stats, [key]: next }
}

/** 0 = à découvrir, 1 = en cours, 2 = en bonne voie, 3 = maîtrisé */
export type Mastery = 0 | 1 | 2 | 3

export const MASTERY_LABELS: Record<Mastery, string> = {
  0: 'À découvrir',
  1: 'En cours',
  2: 'En bonne voie',
  3: 'Maîtrisé',
}

export function masteryOf(stat: KanaStat | undefined): Mastery {
  if (!stat || stat.seen === 0) return 0
  const acc = stat.correct / stat.seen
  if (stat.seen >= 6 && acc >= 0.9) return 3
  if (stat.seen >= 3 && acc >= 0.7) return 2
  return 1
}

export function accuracyOf(stat: KanaStat | undefined): number | null {
  if (!stat || stat.seen === 0) return null
  return Math.round((stat.correct / stat.seen) * 100)
}
