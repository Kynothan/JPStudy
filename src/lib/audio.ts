import { useSyncExternalStore } from 'react'

type Listener = () => void

export interface AudioPrefs {
  /** voiceURI choisi par l'utilisateur (null = choix automatique) */
  voiceURI: string | null
  /** Vitesse choisie par l'utilisateur (null = vitesse par défaut) */
  rate: number | null
}

export const DEFAULT_RATE = 0.75
export const MIN_RATE = 0.4
export const MAX_RATE = 1.1
const SEQ_RATE_BONUS = 0.04
/** Ancienne vitesse par défaut : si elle a été enregistrée par la v1, on la considère comme non personnalisée. */
const LEGACY_DEFAULT_RATE = 0.68

const PREFS_KEY = 'jpstudy.audio.v1'

export interface AudioState {
  supported: boolean
  /** Voix japonaises disponibles, triées de la plus naturelle à la moins bonne */
  voices: SpeechSynthesisVoice[]
  /** Voix effectivement utilisée */
  voice: SpeechSynthesisVoice | null
  rate: number
  voiceURI: string | null
}

const listeners = new Set<Listener>()
let initialized = false
let prefsLoaded = false
let prefs: AudioPrefs = { voiceURI: null, rate: null }
const jaVoices: SpeechSynthesisVoice[] = []
let activeVoice: SpeechSynthesisVoice | null = null

let snapshot: AudioState = {
  supported: false,
  voices: [],
  voice: null,
  rate: DEFAULT_RATE,
  voiceURI: null,
}

const SERVER_SNAPSHOT: AudioState = snapshot

export function speechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  )
}

function clampRate(rate: number): number {
  return Math.round(Math.min(MAX_RATE, Math.max(MIN_RATE, rate)) * 100) / 100
}

function loadPrefs(): void {
  if (prefsLoaded) return
  prefsLoaded = true
  try {
    const raw = window.localStorage.getItem(PREFS_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as Partial<AudioPrefs>
    let rate: number | null = null
    if (typeof parsed.rate === 'number' && Number.isFinite(parsed.rate)) {
      // Une vitesse restée à l'ancienne valeur par défaut n'est pas une personnalisation.
      rate = Math.abs(parsed.rate - LEGACY_DEFAULT_RATE) < 0.001 ? null : clampRate(parsed.rate)
    }
    prefs = {
      voiceURI: typeof parsed.voiceURI === 'string' ? parsed.voiceURI : null,
      rate,
    }
  } catch {
    // localStorage indisponible ou contenu invalide : on garde les valeurs par défaut
  }
}

function savePrefs(): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    // ignoré
  }
}

/**
 * Qualité perçue des voix ja-JP.
 * Ordre : voix neuronales (Natural/Neural) > voix cloud Google > voix « online »
 * > voix SAPI locales (Haruka, Ayumi, Ichiro… souvent robotiques).
 */
function scoreVoice(v: SpeechSynthesisVoice): number {
  const name = v.name.toLowerCase()
  let score = 0
  if (name.includes('natural') || name.includes('neural')) score += 60
  if (name.includes('google')) score += 40
  if (name.includes('nanami')) score += 30
  if (name.includes('online')) score += 12
  if (
    name.includes('haruka') ||
    name.includes('ayumi') ||
    name.includes('sayaka') ||
    name.includes('ichiro') ||
    name.includes('kyoko') ||
    name.includes('otoya')
  ) {
    score += 6
  }
  if (name.includes('espeak') || name.includes('compact') || name.includes('robot')) score -= 40
  if (v.localService) score += 1
  if (v.lang.toLowerCase().replace('_', '-').startsWith('ja')) score += 2
  return score
}

function rebuild(notify: boolean): void {
  const supported = speechSupported()
  if (supported) {
    const fetched = window.speechSynthesis
      .getVoices()
      .filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('ja'))
    fetched.sort((a, b) => scoreVoice(b) - scoreVoice(a))
    if (fetched.length > 0) {
      jaVoices.length = 0
      jaVoices.push(...fetched)
    }
  }

  let next: SpeechSynthesisVoice | null = null
  if (prefs.voiceURI) {
    next = jaVoices.find((v) => v.voiceURI === prefs.voiceURI) ?? null
  }
  if (!next) next = jaVoices[0] ?? null
  activeVoice = next

  snapshot = {
    supported,
    voices: [...jaVoices],
    voice: activeVoice,
    rate: prefs.rate ?? DEFAULT_RATE,
    voiceURI: activeVoice?.voiceURI ?? null,
  }
  if (notify) listeners.forEach((l) => l())
}

export function initSpeech(): void {
  if (initialized) return
  initialized = true
  loadPrefs()
  rebuild(false)
  if (!speechSupported()) return
  window.speechSynthesis.addEventListener('voiceschanged', () => rebuild(true))
}

function subscribe(cb: Listener): () => void {
  initSpeech()
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

function getState(): AudioState {
  return snapshot
}

function getServerState(): AudioState {
  return SERVER_SNAPSHOT
}

/** État complet de l'audio (voix disponibles, voix active, vitesse). */
export function useAudioState(): AudioState {
  return useSyncExternalStore(subscribe, getState, getServerState)
}

/** Indique si une voix japonaise (ja-JP) est disponible dans le navigateur. */
export function useJaVoiceAvailable(): boolean {
  return useSyncExternalStore(subscribe, () => snapshot.voice !== null, () => false)
}

/** Choisit une voix japonaise précise (persisté dans le navigateur). */
export function setVoiceURI(voiceURI: string | null): void {
  initSpeech()
  prefs = { ...prefs, voiceURI }
  savePrefs()
  rebuild(true)
}

/** Règle la vitesse de lecture (persisté dans le navigateur). */
export function setRate(rate: number): void {
  initSpeech()
  prefs = { ...prefs, rate: clampRate(rate) }
  savePrefs()
  rebuild(true)
}

function prepareUtterance(text: string, rate: number): SpeechSynthesisUtterance {
  const u = new SpeechSynthesisUtterance(text)
  u.lang = activeVoice?.lang ?? 'ja-JP'
  if (activeVoice) u.voice = activeVoice
  u.rate = clampRate(rate)
  u.pitch = 1
  u.volume = 1
  return u
}

/** Prononce un kana (ou un mot) avec la voix japonaise choisie. */
export function speak(text: string, opts: { rate?: number } = {}): boolean {
  if (!speechSupported()) return false
  initSpeech()
  if (!activeVoice) rebuild(false)
  const synth = window.speechSynthesis
  synth.cancel()
  synth.speak(prepareUtterance(text, opts.rate ?? prefs.rate ?? DEFAULT_RATE))
  return true
}

/** Prononce une suite de kana à la queue leu leu (un peu plus enchaîné qu'un kana isolé). */
export function speakSequence(texts: string[], opts: { rate?: number } = {}): boolean {
  if (!speechSupported()) return false
  initSpeech()
  if (!activeVoice) rebuild(false)
  const synth = window.speechSynthesis
  synth.cancel()
  const rate = opts.rate ?? (prefs.rate ?? DEFAULT_RATE) + SEQ_RATE_BONUS
  for (const t of texts) {
    synth.speak(prepareUtterance(t, rate))
  }
  return true
}

export function stopSpeaking(): void {
  if (speechSupported()) window.speechSynthesis.cancel()
}
