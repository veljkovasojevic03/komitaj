// Entry point: one command string in, new state + output + events out.

import { Ctx } from './context'
import { gitAdd } from './git/add'
import { gitBranch } from './git/branch'
import { gitCommit } from './git/commit'
import { gitDiff } from './git/diff'
import { gitInit } from './git/init'
import { gitLog } from './git/log'
import { gitMerge } from './git/merge'
import { gitRebase } from './git/rebase'
import { gitReset } from './git/reset'
import { gitRevert } from './git/revert'
import { gitClone, gitConfig, gitFetch, gitPull, gitPush, gitRemote } from './git/remote'
import { gitRm } from './git/rm'
import { gitStatus } from './git/status'
import { gitCheckout, gitSwitch } from './git/switch'
import { parseCommand } from './parse'
import { isValidFileName, runShell, SHELL_COMMANDS } from './shell'
import type { CommandResult, Identity, RepoState, ServerRepo } from './types'

type GitCommand = (ctx: Ctx, args: string[]) => void

const GIT_COMMANDS: Record<string, GitCommand> = {
  init: gitInit,
  add: gitAdd,
  status: gitStatus,
  commit: gitCommit,
  log: gitLog,
  branch: gitBranch,
  switch: gitSwitch,
  checkout: gitCheckout,
  diff: gitDiff,
  merge: gitMerge,
  revert: gitRevert,
  reset: gitReset,
  rebase: gitRebase,
  rm: gitRm,
  clone: gitClone,
  remote: gitRemote,
  fetch: gitFetch,
  push: gitPush,
  pull: gitPull,
  config: gitConfig,
}

/** Commands that work outside a repository (they create one or check themselves). */
const WITHOUT_REPO = ['init', 'clone', 'config']

/** Git subcommands the engine simulates (for Tab completion). */
export const GIT_SUBCOMMANDS = Object.keys(GIT_COMMANDS)

/** Real git commands that Komitaj does not simulate (yet); used for suggestions too. */
const KNOWN_GIT_COMMANDS = [
  'restore',
  'mv',
  'stash',
  'cherry-pick',
  'tag',
  'show',
  'reflog',
  'blame',
  'bisect',
  'clean',
  'grep',
  'help',
  'version',
]

export interface RepoOptions {
  path?: string
  worktree?: Record<string, string>
  identity?: Identity
}

export const PLAYER: Identity = { name: 'Ti', email: 'ti@example.com', tzOffset: 60 }

export function createRepo(options: RepoOptions = {}): RepoState {
  return {
    path: options.path ?? '/home/ti/pekara',
    identity: { ...(options.identity ?? PLAYER) },
    clock: 1768467600, // 2026-01-15 10:00:00 +0100
    clockStep: 60,
    worktree: { ...options.worktree },
    git: null,
    server: {},
    config: {},
  }
}

/** Create an empty repository on the server, as if made on the hosting site. */
export function addServerRepo(
  state: RepoState,
  url: string,
  options: Pick<ServerRepo, 'writers' | 'requireReview'> & { head?: string } = {},
): RepoState {
  const next = structuredClone(state)
  const { head = 'main', ...rules } = options
  next.server[url] ??= { objects: {}, branches: {}, head, pulls: [], ...rules }
  return next
}

/**
 * Run `input` as someone else (a colleague with their own folder) who shares
 * the server and the clock with `me`. Returns both updated states.
 */
export function runAs(me: RepoState, other: RepoState, input: string) {
  const result = run({ ...other, server: me.server, clock: Math.max(me.clock, other.clock) }, input)
  const them = result.state
  return { me: { ...me, server: them.server, clock: them.clock }, other: them, result }
}

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return row[b.length]
}

/** Real shell commands a beginner may try; the game explains why they are not needed. */
const FOLDER_COMMANDS = ['cd', 'mkdir', 'rmdir', 'mv', 'cp']
const EDITOR_COMMANDS = ['vim', 'vi', 'nano', 'code', 'notepad', 'emacs']

