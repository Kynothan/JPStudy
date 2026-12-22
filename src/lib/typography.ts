/**
 * Décompose les voyelles à macron (ā ē ī ō ū) en lettre de base + macron
 * combinant (U+0304). La police d'affichage latine du serif (Shippori Mincho)
 * ne contient pas les glyphes précomposés : rendre la lettre de base dans
 * cette police et le macron par la police de secours évite un glyphe de
 * substitution trop épais (effet « gras » sur certains appareils).
 */
const MACRON_BASE: Record<string, string> = {
  ā: 'a',
  ē: 'e',
  ī: 'i',
  ō: 'o',
  ū: 'u',
  Ā: 'A',
  Ē: 'E',
  Ī: 'I',
  Ō: 'O',
  Ū: 'U',
}

export function macron(text: string): string {
  return text.replace(/[āēīōūĀĒĪŌŪ]/g, (ch) => `${MACRON_BASE[ch]}\u0304`)
}
