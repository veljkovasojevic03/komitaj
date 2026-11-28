// Remotes: clone, remote, fetch, push and pull against the fake server in
// `RepoState.server` (bare repositories by URL), plus the few config keys they read.

import type { Ctx } from '../context'
import { login, repoName } from '../depo'
import { copyObjects, getBlob, shortHash, sortedNames } from '../objects'
import {
  commitEntries,
  configValue,
  currentBranch,
  defaultRemote,
  headCommit,
  isAncestor,
} from '../repo'
import type { Hash, ServerRepo } from '../types'
import { emptyRepo } from './init'
import { DIVERGING_HINT, mergeMessage, mergeTarget, refuseDuringMerge } from './merge'
import { dirtyRebaseLines, rebaseOnto } from './rebase'
import { setUpstream } from './tracking'
import { moveHeadTo } from './switch'
import { setHead } from './shared'

/** URL as fetch prints it ("From ...") and merge messages quote it: without `.git`. */
export function displayUrl(url: string): string {
  return url.replace(/\/+$/, '').replace(/\.git$/, '')
}

function noRepository(ctx: Ctx, what: string): void {
  ctx.fail(
    128,
    'remoteNoRepo',
    [
      `fatal: '${what}' does not appear to be a git repository`,
      'fatal: Could not read from remote repository.',
      '',
      'Please make sure you have the correct access rights',
      'and the repository exists.',
    ],
    { remote: what },
  )
}

interface Remote {
  /** Configured remote name; null when a URL was given directly. */
  name: string | null
  url: string
  server: ServerRepo
}

/** Look up a remote name (or a URL on the server); reports git's error if there is none. */
function openRemote(ctx: Ctx, nameOrUrl: string): Remote | null {
  const configured = ctx.repo.remotes[nameOrUrl]
  const url = configured ?? nameOrUrl
  const server = ctx.state.server[url]
  if (!server) {
    noRepository(ctx, url)
    return null
  }
  return { name: configured === undefined ? null : nameOrUrl, url, server }
}

// --- fetch -------------------------------------------------------------------

interface RefLine {
  flag: string
  summary: string
  from: string
  to: string
  suffix?: string
}

const SUMMARY_WIDTH = 17

/** Fetch's ref table: the remote names column grows to fit (up to an 80-column line). */
function printFetchLines(ctx: Ctx, url: string, lines: RefLine[]): void {
  if (!lines.length) return
  let width = 10
  for (const line of lines) {
    const fits = 21 + line.from.length + 4 + line.to.length < 80
    if (line.flag !== '-' && fits) width = Math.max(width, line.from.length)
  }
  ctx.err(
    `From ${displayUrl(url)}`,
    ...lines.map(
      (l) =>
        ` ${l.flag} ${l.summary.padEnd(SUMMARY_WIDTH)} ${l.from.padEnd(width)} -> ${l.to}${l.suffix ?? ''}`,
    ),
  )
}

function updateLine(ctx: Ctx, from: string, to: string, old: Hash | undefined, tip: Hash): RefLine {
  if (old === undefined) return { flag: '*', summary: '[new branch]', from, to }
  if (isAncestor(ctx.repo, old, tip)) {
    return { flag: ' ', summary: `${shortHash(old)}..${shortHash(tip)}`, from, to }
  }
  return {
    flag: '+',
    summary: `${shortHash(old)}...${shortHash(tip)}`,
    from,
    to,
    suffix: '  (forced update)',
  }
}

function moveRemoteBranch(ctx: Ctx, name: string, to: Hash | null): void {
  const repo = ctx.repo
  const from = repo.remoteBranches[name] ?? null
  if (from === to) return
  if (to === null) delete repo.remoteBranches[name]
  else repo.remoteBranches[name] = to
  ctx.emit({ type: 'remoteBranchMoved', name, from, to })
}

interface FetchResult {
  /** Remote-tracking branches that changed. */
  updated: number
}

/**
 * Fetch from `remote` into refs/remotes/<name>/*. With `only`, fetch that one
 * branch for pull (FETCH_HEAD) and update its remote-tracking branch on the way.
 */
