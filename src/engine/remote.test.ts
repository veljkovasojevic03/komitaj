import { describe, expect, it } from 'vitest'
import { addServerRepo, createRepo, run, runAs, type CommandResult, type RepoState } from './index'

const URL = 'https://depo.komitaj/kifla/pekara.git'
const KOLEGA = { name: 'Kolega', email: 'kolega@example.com', tzOffset: 60 }

/** Player in /home/ti and a colleague who has published one commit to the server. */
function world() {
  let me = addServerRepo(createRepo({ path: '/home/ti' }), URL)
  let kolega = createRepo({ path: '/home/kolega', identity: KOLEGA })
  for (const c of [
    `git clone ${URL}`,
    'echo "Pekara Kifla" > index.html',
    'git add .',
    'git commit -m "Prva verzija"',
    'git push',
  ]) {
    const step = runAs(me, kolega, c)
    expect(step.result.exitCode, c).toBe(0)
    me = step.me
    kolega = step.other
  }
  return { me, kolega }
}

function play(state: RepoState, commands: string[]) {
  let last: CommandResult | undefined
  for (const c of commands) {
    last = run(state, c)
    state = last.state
  }
  return { state, last: last! }
}

const out = (r: CommandResult) => r.output.map((o) => o.text)

describe('remotes', () => {
  it('shares the server and the clock with a colleague', () => {
    const { me, kolega } = world()
    expect(Object.keys(me.server[URL].branches)).toEqual(['main'])
    expect(me.clock).toBe(kolega.clock)
    expect(me.git).toBeNull()
    expect(kolega.path).toBe('/home/kolega/pekara')
  })

  it('clones into a new folder and keeps the colleague as author', () => {
    const { me } = world()
    const clone = run(me, `git clone ${URL}`)
    expect(clone.exitCode).toBe(0)
    expect(clone.state.path).toBe('/home/ti/pekara')
    expect(clone.state.worktree).toEqual({ 'index.html': 'Pekara Kifla\n' })
    expect(clone.events).toContainEqual({ type: 'cloned', url: URL, path: '/home/ti/pekara' })
    expect(clone.explanation?.code).toBe('cloneDone')
    const log = run(clone.state, 'git log')
    expect(out(log)).toContain('Author: Kolega <kolega@example.com>')
  })

  it('refuses to clone inside a repository', () => {
    const { state } = play(createRepo(), ['git init'])
    const result = run(addServerRepo(state, URL), `git clone ${URL}`)
    expect(result.exitCode).toBe(1)
    expect(result.output).toEqual([])
    expect(result.explanation?.code).toBe('cloneInsideRepo')
  })

  it('emits server and remote-tracking events on push', () => {
    const { me } = world()
    const { state, last } = play(me, [
      `git clone ${URL}`,
      'echo x > x.txt',
      'git add .',
      'git commit -m x',
      'git push',
    ])
    const tip = state.git!.branches.main
    expect(last.events).toContainEqual(
      expect.objectContaining({ type: 'serverBranchMoved', branch: 'main', to: tip }),
    )
    expect(last.events).toContainEqual(
      expect.objectContaining({ type: 'remoteBranchMoved', name: 'origin/main', to: tip }),
    )
    expect(state.server[URL].branches.main).toBe(tip)
    expect(last.explanation?.code).toBe('pushDone')
  })

  it('explains a rejected push and a divergent pull', () => {
    let { me, kolega } = world()
    me = play(me, [`git clone ${URL}`, 'echo t > t.txt', 'git add .', 'git commit -m t']).state
    for (const c of ['git pull', 'echo k >> index.html', 'git commit -am k', 'git push']) {
      ;({ me, other: kolega } = runAs(me, kolega, c))
    }
    const push = run(me, 'git push')
    expect(push.exitCode).toBe(1)
    expect(push.explanation?.code).toBe('pushRejectedFetchFirst')
    const pull = run(push.state, 'git pull')
    expect(pull.exitCode).toBe(128)
    expect(pull.explanation?.code).toBe('pullDivergent')
    const merged = run(pull.state, 'git pull --no-rebase')
    expect(merged.explanation?.code).toBe('pullMerged')
    expect(run(merged.state, 'git push').exitCode).toBe(0)
  })

  it('treats only the pull settings as known config keys', () => {
    const { state } = play(createRepo(), ['git init'])
    expect(run(state, 'git config user.name Ana').explanation?.code).toBe('configUnsupported')
    const set = run(state, 'git config --global pull.rebase true')
    expect(set.state.config).toEqual({ 'pull.rebase': 'true' })
    expect(out(run(set.state, 'git config pull.rebase'))).toEqual(['true'])
  })

  it('does not change the input state', () => {
    const { me } = world()
    const copy = structuredClone(me)
    run(me, `git clone ${URL}`)
    expect(me).toEqual(copy)
  })
})
