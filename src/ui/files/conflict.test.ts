import { describe, expect, it } from 'vitest'
import { conflictLines } from './conflict'

describe('conflictLines', () => {
  it('marks our side, their side and the markers', () => {
    const text = '<<<<<<< HEAD\nkifla 60\n=======\nkifla 55\n>>>>>>> luka\nburek 200\n'
    expect(conflictLines(text).map((l) => l.kind)).toEqual([
      'marker',
      'ours',
      'marker',
      'theirs',
      'marker',
      'plain',
      'plain',
    ])
  })

  it('leaves files without markers plain', () => {
    expect(conflictLines('a\n=======\nb').every((l) => l.kind === 'plain')).toBe(true)
  })
})
