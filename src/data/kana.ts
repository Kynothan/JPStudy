export type KanaScript = 'hiragana' | 'katakana'

export type BaseRowId = 'a' | 'ka' | 'sa' | 'ta' | 'na' | 'ha' | 'ma' | 'ya' | 'ra' | 'wa' | 'n'
export type VoicedRowId = 'ga' | 'za' | 'da' | 'ba' | 'pa'
export type YoonRowId =
  | 'kya'
  | 'sha'
  | 'cha'
  | 'nya'
  | 'hya'
  | 'mya'
  | 'rya'
  | 'gya'
  | 'ja'
  | 'bya'
  | 'pya'

export type RowId = BaseRowId | VoicedRowId | YoonRowId

/** Famille de ligne : sons de base (gojūon), sons voisés (dakuten/handakuten), combinaisons (yōon) */
export type RowGroup = 'base' | 'voiced' | 'yoon'

/** Nature du kana : de base, voisé (゛), semi-voisé (゜) ou combinaison (きゃ…) */
export type KanaKind = 'basic' | 'dakuten' | 'handakuten' | 'yoon'

export interface Kana {
  /** Identifiant unique : `hiragana:あ`, `hiragana:きゃ` */
  id: string
  kana: string
  romaji: string
  /** Transcriptions alternatives acceptées (ex. shi → si) */
  alts: string[]
  script: KanaScript
  row: RowId
  kind: KanaKind
}

export interface KanaRow {
  id: RowId
  group: RowGroup
  kind: KanaKind
  /** Étiquette gojūon (ex. か行) ou le premier kana pour les combinaisons (ex. きゃ) */
  gojuon: string
  /** 5 colonnes (a, i, u, e, o) ; null = case vide */
  cells: (Kana | null)[]
  items: Kana[]
}

interface RowDef {
  id: RowId
  group: RowGroup
  kind: KanaKind
  /** Kana de la ligne (hiragana) — ignoré si `items` est fourni */
  kana: string
  /** Items explicites (combinaisons yōon à deux caractères) */
  items?: string[]
  romaji: string[]
  align?: number[]
  /** Variantes rōmaji par position (sinon ALT_ROMAJI) */
  alts?: (string[] | undefined)[]
}

