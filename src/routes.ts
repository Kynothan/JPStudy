export type Route = 'kana' | 'ecriture' | 'quiz' | 'progression'

export const ROUTE_IDS: Route[] = ['kana', 'ecriture', 'quiz', 'progression']

export function parseHash(): Route {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0]
  const found = ROUTE_IDS.find((r) => r === raw)
  return found ?? 'kana'
}
