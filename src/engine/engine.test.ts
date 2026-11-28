import { describe, expect, it } from 'vitest'
import { countChanges, unifiedHunks } from './diff'
import { cleanupMessage } from './git/commit'
import { createRepo, parseCommand, run, type CommandResult, type RepoState } from './index'
import { formatDate } from './git/log'
import { isValidBranchName, resolveRevision } from './repo'
import { sha1 } from './sha1'

/** Run commands in order; returns the final state and the last result. */
function play(commands: string[], start: RepoState = createRepo()) {
  let state = start
  let last: CommandResult | undefined
  for (const c of commands) {
    last = run(state, c)
    state = last.state
  }
  return { state, last: last! }
}

const stdout = (r: CommandResult) =>
  r.output.filter((o) => o.stream === 'stdout').map((o) => o.text)

describe('sha1', () => {
  it('matches known digests', () => {
    const enc = new TextEncoder()
    expect(sha1(enc.encode(''))).toBe('da39a3ee5e6b4b0d3255bfef95601890afd80709')
    expect(sha1(enc.encode('abc'))).toBe('a9993e364706816aba3e25717850c26c9cd0d89d')
    expect(sha1(enc.encode('a'.repeat(1000)))).toBe('291e9a6c66994949b57ba5e650361e98fc36b1ba')
  })
})

describe('hashes', () => {
  it('produce the same first commit id as real git', () => {
    const { state } = play([
      'git init',
      'echo hello > a.txt',
      'git add a.txt',
      'git commit -m First',
    ])
    expect(state.git!.branches.main).toBe('af2437abb8b15e06001f12f32306f6ef4ec84289')
  })

  it('are deterministic across runs', () => {
    const cmds = ['git init', 'touch a', 'git add .', 'git commit -m one', 'git commit -m two']
    expect(play(cmds).state.git!.branches).toEqual(play(cmds).state.git!.branches)
  })
})

describe('parseCommand', () => {
  it('handles quotes and escapes', () => {
    const r = parseCommand(`git commit -m "say \\"hi\\"" 'single  quoted' a\\ b`)
    expect(r).toEqual({
      ok: true,
      command: { argv: ['git', 'commit', '-m', 'say "hi"', 'single  quoted', 'a b'] },
    })
  })

  it('handles redirection with and without spaces', () => {
    expect(parseCommand('echo hi>>a.txt')).toEqual({
      ok: true,
      command: { argv: ['echo', 'hi'], redirect: { append: true, target: 'a.txt' } },
    })
    expect(parseCommand('echo "a > b" > f')).toEqual({
      ok: true,
      command: { argv: ['echo', 'a > b'], redirect: { append: false, target: 'f' } },
    })
  })

  it('reports errors', () => {
    expect(parseCommand('echo "open')).toMatchObject({ ok: false, error: 'unterminatedQuote' })
    expect(parseCommand('echo hi >')).toMatchObject({ ok: false, error: 'missingRedirectTarget' })
    expect(parseCommand('ls | cat')).toMatchObject({ ok: false, error: 'unsupportedOperator' })
  })
})

describe('diff', () => {
  it('counts changed lines', () => {
    expect(countChanges('a\nb\nc\n', 'a\nB\nc\nd\n')).toEqual({ insertions: 2, deletions: 1 })
    expect(countChanges('', '')).toEqual({ insertions: 0, deletions: 0 })
  })

  it('prints deletions before insertions in a hunk', () => {
    expect(unifiedHunks('a\nb\nc\n', 'a\nx\nc\n')).toEqual([
      '@@ -1,3 +1,3 @@',
      ' a',
      '-b',
      '+x',
      ' c',
    ])
  })

  it('marks a missing final newline', () => {
    expect(unifiedHunks('a\n', 'a')).toEqual([
      '@@ -1 +1 @@',
      '-a',
      '+a',
      '\\ No newline at end of file',
    ])
  })
})

describe('helpers', () => {
  it('cleans commit messages like git', () => {
    expect(cleanupMessage('\n\nTitle  \n\n\n\nBody\n\n')).toBe('Title\n\nBody\n')
    expect(cleanupMessage('   ')).toBe('')
  })

  it('formats dates like git', () => {
    expect(formatDate(1768467600, 60)).toBe('Thu Jan 15 10:00:00 2026 +0100')
    expect(formatDate(1767603600, 60)).toBe('Mon Jan 5 10:00:00 2026 +0100')
  })

  it('validates branch names', () => {
    for (const ok of ['main', 'feature/login', 'fix-123', 'v1.2']) {
      expect(isValidBranchName(ok)).toBe(true)
    }
    for (const bad of ['', 'a b', 'a..b', '-x', 'x.lock', 'x/', '.x', 'HEAD', 'a~1', 'a:b']) {
      expect(isValidBranchName(bad)).toBe(false)
    }
  })

  it('resolves revisions with ~ and ^', () => {
    const { state } = play([
      'git init',
      'touch a',
      'git add a',
      'git commit -m 1',
      'echo x > a',
      'git commit -am 2',
      'echo y > a',
      'git commit -am 3',
    ])
    const repo = state.git!
    const head = repo.branches.main
    const parent = repo.objects[head].type === 'commit' ? repo.objects[head].parents[0] : ''
    expect(resolveRevision(repo, 'HEAD')).toBe(head)
    expect(resolveRevision(repo, 'HEAD~1')).toBe(parent)
    expect(resolveRevision(repo, 'main^')).toBe(parent)
    expect(resolveRevision(repo, 'HEAD~5')).toBeNull()
    expect(resolveRevision(repo, head.slice(0, 7))).toBe(head)
  })
})

