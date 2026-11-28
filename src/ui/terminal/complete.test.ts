import { describe, expect, it } from 'vitest'
import { createRepo, run, type RepoState } from '../../engine'
import { complete } from './complete'

function play(commands: string[]): RepoState {
  let state = createRepo({ worktree: { 'index.html': '', 'cene.txt': '' } })
  for (const c of commands) state = run(state, c).state
  return state
}

const repo = play([
  'git init',
  'git add .',
  'git commit -m A',
  'git branch jelovnik',
  'git branch jaja',
])

describe('complete', () => {
  it('completes commands and git subcommands', () => {
    expect(complete('gi', repo)).toEqual({ value: 'git ', options: [] })
    expect(complete('git sw', repo)).toEqual({ value: 'git switch ', options: [] })
    expect(complete('git re', repo).options).toEqual(['revert', 'reset', 'rebase', 'remote'])
    expect(complete('git re', repo).value).toBe('git re')
    expect(complete('c', repo).options).toEqual(['cat', 'clear'])
  })

  it('completes branches, files and flags by command', () => {
    expect(complete('git switch jel', repo).value).toBe('git switch jelovnik ')
    expect(complete('git merge j', repo)).toEqual({
      value: 'git merge j',
      options: ['jaja', 'jelovnik'],
    })
    expect(complete('git add in', repo).value).toBe('git add index.html ')
    expect(complete('cat ce', repo).value).toBe('cat cene.txt ')
    expect(complete('git reset --h', repo).value).toBe('git reset --hard ')
    expect(complete('git switch ', repo).options).toEqual(['jaja', 'jelovnik', 'main'])
  })

  it('leaves the input alone when nothing fits', () => {
    expect(complete('git commit -m "Pr', repo)).toEqual({ value: 'git commit -m "Pr', options: [] })
    expect(complete('git add zzz', repo)).toEqual({ value: 'git add zzz', options: [] })
    expect(complete('echo ', repo).options).toEqual([])
  })
})
