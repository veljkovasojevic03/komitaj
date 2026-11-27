import { describe, expect, it } from 'vitest'
import { createRepo, run, type RepoState } from '../../engine'
import { layoutGraph } from './layout'

function play(commands: string[]): RepoState {
  let state = createRepo()
  for (const c of commands) state = run(state, c).state
  return state
}

const branched = [
  'git init',
  'touch a',
  'git add a',
  'git commit -m one',
  'git switch -c feature',
  'touch f',
  'git add f',
  'git commit -m f1',
  'git switch main',
  'touch m',
  'git add m',
  'git commit -m m1',
]

describe('layoutGraph', () => {
  it('is empty before git init', () => {
    expect(layoutGraph(null).nodes).toEqual([])
  })

  it('marks an unborn branch', () => {
    const layout = layoutGraph(play(['git init']).git)
    expect(layout.unborn).toBe(true)
    expect(layout.head).toEqual({ hash: null, branch: 'main', detached: false })
  })

  it('puts main on lane 0 and a branch on its own lane, time left to right', () => {
    const layout = layoutGraph(play(branched).git)
    const bySubject = Object.fromEntries(layout.nodes.map((n) => [n.subject, n]))
    expect(bySubject.one.lane).toBe(0)
    expect(bySubject.m1.lane).toBe(0)
    expect(bySubject.f1.lane).toBe(1)
    expect(bySubject.one.col).toBeLessThan(bySubject.f1.col)
    expect(bySubject.f1.col).toBeLessThan(bySubject.m1.col)
  })

  it('draws a merge as an interchange with two incoming edges', () => {
    const layout = layoutGraph(play([...branched, 'git merge feature']).git)
    const merge = layout.nodes.find((n) => n.merge)!
    expect(merge.lane).toBe(0)
    expect(layout.edges.filter((e) => e.id.endsWith(merge.hash))).toHaveLength(2)
  })

  it('keeps commits abandoned by reset as ghosts', () => {
    const layout = layoutGraph(play([...branched, 'git reset --hard HEAD~1']).git)
    const m1 = layout.nodes.find((n) => n.subject === 'm1')!
    expect(m1.ghost).toBe(true)
    expect(layout.nodes.filter((n) => !n.ghost)).toHaveLength(2)
  })

  it('stacks labels on the same commit with the current branch closest', () => {
    const layout = layoutGraph(
      play([...branched.slice(0, 4), 'git branch zeta', 'git branch alfa']).git,
    )
    expect(layout.labels.map((l) => [l.branch, l.stack, l.current])).toEqual([
      ['main', 0, true],
      ['alfa', 1, false],
      ['zeta', 2, false],
    ])
  })

  it('tracks a detached HEAD', () => {
    const state = play([...branched, 'git checkout HEAD~1'])
    expect(layoutGraph(state.git).head.detached).toBe(true)
  })
})
