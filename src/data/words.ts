import type { KanaScript } from './kana'

export type WordThemeId = 'animals' | 'food' | 'nature' | 'life'

export interface WordThemeDef {
  id: WordThemeId
  emoji: string
}

export const WORD_THEMES: WordThemeDef[] = [
  { id: 'animals', emoji: '🐾' },
  { id: 'food', emoji: '🍙' },
  { id: 'nature', emoji: '🌿' },
  { id: 'life', emoji: '🏠' },
]

export interface Word {
  /** Identifiant = rōmaji du mot (sert aussi de nom de fichier audio) */
  id: string
  /** Écriture réelle du mot, dans son script (hiragana ou katakana) — sert aussi de clé audio */
  kana: string
  /** Script dans lequel le mot s'écrit réellement */
  script: KanaScript
  romaji: string
  alts?: string[]
  fr: string
  en: string
  emoji: string
  theme: WordThemeId
}

/**
 * Mots courants réellement écrits en hiragana (ou dont l'écriture en hiragana
 * est d'usage courant). Le fichier audio de chaque mot est `public/audio/words/<id>.mp3`.
 */
const HIRAGANA_WORDS: Word[] = [
  // Animaux
  { id: 'neko', kana: 'ねこ', script: 'hiragana', romaji: 'neko', fr: 'chat', en: 'cat', emoji: '🐱', theme: 'animals' },
  { id: 'inu', kana: 'いぬ', script: 'hiragana', romaji: 'inu', fr: 'chien', en: 'dog', emoji: '🐶', theme: 'animals' },
  { id: 'tori', kana: 'とり', script: 'hiragana', romaji: 'tori', fr: 'oiseau', en: 'bird', emoji: '🐦', theme: 'animals' },
  { id: 'uma', kana: 'うま', script: 'hiragana', romaji: 'uma', fr: 'cheval', en: 'horse', emoji: '🐴', theme: 'animals' },
  { id: 'ushi', kana: 'うし', script: 'hiragana', romaji: 'ushi', fr: 'vache', en: 'cow', emoji: '🐮', theme: 'animals' },
  { id: 'sakana', kana: 'さかな', script: 'hiragana', romaji: 'sakana', fr: 'poisson', en: 'fish', emoji: '🐟', theme: 'animals' },
  // Nourriture
  { id: 'sushi', kana: 'すし', script: 'hiragana', romaji: 'sushi', fr: 'sushi', en: 'sushi', emoji: '🍣', theme: 'food' },
  { id: 'niku', kana: 'にく', script: 'hiragana', romaji: 'niku', fr: 'viande', en: 'meat', emoji: '🥩', theme: 'food' },
  { id: 'yasai', kana: 'やさい', script: 'hiragana', romaji: 'yasai', fr: 'légumes', en: 'vegetables', emoji: '🥬', theme: 'food' },
  { id: 'mochi', kana: 'もち', script: 'hiragana', romaji: 'mochi', fr: 'mochi (gâteau de riz)', en: 'mochi (rice cake)', emoji: '🍡', theme: 'food' },
  { id: 'nashi', kana: 'なし', script: 'hiragana', romaji: 'nashi', fr: 'poire', en: 'pear', emoji: '🍐', theme: 'food' },
  { id: 'mame', kana: 'まめ', script: 'hiragana', romaji: 'mame', fr: 'haricot', en: 'bean', emoji: '🫘', theme: 'food' },
  { id: 'gohan', kana: 'ごはん', script: 'hiragana', romaji: 'gohan', fr: 'riz (cuit)', en: 'rice', emoji: '🍚', theme: 'food' },
  { id: 'ocha', kana: 'おちゃ', script: 'hiragana', romaji: 'ocha', fr: 'thé', en: 'tea', emoji: '🍵', theme: 'food' },
  // Nature
  { id: 'yama', kana: 'やま', script: 'hiragana', romaji: 'yama', fr: 'montagne', en: 'mountain', emoji: '⛰️', theme: 'nature' },
  { id: 'kawa', kana: 'かわ', script: 'hiragana', romaji: 'kawa', fr: 'rivière', en: 'river', emoji: '🏞️', theme: 'nature' },
  { id: 'sora', kana: 'そら', script: 'hiragana', romaji: 'sora', fr: 'ciel', en: 'sky', emoji: '🌤️', theme: 'nature' },
  { id: 'umi', kana: 'うみ', script: 'hiragana', romaji: 'umi', fr: 'mer', en: 'sea', emoji: '🌊', theme: 'nature' },
  { id: 'hana', kana: 'はな', script: 'hiragana', romaji: 'hana', fr: 'fleur', en: 'flower', emoji: '🌸', theme: 'nature' },
  { id: 'tsuki', kana: 'つき', script: 'hiragana', romaji: 'tsuki', fr: 'lune', en: 'moon', emoji: '🌙', theme: 'nature' },
  { id: 'mizu', kana: 'みず', script: 'hiragana', romaji: 'mizu', fr: 'eau', en: 'water', emoji: '💧', theme: 'nature' },
  // Quotidien
  { id: 'hon', kana: 'ほん', script: 'hiragana', romaji: 'hon', fr: 'livre', en: 'book', emoji: '📖', theme: 'life' },
  { id: 'ie', kana: 'いえ', script: 'hiragana', romaji: 'ie', fr: 'maison', en: 'house', emoji: '🏠', theme: 'life' },
  { id: 'kutsu', kana: 'くつ', script: 'hiragana', romaji: 'kutsu', fr: 'chaussure', en: 'shoe', emoji: '👟', theme: 'life' },
  { id: 'kasa', kana: 'かさ', script: 'hiragana', romaji: 'kasa', fr: 'parapluie', en: 'umbrella', emoji: '☂️', theme: 'life' },
  { id: 'tokei', kana: 'とけい', script: 'hiragana', romaji: 'tokei', fr: 'horloge', en: 'clock', emoji: '🕐', theme: 'life' },
  { id: 'me', kana: 'め', script: 'hiragana', romaji: 'me', fr: 'œil', en: 'eye', emoji: '👁️', theme: 'life' },
  { id: 'kudasai', kana: 'ください', script: 'hiragana', romaji: 'kudasai', fr: "s'il vous plaît", en: 'please', emoji: '🙏', theme: 'life' },
]

