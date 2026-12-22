import type { ReactNode } from 'react'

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

/**
 * Affiche un texte en rendant les voyelles à macron (ā ē ī ō ū) avec la lettre
 * de base suivie d'un macron dessiné en CSS (`.macron-vowel::after`).
 *
 * Pourquoi : la police serif du site (Shippori Mincho) ne contient pas les
 * glyphes précomposés ū/ō ; un glyphe de secours d'une autre police se voit
 * (plus gras, autre dessin). En gardant la lettre de base dans la police
 * courante et en dessinant le macron en CSS, le rendu reste uniforme partout.
 */
export function MacronText({ text }: { text: string }) {
  const parts: ReactNode[] = []
  let buffer = ''
  let key = 0
  for (const ch of text) {
    const base = MACRON_BASE[ch]
    if (base === undefined) {
      buffer += ch
      continue
    }
    if (buffer) {
      parts.push(buffer)
      buffer = ''
    }
    parts.push(
      <span key={key++} className="macron-vowel" aria-hidden="true">
        {base}
      </span>,
    )
  }
  if (buffer) parts.push(buffer)
  // Le texte accessible garde la vraie orthographe (avec macron)
  return (
    <span aria-label={text} role="text">
      {parts}
    </span>
  )
}
