export type Route = 'kana' | 'ecriture' | 'quiz' | 'progression'

export interface RouteInfo {
  id: Route
  label: string
  jp: string
}

export const ROUTES: RouteInfo[] = [
  { id: 'kana', label: 'Kana', jp: 'かな表' },
  { id: 'ecriture', label: 'Écriture', jp: '書き方' },
  { id: 'quiz', label: 'Entraînement', jp: '練習' },
  { id: 'progression', label: 'Progression', jp: '進捗' },
]

export function parseHash(): Route {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0]
  const found = ROUTES.find((r) => r.id === raw)
  return found ? found.id : 'kana'
}
