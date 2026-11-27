import { describe, expect, it } from 'vitest'
import { format, t } from './index'

describe('t', () => {
  it('returns the Serbian text for a key', () => {
    expect(t('app.name')).toBe('Komitaj')
  })
})

describe('format', () => {
  it('fills known placeholders and keeps unknown ones', () => {
    expect(format('{n} poteza, {x}', { n: 3 })).toBe('3 poteza, {x}')
  })
})
