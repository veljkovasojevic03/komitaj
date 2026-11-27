import { describe, expect, it } from 'vitest'
import { createRepo, run, type CommandResult, type RepoState } from './index'
import { merge3 } from './merge3'

function play(commands: string[], start: RepoState = createRepo()) {
  let state = start
  let last: CommandResult | undefined
  for (const c of commands) {
    last = run(state, c)
    state = last.state
  }
  return { state, last: last! }
}

/** main and feature both change line 1 of a.txt. */
const diverged = [
  'git init',
  'echo base > a.txt',
  'git add a.txt',
  'git commit -m base',
  'git switch -c feature',
  'echo theirs > a.txt',
  'git commit -am theirs',
  'git switch main',
  'echo ours > a.txt',
  'git commit -am ours',
]

const labels = { ours: 'HEAD', theirs: 'feature' }

describe('merge3', () => {
  it('takes changes from both sides when they do not touch', () => {
    const r = merge3('1\n2\n3\n4\n5\n', 'one\n2\n3\n4\n5\n', '1\n2\n3\n4\nfive\n', labels)
    expect(r).toEqual({ clean: true, content: 'one\n2\n3\n4\nfive\n' })
  })

  it('writes git conflict markers', () => {
    const r = merge3('a\n', 'ours\n', 'theirs\n', labels)
    expect(r.clean).toBe(false)
    expect(r.content).toBe('<<<<<<< HEAD\nours\n=======\ntheirs\n>>>>>>> feature\n')
  })

  it('accepts identical changes on both sides', () => {
    expect(merge3('a\n', 'b\n', 'b\n', labels)).toEqual({ clean: true, content: 'b\n' })
  })
})

describe('merge', () => {
  it('reports conflicts as events and explanation', () => {
    const r = play([...diverged, 'git merge feature']).last
    expect(r.exitCode).toBe(1)
    expect(r.events).toContainEqual({ type: 'mergeConflict', paths: ['a.txt'] })
    expect(r.explanation).toMatchObject({ code: 'mergeConflict', params: { files: 'a.txt' } })
    expect(r.state.git!.merge).not.toBeNull()
  })

  it('concludes with a two-parent commit after resolving', () => {
    const { state } = play([
      ...diverged,
      'git merge feature',
      'echo both > a.txt',
      'git add a.txt',
      'git commit',
    ])
    const repo = state.git!
    const head = repo.objects[repo.branches.main]
    expect(head.type === 'commit' && head.parents).toHaveLength(2)
    expect(repo.merge).toBeNull()
  })
})

describe('unsupported conflicts leave the state untouched', () => {
  it('rebase', () => {
    const { state } = play([...diverged, 'git switch feature'])
    const r = run(state, 'git rebase main')
    expect(r.exitCode).toBe(1)
    expect(r.explanation?.code).toBe('rebaseConflictUnsupported')
    expect(r.state).toEqual(state)
    expect(r.events).toEqual([])
  })

  it('rebase that conflicts on a later commit', () => {
    const { state } = play([
      'git init',
      'echo base > a.txt',
      'git add a.txt',
      'git commit -m base',
      'git switch -c feature',
      'echo x > other.txt',
      'git add other.txt',
      'git commit -m "applies cleanly"',
      'echo theirs > a.txt',
      'git commit -am "conflicts"',
      'git switch main',
      'echo ours > a.txt',
      'git commit -am ours',
      'git switch feature',
    ])
    const r = run(state, 'git rebase main')
    expect(r.explanation?.code).toBe('rebaseConflictUnsupported')
    expect(r.state).toEqual(state)
  })

  it('revert', () => {
    const { state } = play([...diverged, 'echo again > a.txt', 'git commit -am again'])
    const r = run(state, 'git revert HEAD~1')
    expect(r.explanation?.code).toBe('revertConflictUnsupported')
    expect(r.state).toEqual(state)
  })
})

describe('rebase', () => {
  it('reports rewritten commits for the animation', () => {
    const { state } = play([
      'git init',
      'touch a',
      'git add a',
      'git commit -m one',
      'git switch -c feature',
      'touch f',
      'git add f',
      'git commit -m f',
      'git switch main',
      'touch m',
      'git add m',
      'git commit -m m',
      'git switch feature',
    ])
    const old = state.git!.branches.feature
    const r = run(state, 'git rebase main')
    const rewritten = r.events.find((e) => e.type === 'commitsRewritten')
    expect(rewritten).toEqual({
      type: 'commitsRewritten',
      mapping: { [old]: r.state.git!.branches.feature },
    })
  })
})