function unknownCommand(ctx: Ctx, name: string): void {
  const lines = [`${name}: command not found`]
  if (FOLDER_COMMANDS.includes(name)) {
    ctx.fail(127, 'shellNoFolders', lines, { command: name })
    return
  }
  if (EDITOR_COMMANDS.includes(name)) {
    ctx.fail(127, 'shellNoEditor', lines, { command: name })
    return
  }
  const lower = name.toLowerCase()
  // Two swapped neighbours (`gti`) count as one typo.
  const swapped = (c: string) =>
    c.length === lower.length &&
    [...c].some((_, i) => i > 0 && c.slice(0, i - 1) + c[i] + c[i - 1] + c.slice(i + 1) === lower)
  const distance = (c: string) => (swapped(c) ? 1 : editDistance(lower, c))
  const suggestion = ['git', ...SHELL_COMMANDS]
    .filter((c) => distance(c) <= (c.length > 3 ? 2 : 1))
    .sort((x, y) => distance(x) - distance(y))[0]
  if (suggestion) ctx.fail(127, 'unknownCommandSuggest', lines, { command: name, suggestion })
  else ctx.fail(127, 'unknownCommand', lines, { command: name })
}

function runGit(ctx: Ctx, args: string[]): void {
  const [sub, ...rest] = args
  if (!sub) {
    ctx.fail(1, 'unsupported', [], { command: 'git' })
    return
  }
  const command = GIT_COMMANDS[sub]
  if (!command) {
    if (KNOWN_GIT_COMMANDS.includes(sub)) {
      ctx.fail(1, 'unsupported', [], { command: `git ${sub}` })
      return
    }
    const all = [...Object.keys(GIT_COMMANDS), ...KNOWN_GIT_COMMANDS]
    const best = all
      .filter((c) => editDistance(sub, c) <= 2)
      .sort((x, y) => editDistance(sub, x) - editDistance(sub, y))
    const lines = [`git: '${sub}' is not a git command. See 'git --help'.`]
    if (best.length) {
      const close = best.filter((c) => editDistance(sub, c) === editDistance(sub, best[0]))
      lines.push(
        '',
        close.length === 1 ? 'The most similar command is' : 'The most similar commands are',
        ...close.map((c) => `\t${c}`),
      )
    }
    if (best.length) ctx.fail(1, 'unknownGitCommand', lines, { command: sub, suggestion: best[0] })
    else ctx.fail(1, 'unknownGitCommandNoSuggest', lines, { command: sub })
    return
  }
  if (!WITHOUT_REPO.includes(sub) && !ctx.state.git) {
    ctx.fail(128, 'notARepo', [
      'fatal: not a git repository (or any of the parent directories): .git',
    ])
    return
  }
  command(ctx, rest)
}

/**
 * Save a file from the in-game editor. Not a command: it never counts as a move
 * and prints nothing, it only changes the working tree.
 */
export function writeFile(state: RepoState, path: string, content: string): CommandResult {
  const ctx = new Ctx(structuredClone(state))
  if (!isValidFileName(path)) {
    ctx.fail(1, 'shellInvalidName', [], { file: path })
  } else if (ctx.state.worktree[path] !== content) {
    ctx.state.worktree[path] = content
    ctx.emit({ type: 'worktreeChanged', paths: [path] })
  }
  return {
    state: ctx.state,
    output: ctx.output,
    events: ctx.events,
    exitCode: ctx.exitCode,
    isGit: false,
    explanation: ctx.explanation,
  }
}

export function run(state: RepoState, input: string): CommandResult {
  const ctx = new Ctx(structuredClone(state))
  const parsed = parseCommand(input.trim())
  let isGit = false

  if (!parsed.ok) {
    ctx.fail(2, 'parseError', [], { error: parsed.error, detail: parsed.detail ?? '' })
  } else if (parsed.command.argv.length > 0) {
    const { argv, redirect } = parsed.command
    if (argv[0] === 'git') {
      isGit = true
      if (redirect) ctx.fail(1, 'unsupported', [], { command: 'git >' })
      else runGit(ctx, argv.slice(1))
    } else if (!runShell(ctx, parsed.command)) {
      unknownCommand(ctx, argv[0])
    }
  }

  return {
    state: ctx.state,
    output: ctx.output,
    events: ctx.events,
    exitCode: ctx.exitCode,
    isGit,
    explanation: ctx.explanation,
  }
}