function fetchFrom(ctx: Ctx, remote: Remote, opts: { prune?: boolean; only?: string } = {}) {
  const repo = ctx.repo
  const { server, name } = remote
  const lines: RefLine[] = []
  const result: FetchResult = { updated: 0 }
  const wanted = opts.only === undefined ? sortedNames(Object.keys(server.branches)) : [opts.only]
  copyObjects(
    server.objects,
    repo.objects,
    wanted.filter((b) => b in server.branches).map((b) => server.branches[b]),
  )

  if (opts.prune && name) {
    for (const ref of sortedNames(Object.keys(repo.remoteBranches))) {
      if (!ref.startsWith(`${name}/`) || ref.slice(name.length + 1) in server.branches) continue
      lines.push({ flag: '-', summary: '[deleted]', from: '(none)', to: ref })
      moveRemoteBranch(ctx, ref, null)
      result.updated++
    }
  }
  for (const branch of wanted) {
    const tip = server.branches[branch]
    if (tip === undefined) continue
    if (opts.only !== undefined) {
      lines.push({ flag: '*', summary: 'branch', from: branch, to: 'FETCH_HEAD' })
    }
    if (!name) continue
    const ref = `${name}/${branch}`
    const old = repo.remoteBranches[ref]
    if (old === tip) continue
    lines.push(updateLine(ctx, branch, ref, old, tip))
    moveRemoteBranch(ctx, ref, tip)
    result.updated++
  }
  // Like remote.<name>.followRemoteHEAD=create (git 2.48+): a full fetch adds
  // refs/remotes/<name>/HEAD if it is missing.
  const full = opts.only === undefined
  if (full && name && !(name in repo.remoteHeads) && server.head in server.branches) {
    repo.remoteHeads[name] = server.head
  }
  printFetchLines(ctx, remote.url, lines)
  return result
}

export function gitFetch(ctx: Ctx, args: string[]): void {
  const prune = args.includes('--prune') || args.includes('-p')
  const rest = args.filter((a) => a !== '--prune' && a !== '-p')
  if (rest.some((a) => a.startsWith('-')) || rest.length > 1) {
    ctx.fail(1, 'unsupported', [], { command: `git fetch ${args.join(' ')}` })
    return
  }
  const target = rest[0] ?? defaultRemote(ctx.repo)
  if (!target) {
    // Without any remote, git fetch quietly does nothing.
    ctx.explain('noRemote')
    return
  }
  const remote = openRemote(ctx, target)
  if (!remote) return
  const { updated } = fetchFrom(ctx, remote, { prune })
  ctx.explain(updated ? 'fetchDone' : 'fetchUpToDate', {
    remote: remote.name ?? remote.url,
    count: updated,
  })
}

// --- clone -------------------------------------------------------------------

export function gitClone(ctx: Ctx, args: string[]): void {
  const [url, dirArg, ...extra] = args
  if (args.some((a) => a.startsWith('-')) || extra.length) {
    ctx.fail(1, 'unsupported', [], { command: `git clone ${args.join(' ')}` })
    return
  }
  if (!url) {
    ctx.fail(129, 'cloneNeedsUrl', ['fatal: You must specify a repository to clone.'])
    return
  }
  if (ctx.state.git) {
    // Real git would clone into a subfolder; Komitaj has one project folder at a time.
    ctx.fail(1, 'cloneInsideRepo', [], { url })
    return
  }
  const dir = dirArg ?? displayUrl(url).split('/').pop()!
  if (dir in ctx.state.worktree) {
    ctx.fail(
      128,
      'cloneDestExists',
      [`fatal: destination path '${dir}' already exists and is not an empty directory.`],
      { dir },
    )
    return
  }
  ctx.err(`Cloning into '${dir}'...`)
  const server = ctx.state.server[url]
  if (!server) {
    noRepository(ctx, url)
    ctx.explanation = { code: 'cloneNoRepo', params: { url } }
    return
  }

  const repo = emptyRepo(server.head)
  copyObjects(server.objects, repo.objects, Object.values(server.branches))
  repo.remotes.origin = url
  for (const [branch, hash] of Object.entries(server.branches)) {
    repo.remoteBranches[`origin/${branch}`] = hash
  }
  // The branch is tracked even when the server is still empty (push works without -u).
  repo.upstreams[server.head] = { remote: 'origin', branch: server.head }
  const tip = server.branches[server.head]
  const worktree: Record<string, string> = {}
  if (tip) {
    repo.remoteHeads.origin = server.head
    repo.branches[server.head] = tip
    repo.index = { ...commitEntries(repo, tip) }
    for (const [path, blob] of Object.entries(repo.index)) worktree[path] = getBlob(repo, blob)
  } else {
    ctx.err('warning: You appear to have cloned an empty repository.')
  }
  ctx.err('done.')

  ctx.state.path = `${ctx.state.path.replace(/\/$/, '')}/${dir}`
  ctx.state.worktree = worktree
  ctx.state.git = repo
  ctx.emit({ type: 'cloned', url, path: ctx.state.path })
  ctx.explain(tip ? 'cloneDone' : 'cloneEmpty', { url, dir, branch: server.head })
}

