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
  kana: string
  romaji: string
  alts?: string[]
  fr: string
  en: string
  emoji: string
  theme: WordThemeId
}

/** Petits mots courants écrits uniquement en hiragana de base (46 sons) */
export const WORDS: Word[] = [
  // Animaux
  { id: 'neko', kana: 'ねこ', romaji: 'neko', fr: 'chat', en: 'cat', emoji: '🐱', theme: 'animals' },
  { id: 'inu', kana: 'いぬ', romaji: 'inu', fr: 'chien', en: 'dog', emoji: '🐶', theme: 'animals' },
  { id: 'tori', kana: 'とり', romaji: 'tori', fr: 'oiseau', en: 'bird', emoji: '🐦', theme: 'animals' },
  { id: 'uma', kana: 'うま', romaji: 'uma', fr: 'cheval', en: 'horse', emoji: '🐴', theme: 'animals' },
  { id: 'ushi', kana: 'うし', romaji: 'ushi', fr: 'vache', en: 'cow', emoji: '🐮', theme: 'animals' },
  { id: 'sakana', kana: 'さかな', romaji: 'sakana', fr: 'poisson', en: 'fish', emoji: '🐟', theme: 'animals' },
  // Nourriture
  { id: 'sushi', kana: 'すし', romaji: 'sushi', fr: 'sushi', en: 'sushi', emoji: '🍣', theme: 'food' },
  { id: 'niku', kana: 'にく', romaji: 'niku', fr: 'viande', en: 'meat', emoji: '🥩', theme: 'food' },
  { id: 'yasai', kana: 'やさい', romaji: 'yasai', fr: 'légumes', en: 'vegetables', emoji: '🥬', theme: 'food' },
  { id: 'mochi', kana: 'もち', romaji: 'mochi', fr: 'mochi (gâteau de riz)', en: 'mochi (rice cake)', emoji: '🍡', theme: 'food' },
  { id: 'nashi', kana: 'なし', romaji: 'nashi', fr: 'poire', en: 'pear', emoji: '🍐', theme: 'food' },
  { id: 'mame', kana: 'まめ', romaji: 'mame', fr: 'haricot', en: 'bean', emoji: '🫘', theme: 'food' },
  // Nature
  { id: 'yama', kana: 'やま', romaji: 'yama', fr: 'montagne', en: 'mountain', emoji: '⛰️', theme: 'nature' },
  { id: 'kawa', kana: 'かわ', romaji: 'kawa', fr: 'rivière', en: 'river', emoji: '🏞️', theme: 'nature' },
  { id: 'sora', kana: 'そら', romaji: 'sora', fr: 'ciel', en: 'sky', emoji: '🌤️', theme: 'nature' },
  { id: 'umi', kana: 'うみ', romaji: 'umi', fr: 'mer', en: 'sea', emoji: '🌊', theme: 'nature' },
  { id: 'hana', kana: 'はな', romaji: 'hana', fr: 'fleur', en: 'flower', emoji: '🌸', theme: 'nature' },
  { id: 'tsuki', kana: 'つき', romaji: 'tsuki', fr: 'lune', en: 'moon', emoji: '🌙', theme: 'nature' },
  // Quotidien
  { id: 'hon', kana: 'ほん', romaji: 'hon', fr: 'livre', en: 'book', emoji: '📖', theme: 'life' },
  { id: 'ie', kana: 'いえ', romaji: 'ie', fr: 'maison', en: 'house', emoji: '🏠', theme: 'life' },
  { id: 'kutsu', kana: 'くつ', romaji: 'kutsu', fr: 'chaussure', en: 'shoe', emoji: '👟', theme: 'life' },
  { id: 'kasa', kana: 'かさ', romaji: 'kasa', fr: 'parapluie', en: 'umbrella', emoji: '☂️', theme: 'life' },
  { id: 'tokei', kana: 'とけい', romaji: 'tokei', fr: 'horloge', en: 'clock', emoji: '🕐', theme: 'life' },
  { id: 'me', kana: 'め', romaji: 'me', fr: 'œil', en: 'eye', emoji: '👁️', theme: 'life' },
]

export const WORD_BY_ID: Record<string, Word> = Object.fromEntries(WORDS.map((w) => [w.id, w]))

export function wordsOfTheme(theme: WordThemeId): Word[] {
  return WORDS.filter((w) => w.theme === theme)
}
