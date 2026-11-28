// Real-git comparison harness: runs the same commands through the engine and the
// real git CLI (in a temp folder, isolated config, fixed identity and dates) and
// compares output, exit codes and repository state after every step.
//
// Scenario steps are commands, plus a few directives:
//   `@server kifla/pekara.git`  create an empty bare repository on the fake server
//   `@kolega <command>`         run a command as the colleague (own folder, same server)
//   `@cd /home/ti`              start an actor in another folder (before it has a repo)
// `https://depo.komitaj/` in commands is the server; both the engine and git get the
// same real folder path instead, so URLs inside merge messages (and hashes) match.

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { expect } from 'vitest'
import {
  addServerRepo,
  createRepo,
  parseCommand,
  run,
  type Identity,
  type RepoState,
} from '../../src/engine'
import { formatTimezone } from '../../src/engine/objects'

export const SERVER_URL = 'https://depo.komitaj/'

/**
 * Folder of the server's bare repositories. Its name has a ':' outside Windows so that git
 * reads its paths like an address, as it does with `C:/...` on Windows and with the real
 * `https://` one: a missing repository then fails the same way on every system ("does not
 * appear to be a git repository", not the local-path "repository '...' does not exist").
 */
const SERVER_DIR = process.platform === 'win32' ? 'srv' : 'srv:'

const ACTORS: Record<string, { path: string; identity?: Identity }> = {
  ti: { path: '/home/ti/pekara' },
  kolega: {
    path: '/home/kolega/pekara',
    identity: { name: 'Kolega', email: 'kolega@example.com', tzOffset: 60 },
  },
}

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
  remotes: Record<string, string>
  /** Remote-tracking refs; symbolic ones (origin/HEAD) as "-> origin/main". */
  remoteRefs: Record<string, string>
  upstreams: Record<string, string>
  config: Record<string, string>
}

