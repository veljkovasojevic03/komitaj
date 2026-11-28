import { describe, expect, it } from 'vitest'
import { addServerRepo, createRepo, run, runAs, type RepoState } from '../../engine'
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

describe('merge in progress', () => {
  const conflicted = [
    'git init',
    'echo a > f',
    'git add f',
    'git commit -m one',
    'git switch -c feature',
    'echo b > f',
    'git commit -am b',
    'git switch main',
    'echo c > f',
    'git commit -am c',
    'git merge feature',
  ]

  it('reserves a column for the future interchange on the HEAD lane', () => {
    const layout = layoutGraph(play(conflicted).git)
    const head = layout.nodes.find((n) => n.hash === layout.head.hash)!
    expect(layout.pending).not.toBeNull()
    expect(layout.pending!.y).toBe(head.y)
    expect(layout.pending!.x).toBeGreaterThan(Math.max(...layout.nodes.map((n) => n.x)))
    expect(layout.pending!.edges).toHaveLength(2)
  })

  it('disappears after the merge is aborted or concluded', () => {
    expect(layoutGraph(play([...conflicted, 'git merge --abort']).git).pending).toBeNull()
    const done = [...conflicted, 'echo bc > f', 'git add f', 'git commit -m merged']
    expect(layoutGraph(play(done).git).pending).toBeNull()
  })
})

describe('layoutGraph with remote-tracking branches', () => {
  const url = 'https://depo.komitaj/kifla/pekara.git'
  /** Player clone plus colleague commits fetched (or not) from the server. */
  function cloned(kolega: string[], player: string[] = []): RepoState {
    let me = addServerRepo(createRepo({ path: '/home/ti' }), url)
    let other = createRepo({ path: '/home/kolega' })
    for (const c of [`git clone ${url}`, 'touch a', 'git add a', 'git commit -m one', 'git push']) {
      ;({ me, other } = runAs(me, other, c))
    }
    me = run(me, `git clone ${url}`).state
    for (const c of kolega) ({ me, other } = runAs(me, other, c))
    for (const c of player) me = run(me, c).state
    return me
  }

  it('labels origin/main as a remote label next to main', () => {
    const layout = layoutGraph(cloned([]).git)
    expect(layout.labels.map((l) => [l.branch, l.remote, l.stack])).toEqual([
      ['main', false, 0],
      ['origin/main', true, 1],
    ])
  })

  it('draws fetched commits on the line of the branch they extend', () => {
    const repo = cloned(['touch b', 'git add b', 'git commit -m two', 'git push'], ['git fetch'])
    const layout = layoutGraph(repo.git)
    expect(layout.nodes.map((n) => [n.subject, n.lane, n.ghost])).toEqual([
      ['one', 0, false],
      ['two', 0, false],
    ])
  })

  it('gives a diverged origin/main its own line', () => {
    const repo = cloned(
      ['touch b', 'git add b', 'git commit -m theirs', 'git push'],
      ['touch c', 'git add c', 'git commit -m ours', 'git fetch'],
    )
    const lanes = Object.fromEntries(layoutGraph(repo.git).nodes.map((n) => [n.subject, n.lane]))
    expect(lanes.ours).toBe(0)
    expect(lanes.theirs).toBe(1)
  })
})