// --- remote ------------------------------------------------------------------

export function gitRemote(ctx: Ctx, args: string[]): void {
  const repo = ctx.repo
  const [sub, ...rest] = args
  if (sub === undefined || sub === '-v' || sub === '--verbose') {
    const names = sortedNames(Object.keys(repo.remotes))
    ctx.out(
      ...(sub
        ? names.flatMap((n) => [
            `${n}\t${repo.remotes[n]} (fetch)`,
            `${n}\t${repo.remotes[n]} (push)`,
          ])
        : names),
    )
    ctx.explain('remoteList', { count: names.length })
    return
  }
  if (sub === 'add' && rest.length === 2 && !rest.some((a) => a.startsWith('-'))) {
    const [name, url] = rest
    if (name in repo.remotes) {
      ctx.fail(3, 'remoteExists', [`error: remote ${name} already exists.`], { remote: name })
      return
    }
    repo.remotes[name] = url
    ctx.explain('remoteAdded', { remote: name, url })
    return
  }
  if ((sub === 'remove' || sub === 'rm') && rest.length === 1) {
    const [name] = rest
    if (!(name in repo.remotes)) {
      ctx.fail(2, 'remoteNotFound', [`error: No such remote: '${name}'`], { remote: name })
      return
    }
    delete repo.remotes[name]
    delete repo.remoteHeads[name]
    for (const ref of Object.keys(repo.remoteBranches)) {
      if (ref.startsWith(`${name}/`)) moveRemoteBranch(ctx, ref, null)
    }
    for (const [branch, up] of Object.entries(repo.upstreams)) {
      if (up.remote === name) delete repo.upstreams[branch]
    }
    ctx.explain('remoteRemoved', { remote: name })
    return
  }
  ctx.fail(1, 'unsupported', [], { command: `git remote ${args.join(' ')}` })
}

// --- push --------------------------------------------------------------------

type PushStatus =
  'new' | 'fastForward' | 'deleted' | 'upToDate' | 'fetchFirst' | 'nonFastForward' | 'missing'

interface PushRef {
  /** Local branch pushed (null for a deletion). */
  src: string | null
  dst: string
  status?: PushStatus
  old?: Hash
}

function noUpstreamLines(remote: string, branch: string): string[] {
  return [
    `fatal: The current branch ${branch} has no upstream branch.`,
    'To push the current branch and set the remote as upstream, use',
    '',
    `    git push --set-upstream ${remote} ${branch}`,
    '',
    'To have this happen automatically for branches without a tracking',
    "upstream, see 'push.autoSetupRemote' in 'git help config'.",
    '',
  ]
}

const REJECT_HINTS: Record<'head' | 'other' | 'fetchFirst', string[]> = {
  head: [
    'hint: Updates were rejected because the tip of your current branch is behind',
    'hint: its remote counterpart. If you want to integrate the remote changes,',
    "hint: use 'git pull' before pushing again.",
    "hint: See the 'Note about fast-forwards' in 'git push --help' for details.",
  ],
  other: [
    'hint: Updates were rejected because a pushed branch tip is behind its remote',
    "hint: counterpart. If you want to integrate the remote changes, use 'git pull'",
    'hint: before pushing again.',
    "hint: See the 'Note about fast-forwards' in 'git push --help' for details.",
  ],
  fetchFirst: [
    'hint: Updates were rejected because the remote contains work that you do not',
    'hint: have locally. This is usually caused by another repository pushing to',
    'hint: the same ref. If you want to integrate the remote changes, use',
    "hint: 'git pull' before pushing again.",
    "hint: See the 'Note about fast-forwards' in 'git push --help' for details.",
  ],
}

