import { useSyncExternalStore } from 'react'

type Listener = () => void

const listeners = new Set<Listener>()
let cachedVoice: SpeechSynthesisVoice | null = null
let initialized = false

export function speechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  )
}

const PREFERRED_VOICES = [
  'nanami',
  'haruka',
  'ayumi',
  'kyoko',
  'otoya',
  'keita',
  'ichiro',
  'sayaka',
  'google',
]

function scoreVoice(v: SpeechSynthesisVoice): number {
  const name = v.name.toLowerCase()
  let score = 0
  if (name.includes('natural') || name.includes('neural')) score += 20
  if (name.includes('online')) score += 4
  PREFERRED_VOICES.forEach((p, i) => {
    if (name.includes(p)) score += 10 - i * 0.5
  })
  if (v.localService) score += 2
  if (v.lang.toLowerCase() === 'ja-jp') score += 1
  return score
}

function refreshVoice(): void {
  if (!speechSupported()) return
  const voices = window.speechSynthesis.getVoices()
  if (voices.length === 0) return
  const ja = voices.filter((v) => v.lang.toLowerCase().startsWith('ja'))
  ja.sort((a, b) => scoreVoice(b) - scoreVoice(a))
  const next = ja[0] ?? null
  if ((next?.voiceURI ?? null) !== (cachedVoice?.voiceURI ?? null)) {
    cachedVoice = next
    listeners.forEach((l) => l())
  }
}

export function initSpeech(): void {
  if (initialized || !speechSupported()) return
  initialized = true
  refreshVoice()
  window.speechSynthesis.addEventListener('voiceschanged', refreshVoice)
}

function subscribe(cb: Listener): () => void {
  initSpeech()
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

function getSnapshot(): boolean {
  return cachedVoice !== null
}

/** Indique si une voix japonaise (ja-JP) est disponible dans le navigateur. */
export function useJaVoiceAvailable(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}

function prepareUtterance(text: string, rate: number): SpeechSynthesisUtterance {
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'ja-JP'
  if (cachedVoice) u.voice = cachedVoice
  u.rate = rate
  u.pitch = 1
  return u
}

/** Prononce un kana (ou un mot) avec la voix japonaise du navigateur. */
export function speak(text: string, opts: { rate?: number } = {}): boolean {
  if (!speechSupported()) return false
  initSpeech()
  refreshVoice()
  const synth = window.speechSynthesis
  synth.cancel()
  synth.speak(prepareUtterance(text, opts.rate ?? 0.8))
  return true
}

/** Prononce une suite de kana à la queue leu leu. */
export function speakSequence(texts: string[], opts: { rate?: number } = {}): boolean {
  if (!speechSupported()) return false
  initSpeech()
  refreshVoice()
  const synth = window.speechSynthesis
  synth.cancel()
  for (const t of texts) {
    synth.speak(prepareUtterance(t, opts.rate ?? 0.9))
  }
  return true
}

export function stopSpeaking(): void {
  if (speechSupported()) window.speechSynthesis.cancel()
}
