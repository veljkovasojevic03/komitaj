import { describe, expect, it } from 'vitest'
import { depo, depoAs, forkUrl, pullCommits, pullStatus } from './depo'
import { addServerRepo, createRepo, run, runAs } from './run'
import type { RepoState } from './types'

const URL = 'https://depo.komitaj/kifla/pekara.git'
const KOLEGA = { name: 'Kolega', email: 'kolega@example.com', tzOffset: 60 }

/** The colleague publishes a site; the player clones it and pushes a branch. */
function world(options: Parameters<typeof addServerRepo>[2] = {}) {
  let me = addServerRepo(createRepo({ path: '/home/ti' }), URL, options)
  let kolega = createRepo({ path: '/home/kolega', identity: KOLEGA })
  const as = (commands: string[]) => {
    for (const c of commands) {
      const step = runAs(me, kolega, c)
      expect(step.result.exitCode, c).toBe(0)
      ;({ me, other: kolega } = step)
    }
  }
  const mine = (commands: string[]) => {
    for (const c of commands) {
      const result = run(me, c)
      expect(result.exitCode, c).toBe(0)
      me = result.state
    }
  }
  as([`git clone ${URL}`, 'echo "kifla 60" > cene.txt', 'git add .', 'git commit -m A', 'git push'])
  mine([
    `git clone ${URL}`,
    'git switch -c akcija',
    'echo "akcija" > akcija.txt',
    'git add .',
    'git commit -m Akcija',
    'git push -u origin akcija',
  ])
  return { me: () => me, kolega: () => kolega, as, mine, set: (s: RepoState) => (me = s) }
}

const open = { type: 'openPull', url: URL, head: 'akcija', base: 'main', title: 'Akcija' } as const

describe('pull requests', () => {
  it('opens, merges with a merge commit and lists the commits', () => {
    const w = world()
    const opened = depo(w.me(), open)
    expect(opened.ok).toBe(true)
    const pr = opened.state.server[URL].pulls![0]
    expect(pr).toMatchObject({ number: 1, author: 'ti', state: 'open', from: URL })
    expect(pullStatus(opened.state, URL, pr)).toBe('mergeable')
    expect(pullCommits(opened.state, URL, pr)).toEqual([w.me().git!.branches.akcija])

    const merged = depo(opened.state, { type: 'mergePull', url: URL, number: 1 })
    expect(merged.ok).toBe(true)
    const server = merged.state.server[URL]
    const commit = server.objects[server.branches.main]
    expect(commit.type === 'commit' && commit.parents).toEqual([
      w.me().git!.remoteBranches['origin/main'],
      w.me().git!.branches.akcija,
    ])
    expect(commit.type === 'commit' && commit.message).toBe(
      'Merge pull request #1 from kifla/akcija\n\nAkcija\n',
    )
    expect(server.pulls![0].state).toBe('merged')
    expect(merged.events.map((e) => e.type)).toEqual(['serverBranchMoved', 'pullChanged'])
    // The player's own state is untouched; a pull brings the merge commit.
    expect(opened.state.server[URL].branches.main).not.toBe(server.branches.main)
    const pulled = run({ ...merged.state }, 'git switch main')
    expect(run(pulled.state, 'git pull').exitCode).toBe(0)
  })

  it('refuses a second request for the same branch and one with nothing new', () => {
    const w = world()
    const opened = depo(w.me(), open)
    expect(depo(opened.state, open).error).toBe('alreadyOpen')
    expect(depo(w.me(), { ...open, head: 'main' }).error).toBe('nothingToCompare')
    expect(depo(w.me(), { ...open, head: 'nema' }).error).toBe('noBranch')
  })

  it('waits for an approval when the repository requires a review', () => {
    const w = world({ requireReview: true })
    let state = depo(w.me(), open).state
    const merge = { type: 'mergePull', url: URL, number: 1 } as const
    expect(depo(state, merge).error).toBe('needsReview')
    const changes = depoAs(state, w.kolega(), {
      type: 'review',
      url: URL,
      number: 1,
      verdict: 'changes',
      comment: 'x',
    })
    state = changes.me
    expect(pullStatus(state, URL, state.server[URL].pulls![0])).toBe('changesRequested')
    state = depoAs(state, changes.other, {
      type: 'review',
      url: URL,
      number: 1,
      verdict: 'approve',
      comment: 'y',
    }).me
    expect(pullStatus(state, URL, state.server[URL].pulls![0])).toBe('mergeable')
    expect(depo(state, merge).ok).toBe(true)
  })

  it('cannot merge a conflicting request until the branch is updated', () => {
    const w = world()
    w.as(['echo "akcija od kolege" > akcija.txt', 'git add .', 'git commit -m K', 'git push'])
    let state = depo(w.me(), open).state
    expect(pullStatus(state, URL, state.server[URL].pulls![0])).toBe('conflict')
    expect(depo(state, { type: 'mergePull', url: URL, number: 1 }).error).toBe('conflict')
    w.set(state)
    w.mine(['git fetch'])
    expect(run(w.me(), 'git merge origin/main').exitCode).toBe(1)
    w.set(run(w.me(), 'git merge origin/main').state)
    w.mine(['echo "akcija" > akcija.txt', 'git add .', 'git commit -m Spojeno', 'git push'])
    state = w.me()
    expect(pullStatus(state, URL, state.server[URL].pulls![0])).toBe('mergeable')
  })
})

describe('forks and write access', () => {
  it('denies a push to someone else, and a fork takes the branch', () => {
    const w = world()
    const own = addServerRepo(w.me(), 'https://depo.komitaj/kolega/recepti.git', {
      writers: ['kolega'],
    })
    let state = run(own, 'git remote add tudji https://depo.komitaj/kolega/recepti.git').state
    const push = run(state, 'git push tudji akcija')
    expect(push.exitCode).toBe(128)
    expect(push.output.map((l) => l.text)).toEqual([
      'remote: Permission to kolega/recepti.git denied to ti.',
      "fatal: unable to access 'https://depo.komitaj/kolega/recepti.git/': The requested URL returned error: 403",
    ])

    const upstream = 'https://depo.komitaj/kolega/recepti.git'
    const fork = depo(state, { type: 'fork', url: upstream })
    expect(fork.ok).toBe(true)
    expect(forkUrl(upstream, 'ti')).toBe('https://depo.komitaj/ti/recepti.git')
    state = run(fork.state, 'git remote add moj https://depo.komitaj/ti/recepti.git').state
    expect(run(state, 'git push moj akcija').exitCode).toBe(0)
    expect(depo(fork.state, { type: 'fork', url: upstream }).error).toBe('forkExists')
    expect(depo(state, { type: 'fork', url: forkUrl(upstream, 'ti') }).error).toBe('ownRepo')
  })
})
