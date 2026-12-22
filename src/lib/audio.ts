import { useSyncExternalStore } from 'react'
import { ALL_KANA, KANA_BY_CHAR, KANA_ROWS } from '../data/kana'
import { WORDS } from '../data/words'
import { READING_EXAMPLES } from '../data/reading'

type Listener = () => void

export const DEFAULT_RATE = 0.75
export const MIN_RATE = 0.4
export const MAX_RATE = 1.1
const SEQ_RATE_BONUS = 0.04
/** Ancienne vitesse par défaut : si elle a été enregistrée par la v1, on la considère comme non personnalisée. */
const LEGACY_DEFAULT_RATE = 0.68

const PREFS_KEY = 'jpstudy.audio.v1'
const AUDIO_BASE = `${import.meta.env.BASE_URL}audio/`

/** Fichier WAV silencieux d'une trame : sert à « débloquer » la lecture au premier geste (iOS/Safari). */
const SILENT_WAV =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='

/**
 * Prononciations intégrées au site (fichiers audio d'une voix neuronale
 * japonaise) : le son est identique partout et sur tous les appareils, sans
 * voix ni langue japonaise installée dans le navigateur ou le système.
 */
const KANA_AUDIO: Record<string, string> = {}
for (const k of ALL_KANA) KANA_AUDIO[k.kana] = `${AUDIO_BASE}kana/${k.romaji}.mp3`

/** suite de kana (ex. « a-i-u-e-o ») → fichier de la série complète */
const ROW_AUDIO: Record<string, string> = {}
for (const row of KANA_ROWS.hiragana) {
  ROW_AUDIO[row.items.map((k) => k.romaji).join('-')] = `${AUDIO_BASE}rows/${row.id}.mp3`
}

/** Mots prononcés dans les quiz de mots, le test de voix et les exemples des règles de lecture */
const WORD_AUDIO: Record<string, string> = {
  'こんにちは': `${AUDIO_BASE}words/konnichiwa.mp3`,
}
for (const w of WORDS) WORD_AUDIO[w.kana] = `${AUDIO_BASE}words/${w.id}.mp3`
for (const ex of READING_EXAMPLES) {
  if (!(ex.kana in WORD_AUDIO)) WORD_AUDIO[ex.kana] = `${AUDIO_BASE}examples/${ex.id}.mp3`
}

export interface AudioState {
  supported: boolean
  rate: number
}

const listeners = new Set<Listener>()
let initialized = false
let prefsLoaded = false
let savedRate: number | null = null
let player: HTMLAudioElement | null = null
let unlocked = false
/** Lecture demandée mais bloquée par le navigateur : rejouée au prochain geste */
let pending: { url: string; rate: number } | null = null

let snapshot: AudioState = { supported: true, rate: DEFAULT_RATE }
const SERVER_SNAPSHOT: AudioState = snapshot

function clampRate(rate: number): number {
  return Math.round(Math.min(MAX_RATE, Math.max(MIN_RATE, rate)) * 100) / 100
}

function loadPrefs(): void {
  if (prefsLoaded) return
  prefsLoaded = true
  try {
    const raw = window.localStorage.getItem(PREFS_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as { rate?: unknown }
    if (typeof parsed.rate === 'number' && Number.isFinite(parsed.rate)) {
      // Une vitesse restée à l'ancienne valeur par défaut n'est pas une personnalisation.
      savedRate = Math.abs(parsed.rate - LEGACY_DEFAULT_RATE) < 0.001 ? null : clampRate(parsed.rate)
    }
  } catch {
    // localStorage indisponible ou contenu invalide : valeurs par défaut
  }
}

function savePrefs(): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify({ rate: savedRate }))
  } catch {
    // ignoré
  }
}

function refresh(notify: boolean): void {
  snapshot = { supported: true, rate: savedRate ?? DEFAULT_RATE }
  if (notify) listeners.forEach((l) => l())
}