/**
 * Mots réellement écrits en katakana en japonais (emprunts lexicalisés).
 * Chacun se compose avec les kana de base / voisés du clavier et le ー.
 */
const KATAKANA_WORDS: Word[] = [
  // Animaux
  { id: 'panda', kana: 'パンダ', script: 'katakana', romaji: 'panda', fr: 'panda', en: 'panda', emoji: '🐼', theme: 'animals' },
  { id: 'raion', kana: 'ライオン', script: 'katakana', romaji: 'raion', fr: 'lion', en: 'lion', emoji: '🦁', theme: 'animals' },
  { id: 'kirin', kana: 'キリン', script: 'katakana', romaji: 'kirin', fr: 'girafe', en: 'giraffe', emoji: '🦒', theme: 'animals' },
  { id: 'koara', kana: 'コアラ', script: 'katakana', romaji: 'koara', fr: 'koala', en: 'koala', emoji: '🐨', theme: 'animals' },
  { id: 'pengin', kana: 'ペンギン', script: 'katakana', romaji: 'pengin', fr: 'pingouin', en: 'penguin', emoji: '🐧', theme: 'animals' },
  { id: 'gorira', kana: 'ゴリラ', script: 'katakana', romaji: 'gorira', fr: 'gorille', en: 'gorilla', emoji: '🦍', theme: 'animals' },
  // Nourriture
  { id: 'pan', kana: 'パン', script: 'katakana', romaji: 'pan', fr: 'pain', en: 'bread', emoji: '🍞', theme: 'food' },
  { id: 'banana', kana: 'バナナ', script: 'katakana', romaji: 'banana', fr: 'banane', en: 'banana', emoji: '🍌', theme: 'food' },
  { id: 'tomato', kana: 'トマト', script: 'katakana', romaji: 'tomato', fr: 'tomate', en: 'tomato', emoji: '🍅', theme: 'food' },
  { id: 'piza', kana: 'ピザ', script: 'katakana', romaji: 'piza', alts: ['pizza'], fr: 'pizza', en: 'pizza', emoji: '🍕', theme: 'food' },
  { id: 'keeki', kana: 'ケーキ', script: 'katakana', romaji: 'kēki', alts: ['keeki', 'keki'], fr: 'gâteau', en: 'cake', emoji: '🍰', theme: 'food' },
  { id: 'sarada', kana: 'サラダ', script: 'katakana', romaji: 'sarada', fr: 'salade', en: 'salad', emoji: '🥗', theme: 'food' },
  { id: 'koohii', kana: 'コーヒー', script: 'katakana', romaji: 'kōhī', alts: ['koohii', 'kohi', 'kōhī', 'koohi'], fr: 'café', en: 'coffee', emoji: '☕', theme: 'food' },
  { id: 'miruku', kana: 'ミルク', script: 'katakana', romaji: 'miruku', fr: 'lait', en: 'milk', emoji: '🥛', theme: 'food' },
  // Nature
  { id: 'sakura', kana: 'サクラ', script: 'katakana', romaji: 'sakura', fr: 'cerisier en fleurs', en: 'cherry blossom', emoji: '🌸', theme: 'nature' },
  { id: 'tsubaki', kana: 'ツバキ', script: 'katakana', romaji: 'tsubaki', fr: 'camélia', en: 'camellia', emoji: '🌺', theme: 'nature' },
  { id: 'ajisai', kana: 'アジサイ', script: 'katakana', romaji: 'ajisai', fr: 'hortensia', en: 'hydrangea', emoji: '💠', theme: 'nature' },
  { id: 'bara', kana: 'バラ', script: 'katakana', romaji: 'bara', fr: 'rose', en: 'rose', emoji: '🌹', theme: 'nature' },
  // Quotidien
  { id: 'kamera', kana: 'カメラ', script: 'katakana', romaji: 'kamera', fr: 'appareil photo', en: 'camera', emoji: '📷', theme: 'life' },
  { id: 'hoteru', kana: 'ホテル', script: 'katakana', romaji: 'hoteru', fr: 'hôtel', en: 'hotel', emoji: '🏨', theme: 'life' },
  { id: 'nooto', kana: 'ノート', script: 'katakana', romaji: 'nōto', alts: ['nooto', 'noto'], fr: 'cahier', en: 'notebook', emoji: '📓', theme: 'life' },
  { id: 'nekutai', kana: 'ネクタイ', script: 'katakana', romaji: 'nekutai', fr: 'cravate', en: 'tie', emoji: '👔', theme: 'life' },
  { id: 'sukaato', kana: 'スカート', script: 'katakana', romaji: 'sukāto', alts: ['sukaato', 'sukato'], fr: 'jupe', en: 'skirt', emoji: '👗', theme: 'life' },
  { id: 'toire', kana: 'トイレ', script: 'katakana', romaji: 'toire', fr: 'toilettes', en: 'toilet', emoji: '🚻', theme: 'life' },
]

export const WORDS: Word[] = [...HIRAGANA_WORDS, ...KATAKANA_WORDS]

export const WORD_BY_ID: Record<string, Word> = Object.fromEntries(WORDS.map((w) => [w.id, w]))

export function wordsOfScript(script: KanaScript): Word[] {
  return WORDS.filter((w) => w.script === script)
}

export function wordsOfTheme(theme: WordThemeId, script?: KanaScript): Word[] {
  return WORDS.filter((w) => w.theme === theme && (script ? w.script === script : true))
}