/** Which refs `git push [<remote>]` without refspecs sends (push.default=simple). */
function defaultPushRefs(ctx: Ctx, remote: string, explicitRemote: boolean): PushRef[] | null {
  const repo = ctx.repo
  const branch = currentBranch(repo)
  if (!branch) {
    ctx.fail(128, 'pushDetached', [
      'fatal: You are not currently on a branch.',
      'To push the history leading to the current (detached HEAD)',
      'state now, use',
      '',
      `    git push ${remote} HEAD:<name-of-remote-branch>`,
      '',
    ])
    return null
  }
  const upstream = repo.upstreams[branch]
  if (!upstream) {
    ctx.fail(128, 'pushNoUpstream', noUpstreamLines(remote, branch), { branch, remote })
    return null
  }
  // Pushing to a different remote than the upstream's acts like push.default=current.
  if (explicitRemote && upstream.remote !== remote) return [{ src: branch, dst: branch }]
  if (upstream.branch !== branch) {
    ctx.fail(
      128,
      'pushUpstreamMismatch',
      [
        'fatal: The upstream branch of your current branch does not match',
        'the name of your current branch.  To push to the upstream branch',
        'on the remote, use',
        '',
        `    git push ${remote} HEAD:${upstream.branch}`,
        '',
        'To push to the branch of the same name on the remote, use',
        '',
        `    git push ${remote} HEAD`,
        '',
        "To choose either option permanently, see push.default in 'git help config'.",
        '',
        'To avoid automatically configuring an upstream branch when its name',
        "won't match the local branch, see option 'simple' of branch.autoSetupMerge",
        "in 'git help config'.",
        '',
      ],
      { branch, upstream: `${upstream.remote}/${upstream.branch}` },
    )
    return null
  }
  return [{ src: branch, dst: upstream.branch }]
}

