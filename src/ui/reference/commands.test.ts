import { describe, expect, it } from 'vitest'
import { run } from '../../engine'
import { t } from '../../i18n'
import { levelById } from '../../levels'
import { exampleStart, REF_GROUPS, REFERENCE } from './commands'

describe('command reference', () => {
  it.each(REFERENCE.map((e) => [e.id, e] as const))('%s: the example runs as shown', (_, entry) => {
    let state = exampleStart(entry)
    for (const command of entry.example.shown) {
      const result = run(state, command)
      // Every shown command is one the game knows; only the conflict example fails on purpose.
      expect(result.explanation?.code ?? '', command).not.toMatch(/^unknown|unsupported|parseError/)
      if (entry.id !== 'conflict') expect(result.exitCode, command).toBe(0)
      state = result.state
    }
  })

  it('has texts, a known group and a real level for every entry', () => {
    expect(new Set(REFERENCE.map((e) => e.id)).size).toBe(REFERENCE.length)
    for (const entry of REFERENCE) {
      expect(REF_GROUPS).toContain(entry.group)
      expect(t(`ref.entries.${entry.id}.what`)).not.toMatch(/^ref\./)
      if (entry.level) expect(levelById(entry.level)).toBeDefined()
    }
  })

  it('shows the conflict markers in the conflict example', () => {
    const entry = REFERENCE.find((e) => e.id === 'conflict')!
    let state = exampleStart(entry)
    state = run(state, 'git merge luka').state
    expect(run(state, 'cat cene.txt').output.map((l) => l.text)).toContain('<<<<<<< HEAD')
  })
})