type ServerSnapshot = Record<string, { head: string; branches: Record<string, string> }>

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
  /** `root` with forward slashes, as git prints it and as server URLs use it. */
  readonly rootUrl: string
  private readonly env: NodeJS.ProcessEnv

  constructor() {
    this.root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'komitaj-')))
    this.rootUrl = this.root.replace(/\\/g, '/')
    fs.mkdirSync(this.real(`/${SERVER_DIR}`))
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

  /** Real folder for an engine path such as /home/ti/pekara. */
  real(enginePath: string): string {
    return path.join(this.root, ...enginePath.split('/').filter(Boolean))
  }

  /** Engine and git both see the server as a real folder. */
  serverUrl(text: string): string {
    return text.split(SERVER_URL).join(`${this.rootUrl}/${SERVER_DIR}/`)
  }

  git(cwd: string, args: string[], opts: { date?: string; identity?: Identity } = {}) {
    const env = { ...this.env }
    if (opts.date) Object.assign(env, { GIT_AUTHOR_DATE: opts.date, GIT_COMMITTER_DATE: opts.date })
    if (opts.identity) {
      const { name, email } = opts.identity
      Object.assign(env, {
        GIT_AUTHOR_NAME: name,
        GIT_AUTHOR_EMAIL: email,
        GIT_COMMITTER_NAME: name,
        GIT_COMMITTER_EMAIL: email,
      })
    }
    const r = spawnSync('git', args, { cwd, env, encoding: 'utf8' })
    return {
      stdout: this.normalize(lines(r.stdout)),
      stderr: this.normalize(lines(r.stderr)),
      status: r.status,
    }
  }

  /** Drop the temp folder prefix, so `C:/.../home/ti/pekara` reads `/home/ti/pekara`. */
  normalize(text: string): string {
    return text.split(this.rootUrl).join('').split(this.root).join('')
  }

  /** Make the folder's files exactly match the engine's working tree. */
  syncWorktree(dir: string, worktree: Record<string, string>) {
    for (const name of fs.readdirSync(dir)) {
      const file = path.join(dir, name)
      if (name !== '.git' && !(name in worktree) && fs.statSync(file).isFile()) fs.rmSync(file)
    }
    for (const [name, content] of Object.entries(worktree)) {
      const file = path.join(dir, name)
      if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== content) {
        fs.writeFileSync(file, content)
      }
    }
  }

  snapshot(dir: string): Snapshot | { worktree: Record<string, string> } {
    const worktree: Record<string, string> = {}
    for (const name of fs.readdirSync(dir)) {
      const file = path.join(dir, name)
      if (name !== '.git' && fs.statSync(file).isFile())
        worktree[name] = fs.readFileSync(file, 'utf8')
    }
    if (!fs.existsSync(path.join(dir, '.git'))) return { worktree }
    const git = (...args: string[]) => this.git(dir, args)

    const symbolic = git('symbolic-ref', '-q', 'HEAD')
    const head =
      symbolic.status === 0
        ? symbolic.stdout.replace('refs/heads/', 'branch:')
        : `detached:${git('rev-parse', 'HEAD').stdout}`
    const branches: Record<string, string> = {}
    const refs = git('for-each-ref', '--format=%(refname:short) %(objectname)', 'refs/heads')
    for (const line of refs.stdout.split('\n').filter(Boolean)) {
      const [name, hash] = line.split(' ')
      branches[name] = hash
    }
    const index: Record<string, string> = {}
    for (const line of git('ls-files', '-s').stdout.split('\n').filter(Boolean)) {
      const [meta, name] = line.split('\t')
      const [, hash, stage] = meta.split(' ')
      index[stage === '0' ? name : `${name}:${stage}`] = hash
    }
    const ref = (name: string) => {
      const r = git('rev-parse', '-q', '--verify', name)
      return r.status === 0 ? r.stdout : null
    }
    const remoteRefs: Record<string, string> = {}
    const remoteFormat = '--format=%(refname) %(objectname) %(symref)'
    for (const line of git('for-each-ref', remoteFormat, 'refs/remotes').stdout.split('\n')) {
      if (!line) continue
      const [name, hash, symref] = line.split(' ')
      const short = (r: string) => r.replace('refs/remotes/', '')
      remoteRefs[short(name)] = symref ? `-> ${short(symref)}` : hash
    }
    // One config read for remotes, upstreams and pull settings.
    const all: Record<string, string> = {}
    const pattern = '^(remote|branch|pull)\\.'
    for (const line of git('config', '--local', '--get-regexp', pattern).stdout.split('\n')) {
      const at = line.indexOf(' ')
      if (at > 0) all[line.slice(0, at)] = line.slice(at + 1)
    }
    const remotes: Record<string, string> = {}
    const upstreams: Record<string, string> = {}
    const config: Record<string, string> = {}
    for (const [key, value] of Object.entries(all)) {
      const remote = /^remote\.(.+)\.url$/.exec(key)
      const branch = /^branch\.(.+)\.remote$/.exec(key)
      if (remote) remotes[remote[1]] = value
      else if (branch) {
        const merge = all[`branch.${branch[1]}.merge`] ?? ''
        upstreams[branch[1]] = `${value}/${merge.replace('refs/heads/', '')}`
      } else if (key.startsWith('pull.')) config[key] = value
    }
    return {
      head,
      branches,
      index,
      worktree,
      origHead: ref('ORIG_HEAD'),
      mergeHead: ref('MERGE_HEAD'),
      remotes,
      remoteRefs,
      upstreams,
      config,
    }
  }

  /** Every bare repository on the server: HEAD and branches. */
  servers(): ServerSnapshot {
    const out: ServerSnapshot = {}
    const walk = (dir: string) => {
      for (const name of fs.readdirSync(dir)) {
        const full = path.join(dir, name)
        if (!fs.statSync(full).isDirectory()) continue
        if (!name.endsWith('.git')) {
          walk(full)
          continue
        }
        const git = (...args: string[]) => this.git(full, args)
        const branches: Record<string, string> = {}
        const refs = git('for-each-ref', '--format=%(refname:short) %(objectname)', 'refs/heads')
        for (const line of refs.stdout.split('\n').filter(Boolean)) {
          const [branch, hash] = line.split(' ')
          branches[branch] = hash
        }
        const head = git('symbolic-ref', 'HEAD').stdout.replace('refs/heads/', '')
        out[this.normalize(full.replace(/\\/g, '/'))] = { head, branches }
      }
    }
    walk(this.real(`/${SERVER_DIR}`))
    return out
  }

  dispose() {
    fs.rmSync(this.root, { recursive: true, force: true })
  }
}