const ROW_DEFS: RowDef[] = [
  // Sons de base (gojūon)
  { id: 'a', group: 'base', kind: 'basic', kana: 'あいうえお', romaji: ['a', 'i', 'u', 'e', 'o'] },
  { id: 'ka', group: 'base', kind: 'basic', kana: 'かきくけこ', romaji: ['ka', 'ki', 'ku', 'ke', 'ko'] },
  { id: 'sa', group: 'base', kind: 'basic', kana: 'さしすせそ', romaji: ['sa', 'shi', 'su', 'se', 'so'] },
  { id: 'ta', group: 'base', kind: 'basic', kana: 'たちつてと', romaji: ['ta', 'chi', 'tsu', 'te', 'to'] },
  { id: 'na', group: 'base', kind: 'basic', kana: 'なにぬねの', romaji: ['na', 'ni', 'nu', 'ne', 'no'] },
  { id: 'ha', group: 'base', kind: 'basic', kana: 'はひふへほ', romaji: ['ha', 'hi', 'fu', 'he', 'ho'] },
  { id: 'ma', group: 'base', kind: 'basic', kana: 'まみむめも', romaji: ['ma', 'mi', 'mu', 'me', 'mo'] },
  { id: 'ya', group: 'base', kind: 'basic', kana: 'やゆよ', romaji: ['ya', 'yu', 'yo'], align: [0, 2, 4] },
  { id: 'ra', group: 'base', kind: 'basic', kana: 'らりるれろ', romaji: ['ra', 'ri', 'ru', 're', 'ro'] },
  { id: 'wa', group: 'base', kind: 'basic', kana: 'わを', romaji: ['wa', 'wo'], align: [0, 4] },
  { id: 'n', group: 'base', kind: 'basic', kana: 'ん', romaji: ['n'], align: [2] },
  // Sons voisés (dakuten ゛ et handakuten ゜)
  { id: 'ga', group: 'voiced', kind: 'dakuten', kana: 'がぎぐげご', romaji: ['ga', 'gi', 'gu', 'ge', 'go'] },
  {
    id: 'za',
    group: 'voiced',
    kind: 'dakuten',
    kana: 'ざじずぜぞ',
    romaji: ['za', 'ji', 'zu', 'ze', 'zo'],
    alts: [undefined, ['zi'], undefined, undefined, undefined],
  },
  {
    id: 'da',
    group: 'voiced',
    kind: 'dakuten',
    kana: 'だぢづでど',
    romaji: ['da', 'ji', 'zu', 'de', 'do'],
    alts: [undefined, ['di', 'zi'], ['du'], undefined, undefined],
  },
  { id: 'ba', group: 'voiced', kind: 'dakuten', kana: 'ばびぶべぼ', romaji: ['ba', 'bi', 'bu', 'be', 'bo'] },
  { id: 'pa', group: 'voiced', kind: 'handakuten', kana: 'ぱぴぷぺぽ', romaji: ['pa', 'pi', 'pu', 'pe', 'po'] },
  // Combinaisons (yōon) : kana + petit ゃ / ゅ / ょ
  { id: 'kya', group: 'yoon', kind: 'yoon', kana: '', items: ['きゃ', 'きゅ', 'きょ'], romaji: ['kya', 'kyu', 'kyo'], align: [0, 2, 4] },
  {
    id: 'sha',
    group: 'yoon',
    kind: 'yoon',
    kana: '',
    items: ['しゃ', 'しゅ', 'しょ'],
    romaji: ['sha', 'shu', 'sho'],
    align: [0, 2, 4],
    alts: [['sya'], ['syu'], ['syo']],
  },
  {
    id: 'cha',
    group: 'yoon',
    kind: 'yoon',
    kana: '',
    items: ['ちゃ', 'ちゅ', 'ちょ'],
    romaji: ['cha', 'chu', 'cho'],
    align: [0, 2, 4],
    alts: [['tya'], ['tyu'], ['tyo']],
  },
  { id: 'nya', group: 'yoon', kind: 'yoon', kana: '', items: ['にゃ', 'にゅ', 'にょ'], romaji: ['nya', 'nyu', 'nyo'], align: [0, 2, 4] },
  { id: 'hya', group: 'yoon', kind: 'yoon', kana: '', items: ['ひゃ', 'ひゅ', 'ひょ'], romaji: ['hya', 'hyu', 'hyo'], align: [0, 2, 4] },
  { id: 'mya', group: 'yoon', kind: 'yoon', kana: '', items: ['みゃ', 'みゅ', 'みょ'], romaji: ['mya', 'myu', 'myo'], align: [0, 2, 4] },
  { id: 'rya', group: 'yoon', kind: 'yoon', kana: '', items: ['りゃ', 'りゅ', 'りょ'], romaji: ['rya', 'ryu', 'ryo'], align: [0, 2, 4] },
  { id: 'gya', group: 'yoon', kind: 'yoon', kana: '', items: ['ぎゃ', 'ぎゅ', 'ぎょ'], romaji: ['gya', 'gyu', 'gyo'], align: [0, 2, 4] },
  {
    id: 'ja',
    group: 'yoon',
    kind: 'yoon',
    kana: '',
    items: ['じゃ', 'じゅ', 'じょ'],
    romaji: ['ja', 'ju', 'jo'],
    align: [0, 2, 4],
    alts: [['zya', 'jya'], ['zyu', 'jyu'], ['zyo', 'jyo']],
  },
  { id: 'bya', group: 'yoon', kind: 'yoon', kana: '', items: ['びゃ', 'びゅ', 'びょ'], romaji: ['bya', 'byu', 'byo'], align: [0, 2, 4] },
  { id: 'pya', group: 'yoon', kind: 'yoon', kana: '', items: ['ぴゃ', 'ぴゅ', 'ぴょ'], romaji: ['pya', 'pyu', 'pyo'], align: [0, 2, 4] },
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
    const raw = def.items ?? [...def.kana]
    const items = raw.map((ch, i) => {
      const kanaChar = script === 'katakana' ? toKatakana(ch) : ch
      const romaji = def.romaji[i]
      const kana: Kana = {
        id: `${script}:${kanaChar}`,
        kana: kanaChar,
        romaji,
        alts: def.alts?.[i] ?? ALT_ROMAJI[romaji] ?? [],
        script,
        row: def.id,
        kind: def.kind,
      }
      return kana
    })
    const cells: (Kana | null)[] = [null, null, null, null, null]
    items.forEach((kana, i) => {
      cells[def.align ? def.align[i] : i] = kana
    })
    const gojuon =
      def.group === 'yoon' ? items[0].kana : raw.length > 1 ? `${raw[0]}行` : raw[0]
    return { id: def.id, group: def.group, kind: def.kind, gojuon, cells, items }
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

/** Glyphe représentatif de chaque écriture */
export const SCRIPT_KANA: Record<KanaScript, string> = {
  hiragana: 'あ',
  katakana: 'ア',
}

export const SCRIPTS: KanaScript[] = ['hiragana', 'katakana']

export const ROW_IDS: RowId[] = ROW_DEFS.map((d) => d.id)

export const ROW_GROUPS: Record<RowGroup, RowId[]> = {
  base: ROW_DEFS.filter((d) => d.group === 'base').map((d) => d.id),
  voiced: ROW_DEFS.filter((d) => d.group === 'voiced').map((d) => d.id),
  yoon: ROW_DEFS.filter((d) => d.group === 'yoon').map((d) => d.id),
}

/** Toutes les lignes d'un groupe, pour une écriture donnée */
export function rowsOfGroup(script: KanaScript, group: RowGroup): KanaRow[] {
  return KANA_ROWS[script].filter((r) => r.group === group)
}
