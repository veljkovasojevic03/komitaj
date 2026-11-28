import { afterEach, describe, expect, it } from 'vitest'
import { en } from './en'
import { format, languageFor, setLanguage, t } from './index'
import { sr } from './sr'

afterEach(() => setLanguage('sr'))

describe('t', () => {
  it('returns the text of the current language', () => {
    expect(t('level.start')).toBe('Kreni')
    setLanguage('en')
    expect(t('level.start')).toBe('Start')
  })
})

describe('format', () => {
  it('fills known placeholders and keeps unknown ones', () => {
    expect(format('{n} poteza, {x}', { n: 3 })).toBe('3 poteza, {x}')
  })
})

describe('languageFor', () => {
  it('picks Serbian for the languages close to it, English for the rest', () => {
    expect(languageFor(['sr-Latn-RS', 'en'])).toBe('sr')
    expect(languageFor(['hr'])).toBe('sr')
    expect(languageFor(['bs-BA'])).toBe('sr')
    expect(languageFor(['en-US', 'sr'])).toBe('en')
    expect(languageFor(['de'])).toBe('en')
    expect(languageFor([])).toBe('en')
  })
})

/** Every text in a dictionary by its key. */
function leaves(node: unknown, prefix = ''): [string, string][] {
  if (typeof node === 'string') return [[prefix, node]]
  return Object.entries(node as Record<string, unknown>).flatMap(([k, v]) =>
    leaves(v, prefix ? `${prefix}.${k}` : k),
  )
}

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
const codeSpans = (text: string) => (text.match(/`/g) ?? []).length

describe('the English dictionary', () => {
  const english = new Map(leaves(en))

  it.each(leaves(sr))('%s keeps the placeholders and code of the Serbian text', (key, text) => {
    const translated = english.get(key)
    expect(translated, key).toBeDefined()
    expect(placeholders(translated!)).toEqual(placeholders(text))
    expect(codeSpans(translated!)).toBe(codeSpans(text))
    // A text is empty in English exactly when it is empty in Serbian.
    expect(translated === '').toBe(text === '')
  })

  it('has no key the Serbian one lacks', () => {
    const serbian = new Set(leaves(sr).map(([k]) => k))
    expect([...english.keys()].filter((k) => !serbian.has(k))).toEqual([])
  })
})