describe('run', () => {
  it('never mutates the input state', () => {
    const before = play(['git init', 'echo a > a.txt']).state
    const snapshot = structuredClone(before)
    run(before, 'git add .')
    run(before, 'rm a.txt')
    expect(before).toEqual(snapshot)
  })

  it('flags git commands as moves and shell commands as not', () => {
    const s = createRepo()
    expect(run(s, 'git init').isGit).toBe(true)
    expect(run(s, 'git nope').isGit).toBe(true)
    expect(run(s, 'touch a').isGit).toBe(false)
    expect(run(s, '').isGit).toBe(false)
  })

  it('emits semantic events', () => {
    expect(run(createRepo(), 'git init').events).toEqual([
      { type: 'repoInitialized', branch: 'main' },
    ])
    const { state } = play(['git init', 'touch a', 'git add a'])
    const commit = run(state, 'git commit -m first')
    const hash = commit.state.git!.branches.main
    expect(commit.events).toEqual([
      { type: 'headMoved', from: null, to: hash },
      { type: 'commitCreated', hash, parents: [], branch: 'main' },
    ])

    const created = run(commit.state, 'git switch -c feature')
    expect(created.events).toEqual([
      { type: 'branchCreated', name: 'feature', hash },
      { type: 'headAttached', branch: 'feature' },
    ])
  })

  it('does not create a branch when switch -c is refused', () => {
    const { state } = play([
      'git init',
      'echo a > a.txt',
      'git add a.txt',
      'git commit -m 1',
      'git branch old',
      'echo b > a.txt',
      'git commit -am 2',
      'echo local > a.txt',
    ])
    const r = run(state, 'git switch -c new old')
    expect(r.exitCode).toBe(1)
    expect(r.state.git!.branches).not.toHaveProperty('new')
    expect(r.events).toEqual([])
  })

  it('attaches explanation codes for the UI', () => {
    expect(run(createRepo(), 'git status').explanation).toEqual({ code: 'notARepo' })
    expect(run(createRepo(), 'git comit').explanation).toMatchObject({
      code: 'unknownGitCommand',
      params: { suggestion: 'commit' },
    })
    expect(run(createRepo(), 'git stash').explanation).toMatchObject({ code: 'unsupported' })
    expect(run(createRepo(), 'foo').explanation).toMatchObject({ code: 'unknownCommand' })
    const noMessage = play(['git init', 'touch a', 'git add a', 'git commit']).last
    expect(noMessage.explanation).toEqual({ code: 'commitNeedsMessage' })
  })
})

describe('shell helpers', () => {
  it('create, append, read, list and remove files', () => {
    const { state } = play(['touch b.txt', 'echo "one" > a.txt', 'echo two >> a.txt'])
    expect(state.worktree).toEqual({ 'a.txt': 'one\ntwo\n', 'b.txt': '' })
    expect(stdout(run(state, 'cat a.txt'))).toEqual(['one', 'two'])
    expect(stdout(run(state, 'ls'))).toEqual(['a.txt  b.txt'])
    expect(run(state, 'rm b.txt').state.worktree).toEqual({ 'a.txt': 'one\ntwo\n' })
  })

  it('reject folders and missing files', () => {
    expect(run(createRepo(), 'touch src/a.txt').explanation?.code).toBe('shellInvalidName')
    expect(run(createRepo(), 'cat nope').exitCode).toBe(1)
    expect(run(createRepo(), 'rm -f nope').exitCode).toBe(0)
  })

  it('clear emits an event', () => {
    expect(run(createRepo(), 'clear').events).toEqual([{ type: 'clearTerminal' }])
  })
})

describe('beginner mistakes', () => {
  const code = (input: string, start = play(['git init']).state) =>
    run(start, input).explanation?.code

  it('suggests close commands and explains missing folders and editors', () => {
    expect(run(createRepo(), 'gti status').explanation).toEqual({
      code: 'unknownCommandSuggest',
      params: { command: 'gti', suggestion: 'git' },
    })
    expect(run(createRepo(), 'Git status').explanation?.params?.suggestion).toBe('git')
    expect(code('cd pekara')).toBe('shellNoFolders')
    expect(code('nano a.txt')).toBe('shellNoEditor')
    expect(code('xyz')).toBe('unknownCommand')
    expect(code('git xyzzy')).toBe('unknownGitCommandNoSuggest')
  })

  it('explains an unquoted commit message and a bare merge', () => {
    const staged = play(['git init', 'echo a > a.txt', 'git add a.txt']).state
    const r = run(staged, 'git commit -m Prva verzija')
    expect(r.exitCode).toBe(1)
    expect(r.explanation).toMatchObject({
      code: 'commitUnquoted',
      params: { message: 'Prva verzija' },
    })
    expect(code('git commit -am Prva verzija', staged)).toBe('commitUnquoted')
    expect(code('git merge')).toBe('mergeNeedsBranch')
  })
})