function engineSnapshot(
  state: RepoState,
  sandbox: GitSandbox,
): Snapshot | { worktree: Record<string, string> } {
  const worktree = { ...state.worktree }
  if (!state.git) return { worktree }
  const { head, branches, index, unmerged, origHead, merge } = state.git
  const stages: Record<string, string> = { ...index }
  for (const [path, entry] of Object.entries(unmerged)) {
    if (entry.base) stages[`${path}:1`] = entry.base
    if (entry.ours) stages[`${path}:2`] = entry.ours
    if (entry.theirs) stages[`${path}:3`] = entry.theirs
  }
  const remoteRefs: Record<string, string> = { ...state.git.remoteBranches }
  for (const [remote, branch] of Object.entries(state.git.remoteHeads)) {
    remoteRefs[`${remote}/HEAD`] = `-> ${remote}/${branch}`
  }
  return {
    head: head.kind === 'branch' ? `branch:${head.name}` : `detached:${head.hash}`,
    branches: { ...branches },
    index: stages,
    worktree,
    origHead,
    mergeHead: merge?.head ?? null,
    remotes: Object.fromEntries(
      Object.entries(state.git.remotes).map(([name, url]) => [name, sandbox.normalize(url)]),
    ),
    remoteRefs,
    upstreams: Object.fromEntries(
      Object.entries(state.git.upstreams).map(([b, u]) => [b, `${u.remote}/${u.branch}`]),
    ),
    config: { ...state.git.config },
  }
}

function engineServers(state: RepoState, sandbox: GitSandbox): ServerSnapshot {
  return Object.fromEntries(
    Object.entries(state.server).map(([url, repo]) => [
      sandbox.normalize(url),
      { head: repo.head, branches: { ...repo.branches } },
    ]),
  )
}

const text = (output: { stream: string; text: string }[], stream: string) =>
  output
    .filter((o) => o.stream === stream)
    .map((o) => o.text)
    .join('\n')

/**
 * Run `steps` through both the engine and real git, asserting identical
 * stdout, stderr, exit code and state after every step.
 */
export function compareWithGit(steps: string[]): void {
  const sandbox = new GitSandbox()
  try {
    const states: Record<string, RepoState> = {}
    for (const [name, actor] of Object.entries(ACTORS)) {
      states[name] = createRepo({ path: actor.path, identity: actor.identity })
    }
    // The server and the clock are shared: every actor works on the latest copy.
    let shared = { server: states.ti.server, clock: states.ti.clock }

    for (const step of steps) {
      let input = step
      let who = 'ti'
      const as = /^@(\w+) (.*)$/.exec(input)
      if (as && as[1] in ACTORS) {
        who = as[1]
        input = as[2]
      }
      if (input.startsWith('@server ')) {
        const url = sandbox.serverUrl(SERVER_URL + input.slice(8))
        const created = addServerRepo({ ...states.ti, ...shared }, url)
        shared = { server: created.server, clock: shared.clock }
        sandbox.git(sandbox.root, [
          'init',
          '-q',
          '--bare',
          sandbox.real(url.slice(sandbox.rootUrl.length)),
        ])
        continue
      }
      if (input.startsWith('@cd ')) {
        const target = input.slice(4)
        if (states[who].git) throw new Error(`@cd needs an actor without a repository: ${step}`)
        fs.mkdirSync(sandbox.real(target), { recursive: true })
        states[who] = { ...states[who], path: target }
        continue
      }

      const command = sandbox.serverUrl(input)
      const parsed = parseCommand(command)
      if (!parsed.ok) throw new Error(`cannot parse: ${step}`)
      const before = { ...states[who], ...shared }
      // Folders appear when first used, so a clone target is not there in advance.
      const cwd = sandbox.real(before.path)
      fs.mkdirSync(cwd, { recursive: true })
      const date = `${before.clock} ${formatTimezone(before.identity.tzOffset)}`
      const result = run(before, command)
      const state = result.state
      states[who] = state
      shared = { server: state.server, clock: state.clock }

      if (parsed.command.argv[0] === 'git') {
        const real = sandbox.git(cwd, parsed.command.argv.slice(1), {
          date,
          identity: ACTORS[who].identity,
        })
        const engine = {
          stdout: sandbox.normalize(text(result.output, 'stdout')),
          stderr: sandbox.normalize(text(result.output, 'stderr')),
          status: result.exitCode,
        }
        expect(engine, `output of: ${step}`).toEqual(real)
      } else {
        sandbox.syncWorktree(cwd, state.worktree)
      }
      const dir = sandbox.real(state.path)
      expect(engineSnapshot(state, sandbox), `state after: ${step}`).toEqual(sandbox.snapshot(dir))
      expect(engineServers(state, sandbox), `server after: ${step}`).toEqual(sandbox.servers())
    }
  } finally {
    sandbox.dispose()
  }
}

export function gitAvailable(): boolean {
  return spawnSync('git', ['--version']).status === 0
}
