import { describe, expect, it } from 'vitest'
import { soundFor } from './sound'

describe('soundFor', () => {
  it('picks a sound from the command events', () => {
    expect(soundFor([{ type: 'mergeConflict', paths: ['a'] }])).toBe('conflict')
    expect(soundFor([{ type: 'commitCreated', hash: 'b', parents: ['a'], branch: 'main' }])).toBe(
      'commit',
    )
    expect(
      soundFor([{ type: 'commitCreated', hash: 'c', parents: ['a', 'b'], branch: 'main' }]),
    ).toBe('merge')
    expect(soundFor([{ type: 'branchMoved', name: 'main', from: 'a', to: 'b' }])).toBe('commit')
    expect(soundFor([{ type: 'indexChanged', paths: ['a'] }])).toBeNull()
  })
})