function ensurePlayer(): HTMLAudioElement {
  if (!player) {
    player = new Audio()
    player.preload = 'auto'
  }
  return player
}

/** Débloque la lecture au premier geste de l'utilisateur (règle d'autoplay iOS/Safari). */
function unlockAudio(): void {
  if (unlocked || typeof Audio === 'undefined') return
  unlocked = true
  const p = ensurePlayer()
  try {
    p.muted = true
    p.src = SILENT_WAV
    const res = p.play()
    const done = () => {
      // Ne coupe que si le lecteur joue encore le fichier silencieux
      if (player && player.src.startsWith('data:')) {
        player.muted = false
        player.pause()
      }
    }
    if (res && typeof res.then === 'function') {
      res.then(done).catch((err: unknown) => {
        p.muted = false
        // AbortError = notre propre lecture réelle a remplacé le fichier silencieux :
        // le geste a bien débloqué le lecteur. Seul un refus explicite repart à zéro.
        if (err && (err as { name?: string }).name === 'NotAllowedError') unlocked = false
      })
    } else {
      done()
    }
  } catch {
    unlocked = false
    p.muted = false
  }
}

function retryPending(): void {
  if (!pending) return
  const next = pending
  pending = null
  startPlayback(next.url, next.rate)
}

function onGesture(): void {
  unlockAudio()
  retryPending()
}

function installGestureListeners(): void {
  if (typeof window === 'undefined') return
  window.addEventListener('pointerdown', onGesture, { capture: true, passive: true })
  window.addEventListener('keydown', onGesture, { capture: true, passive: true })
}

function startPlayback(url: string, rate: number): void {
  if (typeof Audio === 'undefined') return
  const p = ensurePlayer()
  p.muted = false
  try {
    const resolved = new URL(url, window.location.href).href
    if (p.src !== resolved) p.src = url
    p.currentTime = 0
    p.playbackRate = clampRate(rate)
    const res = p.play()
    if (res && typeof res.catch === 'function') {
      res.catch(() => {
        // Bloqué par la politique d'autoplay : on rejouera au prochain geste
        pending = { url, rate }
      })
    }
  } catch {
    pending = { url, rate }
  }
}

function playBundled(url: string, rate: number): boolean {
  stopSpeaking()
  startPlayback(url, rate)
  return true
}

export function initSpeech(): void {
  if (initialized) return
  initialized = true
  loadPrefs()
  refresh(false)
  installGestureListeners()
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

/** Vitesse de lecture des sons (persistée dans le navigateur). */
export function useAudioState(): AudioState {
  return useSyncExternalStore(subscribe, getState, getServerState)
}

/** Les prononciations sont intégrées au site : toujours disponibles. */
export function useJaVoiceAvailable(): boolean {
  initSpeech()
  return true
}

/** Règle la vitesse de lecture (persistée dans le navigateur). */
export function setRate(rate: number): void {
  initSpeech()
  savedRate = clampRate(rate)
  savePrefs()
  refresh(true)
}

/** Prononce un kana ou le mot de test à partir des fichiers intégrés. */
export function speak(text: string, opts: { rate?: number } = {}): boolean {
  initSpeech()
  const rate = opts.rate ?? savedRate ?? DEFAULT_RATE
  const url = KANA_AUDIO[text] ?? WORD_AUDIO[text]
  if (!url) return false
  return playBundled(url, rate)
}

/** Prononce une suite de kana (ex. une série gojūon : あいうえお). */
export function speakSequence(texts: string[], opts: { rate?: number } = {}): boolean {
  initSpeech()
  const rate = opts.rate ?? (savedRate ?? DEFAULT_RATE) + SEQ_RATE_BONUS
  const key = texts.map((t) => KANA_BY_CHAR[t]?.romaji).join('-')
  const url = ROW_AUDIO[key]
  if (!url) return false
  return playBundled(url, rate)
}

export function stopSpeaking(): void {
  pending = null
  if (!player) return
  try {
    player.pause()
    player.currentTime = 0
  } catch {
    // ignoré
  }
}
