// Player settings: language, theme, map side and sound. Each is a per-browser
// convenience in localStorage; the game works the same without storage.

import { create } from 'zustand'
import { setLanguage, t, type Language } from '../i18n'

export type ThemeChoice = 'system' | 'light' | 'dark'
export type Layout = 'graph-left' | 'graph-right'

const KEYS = {
  language: 'komitaj.lang',
  theme: 'komitaj.theme',
  layout: 'komitaj.layout',
  sound: 'komitaj.sound',
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Storage may be blocked; the setting still applies for this visit.
  }
}

function storedTheme(): ThemeChoice {
  const value = read(KEYS.theme)
  return value === 'light' || value === 'dark' ? value : 'system'
}

/** Set the theme on <html>; "system" leaves it to prefers-color-scheme. */
export function applyTheme(theme: ThemeChoice = storedTheme()): void {
  if (theme === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme
}

/**
 * The chosen language, else Serbian. The game is made for Serbian speakers, many of whom keep
 * their browser in English, so the browser's language is not a hint; English is chosen by hand.
 */
function storedLanguage(): Language {
  const value = read(KEYS.language)
  return value === 'en' ? 'en' : 'sr'
}

/** Use a language for every text, and tell the page (lang, description) about it. */
export function applyLanguage(language: Language = storedLanguage()): void {
  setLanguage(language)
  document.documentElement.lang = language === 'sr' ? 'sr-Latn' : 'en'
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('app.tagline'))
}

interface SettingsState {
  language: Language
  theme: ThemeChoice
  layout: Layout
  /** Sound effects; off until the player turns them on. */
  sound: boolean
  setLanguage: (language: Language) => void
  setTheme: (theme: ThemeChoice) => void
  setLayout: (layout: Layout) => void
  setSound: (on: boolean) => void
}

export const useSettings = create<SettingsState>((set) => ({
  language: storedLanguage(),
  theme: storedTheme(),
  layout: read(KEYS.layout) === 'graph-right' ? 'graph-right' : 'graph-left',
  sound: read(KEYS.sound) === 'on',
  setLanguage: (language) => {
    write(KEYS.language, language)
    applyLanguage(language)
    set({ language })
  },
  setTheme: (theme) => {
    write(KEYS.theme, theme === 'system' ? null : theme)
    applyTheme(theme)
    set({ theme })
  },
  setLayout: (layout) => {
    write(KEYS.layout, layout)
    set({ layout })
  },
  setSound: (sound) => {
    write(KEYS.sound, sound ? 'on' : null)
    set({ sound })
  },
}))
