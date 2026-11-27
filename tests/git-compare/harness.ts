// Real-git comparison harness: runs the same commands through the engine and the
// real git CLI (in a temp folder, isolated config, fixed identity and dates) and
// compares output, exit codes and repository state after every step.

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { expect } from 'vitest'
import { createRepo, parseCommand, run, type RepoState } from '../../src/engine'
import { formatTimezone } from '../../src/engine/objects'

const ENGINE_PATH = '/home/ti/pekara'

const GIT_CONFIG = `[init]
\tdefaultBranch = main
[user]
\tname = Ti
\temail = ti@example.com
[core]
\tautocrlf = false
\tfilemode = false
[log]
\tdecorate = short
`

interface Snapshot {
  head: string
  branches: Record<string, string>
  /** "path" for stage 0, "path:1".."path:3" for conflict stages. */
  index: Record<string, string>
  worktree: Record<string, string>
  origHead: string | null
  mergeHead: string | null
}

/** Normalize line endings and keep what a terminal shows after `\r` progress updates. */
function lines(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\n$/, '')
    .split('\n')
    .map((line) => line.slice(line.lastIndexOf('\r') + 1))
    .join('\n')
}

export class GitSandbox {
  readonly root: string
  readonly dir: string
  private readonly env: NodeJS.ProcessEnv

  constructor() {
    this.root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'komitaj-')))
    this.dir = path.join(this.root, 'pekara')
    fs.mkdirSync(this.dir)
    const configPath = path.join(this.root, 'gitconfig')
    fs.writeFileSync(configPath, GIT_CONFIG)
    const env: NodeJS.ProcessEnv = {}
    for (const [k, v] of Object.entries(process.env)) if (!k.startsWith('GIT_')) env[k] = v
    this.env = {
      ...env,
      GIT_CONFIG_NOSYSTEM: '1',
      GIT_CONFIG_GLOBAL: configPath,
      GIT_CEILING_DIRECTORIES: this.root,
      GIT_TERMINAL_PROMPT: '0',
      GIT_PAGER: 'cat',
      // Accept prepared messages (merge commits, reverts) as if saved in an editor.
      GIT_EDITOR: 'true',
      HOME: this.root,
      LANG: 'C',
      LC_ALL: 'C',
    }
  }

  git(args: string[], date?: string) {
    const env = date ? { ...this.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } : this.env
    const r = spawnSync('git', args, { cwd: this.dir, env, encoding: 'utf8' })
    return { stdout: this.normalize(r.stdout), stderr: this.normalize(r.stderr), status: r.status }
  }

  /** Replace the temp folder path with the engine's fake path. */
  private normalize(text: string): string {
    const forward = this.dir.replace(/\\/g, '/')
    return lines(text).split(forward).join(ENGINE_PATH).split(this.dir).join(ENGINE_PATH)
  }

  /** Make the folder's files exactly match the engine's working tree. */
  syncWorktree(worktree: Record<string, string>) {
    for (const name of fs.readdirSync(this.dir)) {
      if (name !== '.git' && !(name in worktree)) fs.rmSync(path.join(this.dir, name))
    }
    for (const [name, content] of Object.entries(worktree)) {
      const file = path.join(this.dir, name)
      if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== content) {
        fs.writeFileSync(file, content)
      }
    }
  }

  snapshot(): Snapshot | { worktree: Record<string, string> } {
    const worktree: Record<string, string> = {}
    for (const name of fs.readdirSync(this.dir)) {
      if (name !== '.git') worktree[name] = fs.readFileSync(path.join(this.dir, name), 'utf8')
    }
    if (!fs.existsSync(path.join(this.dir, '.git'))) return { worktree }

    const symbolic = this.git(['symbolic-ref', '-q', 'HEAD'])
    const head =
      symbolic.status === 0
        ? symbolic.stdout.replace('refs/heads/', 'branch:')
        : `detached:${this.git(['rev-parse', 'HEAD']).stdout}`
    const branches: Record<string, string> = {}
    const refs = this.git(['for-each-ref', '--format=%(refname:short) %(objectname)', 'refs/heads'])
    for (const line of refs.stdout.split('\n').filter(Boolean)) {
      const [name, hash] = line.split(' ')
      branches[name] = hash
    }
    const index: Record<string, string> = {}
    for (const line of this.git(['ls-files', '-s']).stdout.split('\n').filter(Boolean)) {
      const [meta, name] = line.split('\t')
      const [, hash, stage] = meta.split(' ')
      index[stage === '0' ? name : `${name}:${stage}`] = hash
    }
    const ref = (name: string) => {
      const r = this.git(['rev-parse', '-q', '--verify', name])
      return r.status === 0 ? r.stdout : null
    }
    return {
      head,
      branches,
      index,
      worktree,
      origHead: ref('ORIG_HEAD'),
      mergeHead: ref('MERGE_HEAD'),
    }
  }

  dispose() {
    fs.rmSync(this.root, { recursive: true, force: true })
  }
}

function engineSnapshot(state: RepoState): Snapshot | { worktree: Record<string, string> } {
  const worktree = { ...state.worktree }
  if (!state.git) return { worktree }
  const { head, branches, index, unmerged, origHead, merge } = state.git
  const stages: Record<string, string> = { ...index }
  for (const [path, entry] of Object.entries(unmerged)) {
    if (entry.base) stages[`${path}:1`] = entry.base
    if (entry.ours) stages[`${path}:2`] = entry.ours
    if (entry.theirs) stages[`${path}:3`] = entry.theirs
  }
  return {
    head: head.kind === 'branch' ? `branch:${head.name}` : `detached:${head.hash}`,
    branches: { ...branches },
    index: stages,
    worktree,
    origHead,
    mergeHead: merge?.head ?? null,
  }
}

/**
 * Run `commands` through both the engine and real git, asserting identical
 * stdout, stderr, exit code and state after every step.
 */
export function compareWithGit(commands: string[]): void {
  const sandbox = new GitSandbox()
  try {
    let state = createRepo({ path: ENGINE_PATH })
    for (const input of commands) {
      const parsed = parseCommand(input)
      if (!parsed.ok) throw new Error(`cannot parse: ${input}`)
      const date = `${state.clock} ${formatTimezone(state.identity.tzOffset)}`
      const result = run(state, input)
      state = result.state

      if (parsed.command.argv[0] === 'git') {
        const real = sandbox.git(parsed.command.argv.slice(1), date)
        const engine = {
          stdout: result.output
            .filter((o) => o.stream === 'stdout')
            .map((o) => o.text)
            .join('\n'),
          stderr: result.output
            .filter((o) => o.stream === 'stderr')
            .map((o) => o.text)
            .join('\n'),
          status: result.exitCode,
        }
        expect(engine, `output of: ${input}`).toEqual(real)
      } else {
        sandbox.syncWorktree(state.worktree)
      }
      expect(engineSnapshot(state), `state after: ${input}`).toEqual(sandbox.snapshot())
    }
  } finally {
    sandbox.dispose()
  }
}

export function gitAvailable(): boolean {
  return spawnSync('git', ['--version']).status === 0
}