/** Parse `main`, `main:other`, `HEAD`, `:gone`; null after reporting an error. */
function parseRefspecs(
  ctx: Ctx,
  specs: string[],
  remoteUrl: string,
  del: boolean,
): PushRef[] | null {
  const repo = ctx.repo
  const refs: PushRef[] = []
  const unmatched: string[] = []
  for (const spec of specs) {
    if (del) {
      refs.push({ src: null, dst: spec.replace(/^refs\/heads\//, '') })
      continue
    }
    const colon = spec.indexOf(':')
    const src = colon >= 0 ? spec.slice(0, colon) : spec
    const dst = colon >= 0 ? spec.slice(colon + 1) : null
    if (src === '' && dst) {
      refs.push({ src: null, dst })
      continue
    }
    const local = src === 'HEAD' ? currentBranch(repo) : src.replace(/^refs\/heads\//, '')
    if (local === null || !(local in repo.branches)) {
      unmatched.push(src)
      continue
    }
    refs.push({ src: local, dst: (dst ?? local).replace(/^refs\/heads\//, '') })
  }
  if (unmatched.length) {
    ctx.fail(
      1,
      'pushNoSuchRef',
      [
        ...unmatched.map((s) => `error: src refspec ${s} does not match any`),
        `error: failed to push some refs to '${remoteUrl}'`,
      ],
      { ref: unmatched[0] },
    )
    return null
  }
  return refs
}

export function gitPush(ctx: Ctx, args: string[]): void {
  const repo = ctx.repo
  let setUpstreamFlag = false
  let del = false
  const positional: string[] = []
  for (const arg of args) {
    if (arg === '-u' || arg === '--set-upstream') setUpstreamFlag = true
    else if (arg === '-d' || arg === '--delete') del = true
    else if (arg.startsWith('-')) {
      ctx.fail(1, 'unsupported', [], { command: `git push ${arg}` })
      return
    } else positional.push(arg)
  }

  const remoteArg = positional[0] ?? defaultRemote(repo)
  if (!remoteArg) {
    ctx.fail(128, 'noRemote', [
      'fatal: No configured push destination.',
      'Either specify the URL from the command-line or configure a remote repository using',
      '',
      '    git remote add <name> <url>',
      '',
      'and then push using the remote name',
      '',
      '    git push <name>',
      '',
    ])
    return
  }
  const specs = positional.slice(1)
  if (del && specs.length === 0) {
    ctx.fail(128, 'unsupported', ["fatal: --delete doesn't make sense without any refs"], {
      command: 'git push --delete',
    })
    return
  }
  // Refs are checked before the server is contacted.
  const configuredUrl = repo.remotes[remoteArg] ?? remoteArg
  const refs = specs.length
    ? parseRefspecs(ctx, specs, configuredUrl, del)
    : defaultPushRefs(ctx, remoteArg, positional.length > 0)
  if (!refs) return
  const remote = openRemote(ctx, remoteArg)
  if (!remote) return
  const { server, url } = remote

  // Like GitHub, the Depo lets only its writers push; anyone may clone and fetch.
  const who = login(ctx.state.identity)
  if (server.writers && !server.writers.includes(who)) {
    const { owner, name } = repoName(url)
    ctx.fail(
      128,
      'pushDenied',
      [
        `remote: Permission to ${owner}/${name}.git denied to ${who}.`,
        `fatal: unable to access '${url}/': The requested URL returned error: 403`,
      ],
      { owner },
    )
    return
  }

  for (const ref of refs) {
    const old = server.branches[ref.dst]
    ref.old = old
    if (ref.src === null) {
      ref.status = old === undefined ? 'missing' : 'deleted'
      continue
    }
    const tip = repo.branches[ref.src]
    if (old === tip) ref.status = 'upToDate'
    else if (old === undefined) ref.status = 'new'
    else if (!(old in repo.objects)) ref.status = 'fetchFirst'
    else ref.status = isAncestor(repo, old, tip) ? 'fastForward' : 'nonFastForward'
  }

  // Deleting a branch the server does not have fails before anything is sent.
  const missing = refs.filter((r) => r.status === 'missing')
  if (missing.length) {
    ctx.fail(
      1,
      'pushDeleteMissing',
      [
        ...missing.map((r) => `error: unable to delete '${r.dst}': remote ref does not exist`),
        `error: failed to push some refs to '${url}'`,
      ],
      { branch: missing[0].dst },
    )
    return
  }

  const accepted = refs.filter(
    (r) => r.status === 'new' || r.status === 'fastForward' || r.status === 'deleted',
  )
  const rejected = refs.filter((r) => r.status === 'fetchFirst' || r.status === 'nonFastForward')
  for (const ref of accepted) {
    const to = ref.src === null ? null : repo.branches[ref.src]
    if (to === null) delete server.branches[ref.dst]
    else {
      copyObjects(repo.objects, server.objects, [to])
      server.branches[ref.dst] = to
    }
    ctx.emit({ type: 'serverBranchMoved', url, branch: ref.dst, from: ref.old ?? null, to })
  }
  // Remote-tracking branches follow what the server now has (also for refs already up to date).
  if (remote.name) {
    for (const ref of [...accepted, ...refs.filter((r) => r.status === 'upToDate')]) {
      moveRemoteBranch(ctx, `${remote.name}/${ref.dst}`, server.branches[ref.dst] ?? null)
    }
  }

  if (accepted.length || rejected.length) {
    const line = (flag: string, summary: string, text: string) =>
      ` ${flag} ${summary.padEnd(SUMMARY_WIDTH)} ${text}`
    ctx.err(`To ${url}`)
    for (const ref of accepted) {
      const arrow = `${ref.src} -> ${ref.dst}`
      if (ref.status === 'new') ctx.err(line('*', '[new branch]', arrow))
      else if (ref.status === 'deleted') ctx.err(line('-', '[deleted]', ref.dst))
      else
        ctx.err(line(' ', `${shortHash(ref.old!)}..${shortHash(repo.branches[ref.src!])}`, arrow))
    }
    for (const ref of rejected) {
      const why = ref.status === 'fetchFirst' ? 'fetch first' : 'non-fast-forward'
      ctx.err(line('!', '[rejected]', `${ref.src} -> ${ref.dst} (${why})`))
    }
  } else {
    ctx.err('Everything up-to-date')
  }

  if (setUpstreamFlag && remote.name) {
    for (const ref of refs) {
      if (ref.src !== null && !rejected.includes(ref))
        setUpstream(ctx, ref.src, remote.name, ref.dst)
    }
  }

  if (rejected.length) {
    const current = currentBranch(repo)
    const nonFF = rejected.filter((r) => r.status === 'nonFastForward')
    const hint = nonFF.some((r) => r.src === current)
      ? 'head'
      : nonFF.length
        ? 'other'
        : 'fetchFirst'
    ctx.err(`error: failed to push some refs to '${url}'`, ...REJECT_HINTS[hint])
    ctx.exitCode = 1
    ctx.explain(hint === 'fetchFirst' ? 'pushRejectedFetchFirst' : 'pushRejectedNonFastForward', {
      branch: rejected[0].dst,
      remote: remote.name ?? url,
    })
    return
  }
  const first = accepted[0] ?? refs[0]
  const params = { branch: first.dst, remote: remote.name ?? url, count: accepted.length }
  if (accepted.length === 0) ctx.explain('pushUpToDate', params)
  else ctx.explain(first.status === 'deleted' ? 'pushDeleted' : 'pushDone', params)
}

// --- pull --------------------------------------------------------------------

type PullMode = 'merge' | 'rebase' | 'ffOnly' | null

const TRUE = ['true', 'yes', 'on', '1']
const FALSE = ['false', 'no', 'off', '0']

function pullMode(ctx: Ctx, flag: PullMode): PullMode {
  if (flag) return flag
  const rebase = configValue(ctx.state, 'pull.rebase')?.toLowerCase()
  if (rebase && TRUE.includes(rebase)) return 'rebase'
  if (rebase && FALSE.includes(rebase)) return 'merge'
  const ff = configValue(ctx.state, 'pull.ff')?.toLowerCase()
  if (ff === 'only') return 'ffOnly'
  return null
}

const DIVERGENT_HINT = [
  'hint: You have divergent branches and need to specify how to reconcile them.',
  'hint: You can do so by running one of the following commands sometime before',
  'hint: your next pull:',
  'hint:',
  'hint:   git config pull.rebase false  # merge',
  'hint:   git config pull.rebase true   # rebase',
  'hint:   git config pull.ff only       # fast-forward only',
  'hint:',
  'hint: You can replace "git config" with "git config --global" to set a default',
  'hint: preference for all repositories. You can also pass --rebase, --no-rebase,',
  'hint: or --ff-only on the command line to override the configured default per',
  'hint: invocation.',
  'fatal: Need to specify how to reconcile divergent branches.',
]

export function gitPull(ctx: Ctx, args: string[]): void {
  const repo = ctx.repo
  let flag: PullMode = null
  const positional: string[] = []
  for (const arg of args) {
    if (arg === '--rebase' || arg === '-r') flag = 'rebase'
    else if (arg === '--no-rebase') flag = 'merge'
    else if (arg === '--ff-only') flag = 'ffOnly'
    else if (arg === '--no-edit') continue
    else if (arg.startsWith('-') || positional.length === 2) {
      ctx.fail(1, 'unsupported', [], { command: `git pull ${args.join(' ')}` })
      return
    } else positional.push(arg)
  }
  const mode = pullMode(ctx, flag)
  const verb = mode === 'rebase' ? 'rebase against' : 'merge with'

  if (refuseDuringMerge(ctx, 'Pulling')) return
  if (mode === 'rebase') {
    const dirty = dirtyRebaseLines(ctx, 'pull with rebase')
    if (dirty) {
      ctx.fail(128, 'pullRebaseDirty', dirty)
      return
    }
  }

  const branch = currentBranch(repo)
  const upstream = branch ? repo.upstreams[branch] : undefined
  const remoteArg = positional[0] ?? upstream?.remote ?? defaultRemote(repo)
  if (!remoteArg) {
    ctx.fail(1, 'pullNoUpstream', noTrackingLines(ctx, branch, verb), { branch: branch ?? 'HEAD' })
    return
  }
  const remote = openRemote(ctx, remoteArg)
  if (!remote) return

  // Which remote branch to integrate: the named one, else the upstream.
  let source = positional[1]
  if (source === undefined) {
    fetchFrom(ctx, remote)
    if (!upstream || (positional[0] !== undefined && upstream.remote !== positional[0])) {
      if (positional[0] !== undefined && upstream) {
        ctx.fail(1, 'pullNoUpstream', [
          `You asked to pull from the remote '${positional[0]}', but did not specify`,
          'a branch. Because this is not the default configured remote',
          'for your current branch, you must specify a branch on the command line.',
        ])
      } else {
        ctx.fail(1, 'pullNoUpstream', noTrackingLines(ctx, branch, verb), {
          branch: branch ?? 'HEAD',
        })
      }
      return
    }
    source = upstream.branch
    if (!(source in remote.server.branches)) {
      ctx.fail(
        1,
        'pullNoRemoteRef',
        [
          `Your configuration specifies to ${verb === 'merge with' ? 'merge with' : 'rebase against'} the ref 'refs/heads/${source}'`,
          'from the remote, but no such ref was fetched.',
        ],
        { branch: source },
      )
      return
    }
  } else {
    if (!(source in remote.server.branches)) {
      ctx.fail(1, 'pullNoRemoteRef', [`fatal: couldn't find remote ref ${source}`], {
        branch: source,
      })
      return
    }
    fetchFrom(ctx, remote, { only: source })
  }

  const target = remote.server.branches[source]
  const head = headCommit(repo)
  const params = { branch: source, remote: remote.name ?? remote.url }
  if (head === null) {
    // Pulling into a branch without commits just checks the fetched commit out.
    if (!moveHeadTo(ctx, target, 'merge')) return
    setHead(ctx, target)
    ctx.explain('pullFastForward', params)
    return
  }
  if (isAncestor(repo, target, head)) {
    if (mode === 'rebase') rebaseOnto(ctx, head, target, `${remote.name ?? remote.url}/${source}`)
    else {
      // git merge records ORIG_HEAD even when there is nothing to merge.
      repo.origHead = head
      ctx.out('Already up to date.')
    }
    ctx.explain('pullUpToDate', params)
    return
  }
  const label = target
  const message = mergeMessage(ctx, `branch '${source}' of ${displayUrl(remote.url)}`)
  if (isAncestor(repo, head, target)) {
    if (mergeTarget(ctx, head, target, { label, message }) === 'fastForward') {
      ctx.explain('pullFastForward', params)
    }
    return
  }
  if (mode === 'ffOnly') {
    ctx.fail(128, 'pullNotFastForward', DIVERGING_HINT, params)
    return
  }
  if (mode === null) {
    ctx.fail(128, 'pullDivergent', DIVERGENT_HINT, params)
    return
  }
  if (mode === 'rebase') {
    rebaseOnto(ctx, head, target, `${remote.name ?? remote.url}/${source}`)
    if (ctx.exitCode === 0) ctx.explain('pullRebased', params)
    return
  }
  const outcome = mergeTarget(ctx, head, target, { label, message })
  if (outcome === 'merged') ctx.explain('pullMerged', params)
  else if (outcome === 'conflict') {
    ctx.explain('pullConflict', { ...params, files: Object.keys(repo.unmerged).join(', ') })
  }
}

function noTrackingLines(ctx: Ctx, branch: string | null, verb: string): string[] {
  if (!branch) {
    return [
      'You are not currently on a branch.',
      `Please specify which branch you want to ${verb}.`,
      'See git-pull(1) for details.',
      '',
      '    git pull <remote> <branch>',
      '',
    ]
  }
  return [
    'There is no tracking information for the current branch.',
    `Please specify which branch you want to ${verb}.`,
    'See git-pull(1) for details.',
    '',
    '    git pull <remote> <branch>',
    '',
    'If you wish to set tracking information for this branch you can do so with:',
    '',
    `    git branch --set-upstream-to=${defaultRemote(ctx.repo) ?? '<remote>'}/<branch> ${branch}`,
    '',
  ]
}

// --- config ------------------------------------------------------------------

/** Config keys Komitaj understands (git accepts any key). */
const CONFIG_KEYS = ['pull.rebase', 'pull.ff']

export function gitConfig(ctx: Ctx, args: string[]): void {
  const global = args.includes('--global')
  const unset = args.includes('--unset')
  const rest = args.filter((a) => a !== '--global' && a !== '--unset' && a !== '--local')
  if (rest.some((a) => a.startsWith('-')) || rest.length === 0 || rest.length > 2) {
    ctx.fail(1, 'unsupported', [], { command: `git config ${args.join(' ')}` })
    return
  }
  const key = rest[0].toLowerCase()
  if (!CONFIG_KEYS.includes(key)) {
    ctx.fail(1, 'configUnsupported', [], { key: rest[0] })
    return
  }
  if (!global && !ctx.state.git) {
    ctx.fail(128, 'notARepo', ['fatal: not in a git directory'])
    return
  }
  const store = global ? ctx.state.config : ctx.repo.config
  if (unset) {
    if (!(key in store)) {
      ctx.exitCode = 5
      return
    }
    delete store[key]
    ctx.explain('configUnset', { key })
    return
  }
  if (rest.length === 1) {
    const value = global ? store[key] : configValue(ctx.state, key)
    if (value === undefined) {
      ctx.exitCode = 1
      return
    }
    ctx.out(value)
    ctx.explain('configValue', { key, value })
    return
  }
  store[key] = rest[1]
  ctx.explain('configSet', { key, value: rest[1], global: global ? 1 : 0 })
}
