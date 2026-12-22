export type Route = 'kana' | 'writing' | 'practice' | 'reading' | 'progress'

export const ROUTE_IDS: Route[] = ['kana', 'writing', 'practice', 'reading', 'progress']

/** Base du site (ex. « /JPStudy/ ») — reprise de la config Vite */
const BASE_PATH = import.meta.env.BASE_URL

/** Anciennes routes (françaises) → nouvelles routes anglaises */
const ALIASES: Record<string, Route> = {
  quiz: 'practice',
  ecriture: 'writing',
  progression: 'progress',
  regles: 'reading',
}

/** Chemin d'une route (sans le dièse) */
export function pathFor(route: Route): string {
  return route === 'kana' ? BASE_PATH : `${BASE_PATH}${route}`
}

/**
 * Lit la route depuis l'URL (chemins réels : /JPStudy/practice).
 * Les anciens liens (#/quiz, #/ecriture, #/progression, /JPStudy/ecriture…)
 * sont redirigés une fois vers la nouvelle URL.
 */
export function parseLocation(): Route {
  const legacyRaw = window.location.hash.replace(/^#\/?/, '').split('?')[0]
  if (legacyRaw) {
    const mapped = ALIASES[legacyRaw] ?? legacyRaw
    const legacy = ROUTE_IDS.find((r) => r === mapped)
    if (legacy) {
      window.history.replaceState(null, '', pathFor(legacy))
      return legacy
    }
  }
  const path = window.location.pathname
  const rest = (path.startsWith(BASE_PATH) ? path.slice(BASE_PATH.length) : path)
    .replace(/^\/+|\/+$/g, '')
    .split('/')[0]
  const direct = ROUTE_IDS.find((r) => r === rest)
  if (direct) return direct
  const alias = ALIASES[rest]
  if (alias) {
    window.history.replaceState(null, '', pathFor(alias))
    return alias
  }
  return 'kana'
}
