export type ReadingRuleId = 'particles' | 'sokuon' | 'longVowels' | 'n' | 'yoon'

export interface ReadingExample {
  /** Identifiant du fichier audio (public/audio/examples/<id>.mp3) */
  id: string
  kana: string
  romaji: string
  fr: string
  en: string
}

export interface ReadingRule {
  id: ReadingRuleId
  examples: ReadingExample[]
}

export const READING_RULES: ReadingRule[] = [
  {
    id: 'particles',
    examples: [
      { id: 'watashiwa', kana: 'わたしは', romaji: 'watashi wa', fr: 'quant à moi', en: 'as for me' },
      { id: 'gakkoue', kana: 'がっこうへ', romaji: 'gakkō e', fr: 'vers l’école', en: 'to school' },
      { id: 'hono', kana: 'ほんを', romaji: 'hon o', fr: 'un livre (objet du verbe)', en: 'a book (object)' },
    ],
  },
  {
    id: 'sokuon',
    examples: [
      { id: 'kitte', kana: 'きって', romaji: 'kitte', fr: 'un timbre', en: 'a stamp' },
      { id: 'gakkou', kana: 'がっこう', romaji: 'gakkō', fr: 'l’école', en: 'school' },
    ],
  },
  {
    id: 'longVowels',
    examples: [
      { id: 'okaasan', kana: 'おかあさん', romaji: 'okāsan', fr: 'maman', en: 'mother' },
      { id: 'ookii', kana: 'おおきい', romaji: 'ōkii', fr: 'grand', en: 'big' },
      { id: 'sensei', kana: 'せんせい', romaji: 'sensei', fr: 'professeur', en: 'teacher' },
    ],
  },
  {
    id: 'n',
    examples: [
      { id: 'onna', kana: 'おんな', romaji: 'onna', fr: 'femme', en: 'woman' },
      { id: 'shinbun', kana: 'しんぶん', romaji: 'shinbun', fr: 'journal', en: 'newspaper' },
      { id: 'honya', kana: 'ほんや', romaji: 'hon’ya', fr: 'librairie', en: 'bookshop' },
    ],
  },
  {
    id: 'yoon',
    examples: [
      { id: 'kyaku', kana: 'きゃく', romaji: 'kyaku', fr: 'client', en: 'customer' },
      { id: 'shumi', kana: 'しゅみ', romaji: 'shumi', fr: 'passion, hobby', en: 'hobby' },
      { id: 'ryokou', kana: 'りょこう', romaji: 'ryokō', fr: 'voyage', en: 'trip' },
    ],
  },
]

export const READING_EXAMPLES: ReadingExample[] = READING_RULES.flatMap((r) => r.examples)
