import raw from './strokes.json'

export interface StrokeData {
  /** viewBox SVG (ex. "0 0 109 109") */
  vb: string
  /** Chemins SVG des traits, dans l'ordre officiel */
  strokes: string[]
}

/**
 * Tracés d'ordre des traits des kana de base et de leurs formes voisées
 * (hiragana + katakana). Les combinaisons yōon (きゃ…) n'ont pas de tracé
 * propre : elles s'écrivent avec deux caractères.
 * Source : KanjiVG (https://kanjivg.tagaini.net) — licence CC BY-SA 3.0.
 */
const STROKES = raw as unknown as Record<string, StrokeData>

export function getStrokes(kana: string): StrokeData | undefined {
  return STROKES[kana]
}
