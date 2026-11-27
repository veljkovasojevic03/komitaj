import { sr } from './sr'

type Widen<T> = { [K in keyof T]: T[K] extends string ? string : Widen<T[K]> }

/** Shape every language dictionary must match. */
export type Dictionary = Widen<typeof sr>

type Leaves<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : Leaves<T[K], `${Prefix}${K}.`>
}[keyof T & string]

/** Every valid translation key, e.g. `'app.tagline'`. Typos are compile errors. */
export type TranslationKey = Leaves<Dictionary>

const dictionaries: Record<string, Dictionary> = { sr }
let current: Dictionary = sr

export function setLanguage(lang: keyof typeof dictionaries): void {
  current = dictionaries[lang] ?? sr
}

/** Look up a key and fill `{name}` placeholders from `params`. */
export function t(key: TranslationKey, params?: Record<string, string | number>): string {
  let node: unknown = current
  for (const part of key.split('.')) node = (node as Record<string, unknown>)[part]
  return format(typeof node === 'string' ? node : key, params)
}

/** Replace `{name}` placeholders; unknown placeholders are left as they are. */
export function format(text: string, params?: Record<string, string | number>): string {
  if (!params) return text
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  )
}
