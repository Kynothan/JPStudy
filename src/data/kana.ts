export type KanaScript = 'hiragana' | 'katakana'

export type RowId =
  | 'a'
  | 'ka'
  | 'sa'
  | 'ta'
  | 'na'
  | 'ha'
  | 'ma'
  | 'ya'
  | 'ra'
  | 'wa'
  | 'n'

export interface Kana {
  /** Identifiant unique : `hiragana:あ` */
  id: string
  kana: string
  romaji: string
  /** Transcriptions alternatives acceptées (ex. shi → si) */
  alts: string[]
  script: KanaScript
  row: RowId
}

export interface KanaRow {
  id: RowId
  /** Libellé court (ex. « Série K », « Voyelles ») */
  label: string
  /** Étiquette gojūon (ex. か行) */
  gojuon: string
  /** Libellé compact pour les filtres (ex. K) */
  short: string
  /** 5 colonnes (a, i, u, e, o) ; null = case vide */
  cells: (Kana | null)[]
  items: Kana[]
}

interface RowDef {
  id: RowId
  label: string
  short: string
  kana: string
  romaji: string[]
  align?: number[]
}

const ROW_DEFS: RowDef[] = [
  { id: 'a', label: 'Voyelles', short: 'Voyelles', kana: 'あいうえお', romaji: ['a', 'i', 'u', 'e', 'o'] },
  { id: 'ka', label: 'Série K', short: 'K', kana: 'かきくけこ', romaji: ['ka', 'ki', 'ku', 'ke', 'ko'] },
  { id: 'sa', label: 'Série S', short: 'S', kana: 'さしすせそ', romaji: ['sa', 'shi', 'su', 'se', 'so'] },
  { id: 'ta', label: 'Série T', short: 'T', kana: 'たちつてと', romaji: ['ta', 'chi', 'tsu', 'te', 'to'] },
  { id: 'na', label: 'Série N', short: 'N', kana: 'なにぬねの', romaji: ['na', 'ni', 'nu', 'ne', 'no'] },
  { id: 'ha', label: 'Série H', short: 'H', kana: 'はひふへほ', romaji: ['ha', 'hi', 'fu', 'he', 'ho'] },
  { id: 'ma', label: 'Série M', short: 'M', kana: 'まみむめも', romaji: ['ma', 'mi', 'mu', 'me', 'mo'] },
  { id: 'ya', label: 'Série Y', short: 'Y', kana: 'やゆよ', romaji: ['ya', 'yu', 'yo'], align: [0, 2, 4] },
  { id: 'ra', label: 'Série R', short: 'R', kana: 'らりるれろ', romaji: ['ra', 'ri', 'ru', 're', 'ro'] },
  { id: 'wa', label: 'Série W', short: 'W', kana: 'わを', romaji: ['wa', 'wo'], align: [0, 4] },
  { id: 'n', label: 'N nasalisé', short: 'ん', kana: 'ん', romaji: ['n'], align: [2] },
]

const HIRAGANA_TO_KATAKANA_OFFSET = 0x60

/** Rōmaji alternatifs (méthode Hepburn vs Kunrei) */
export const ALT_ROMAJI: Record<string, string[]> = {
  shi: ['si'],
  chi: ['ti'],
  tsu: ['tu'],
  fu: ['hu'],
  wo: ['o'],
  n: ['nn'],
}

export function toKatakana(hiragana: string): string {
  return [...hiragana]
    .map((c) => String.fromCharCode(c.charCodeAt(0) + HIRAGANA_TO_KATAKANA_OFFSET))
    .join('')
}

function buildRows(script: KanaScript): KanaRow[] {
  return ROW_DEFS.map((def) => {
    const source = script === 'katakana' ? toKatakana(def.kana) : def.kana
    const chars = [...source]
    const cells: (Kana | null)[] = [null, null, null, null, null]
    const items: Kana[] = chars.map((ch, i) => {
      const romaji = def.romaji[i]
      const kana: Kana = {
        id: `${script}:${ch}`,
        kana: ch,
        romaji,
        alts: ALT_ROMAJI[romaji] ?? [],
        script,
        row: def.id,
      }
      cells[def.align ? def.align[i] : i] = kana
      return kana
    })
    const gojuon = chars.length > 1 ? `${chars[0]}行` : chars[0]
    return { id: def.id, label: def.label, gojuon, short: def.short, cells, items }
  })
}

export const KANA_ROWS: Record<KanaScript, KanaRow[]> = {
  hiragana: buildRows('hiragana'),
  katakana: buildRows('katakana'),
}

export const ALL_KANA: Kana[] = [
  ...KANA_ROWS.hiragana.flatMap((r) => r.items),
  ...KANA_ROWS.katakana.flatMap((r) => r.items),
]

export const KANA_BY_ID: Record<string, Kana> = Object.fromEntries(ALL_KANA.map((k) => [k.id, k]))

export const KANA_BY_CHAR: Record<string, Kana> = Object.fromEntries(ALL_KANA.map((k) => [k.kana, k]))

export function scriptOfChar(ch: string): KanaScript {
  return ch.charCodeAt(0) >= 0x30a0 ? 'katakana' : 'hiragana'
}

export function rowOf(kana: Kana): KanaRow {
  const row = KANA_ROWS[kana.script].find((r) => r.id === kana.row)
  if (!row) throw new Error(`Ligne inconnue : ${kana.row}`)
  return row
}

export const SCRIPT_META: Record<KanaScript, { name: string; jp: string; kana: string; tagline: string }> = {
  hiragana: {
    name: 'Hiragana',
    jp: 'ひらがな',
    kana: 'あ',
    tagline: "L'écriture cursive, celle des mots japonais",
  },
  katakana: {
    name: 'Katakana',
    jp: 'カタカナ',
    kana: 'ア',
    tagline: "L'écriture anguleuse, celle des emprunts et des onomatopées",
  },
}

export const SCRIPTS: KanaScript[] = ['hiragana', 'katakana']

export const ROW_IDS: RowId[] = ROW_DEFS.map((d) => d.id)
