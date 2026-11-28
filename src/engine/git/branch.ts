import type { Ctx } from '../context'
import { compareNames, getCommit, shortHash, sortedNames } from '../objects'
import {
  detachedWhere,
  headCommit,
  isAncestor,
  isValidBranchName,
  remoteHeadTarget,
  remoteTrackingName,
  resolveRevision,
  upstreamRef,
} from '../repo'
import type { Hash } from '../types'
import { setUpstream, splitRemoteBranch, trackingSummary } from './tracking'

/**
 * Validate and create a branch. Returns the commit it points to, or null after
 * reporting an error. Shared by `branch`, `switch -c` and `checkout -b`.
 */
export function createBranch(ctx: Ctx, name: string, startPoint?: string): Hash | null {
  const repo = ctx.repo
  if (!isValidBranchName(name)) {
    ctx.fail(
      128,
      'branchInvalidName',
      [
        `fatal: '${name}' is not a valid branch name`,
        "hint: See 'git help check-ref-format'",
        'hint: Disable this message with "git config set advice.refSyntax false"',
      ],
      { branch: name },
    )
    return null
  }
  if (name in repo.branches) {
    ctx.fail(128, 'branchExists', [`fatal: a branch named '${name}' already exists`], {
      branch: name,
    })
    return null
  }
  const conflict = Object.keys(repo.branches).find(
    (b) => b.startsWith(`${name}/`) || name.startsWith(`${b}/`),
  )
  if (conflict) {
    const [existing, wanted] = [`refs/heads/${conflict}`, `refs/heads/${name}`]
    ctx.fail(
      128,
      'branchInvalidName',
      [`fatal: cannot lock ref '${wanted}': '${existing}' exists; cannot create '${wanted}'`],
      { branch: name },
    )
    return null
  }

  const start = startPoint ?? 'HEAD'
  const hash = resolveRevision(repo, start)
  if (!hash) {
    const shown = startPoint ?? (repo.head.kind === 'branch' ? repo.head.name : 'HEAD')
    ctx.fail(128, startPoint ? 'branchNotFound' : 'branchNoCommits', [
      `fatal: not a valid object name: '${shown}'`,
    ])
    return null
  }
  repo.branches[name] = hash
  // Like branch.autoSetupMerge=true: starting from a remote-tracking branch sets up tracking.
  const tracked =
    startPoint && !(startPoint in repo.branches)
      ? splitRemoteBranch(repo, remoteTrackingName(repo, startPoint) ?? '')
      : null
  if (tracked) setUpstream(ctx, name, tracked.remote, tracked.branch)
  ctx.emit({ type: 'branchCreated', name, hash })
  ctx.explain('branchCreated', { branch: name })
  return hash
}

function deleteBranches(ctx: Ctx, names: string[], force: boolean): void {
  const repo = ctx.repo
  if (names.length === 0) {
    ctx.fail(128, 'unsupported', ['fatal: branch name required'], { command: 'git branch -d' })
    return
  }
  for (const name of names) {
    const hash = repo.branches[name]
    if (hash === undefined) {
      ctx.fail(1, 'branchNotFound', [`error: branch '${name}' not found`], { branch: name })
      continue
    }
    if (repo.head.kind === 'branch' && repo.head.name === name) {
      ctx.fail(
        1,
        'branchDeleteCurrent',
        [`error: cannot delete branch '${name}' used by worktree at '${ctx.state.path}'`],
        { branch: name },
      )
      continue
    }
    // With an upstream, git checks against it instead of HEAD (and warns if they disagree).
    const head = headCommit(repo)
    const upstream = upstreamRef(repo, name)
    const upstreamTip = upstream ? repo.remoteBranches[upstream] : undefined
    const reference = upstreamTip ?? head
    const merged = reference !== null && isAncestor(repo, hash, reference)
    const mergedToHead = head !== null && isAncestor(repo, hash, head)
    if (!force && upstreamTip && merged !== mergedToHead) {
      ctx.err(
        merged
          ? `warning: deleting branch '${name}' that has been merged to`
          : `warning: not deleting branch '${name}' that is not yet merged to`,
        `         'refs/remotes/${upstream}', ${merged ? 'but not yet merged to HEAD' : 'even though it is merged to HEAD'}`,
      )
    }
    if (!force && !merged) {
      ctx.fail(
        1,
        'branchNotMerged',
        [
          `error: the branch '${name}' is not fully merged`,
          `hint: If you are sure you want to delete it, run 'git branch -D ${name}'`,
          'hint: Disable this message with "git config set advice.forceDeleteBranch false"',
        ],
        { branch: name },
      )
      continue
    }
    delete repo.branches[name]
    delete repo.upstreams[name]
    ctx.out(`Deleted branch ${name} (was ${shortHash(hash)}).`)
    ctx.emit({ type: 'branchDeleted', name, hash })
    if (ctx.exitCode === 0) ctx.explain('branchDeleted', { branch: name })
  }
}

interface Row {
  name: string
  current: boolean
  hash?: Hash
  /** Local branch name (for tracking info in `-v`). */
  local?: string
  /** Target of a symbolic ref such as origin/HEAD. */
  symref?: string
}

/** `git branch` listing: local branches, remote-tracking ones (`-r`) or both (`-a`). */
function listBranches(ctx: Ctx, which: 'local' | 'remote' | 'all', verbose: number): void {
  const repo = ctx.repo
  const rows: Row[] = []
  if (which !== 'remote') {
    if (repo.head.kind === 'detached') {
      rows.push({
        name: `(HEAD detached ${detachedWhere(repo)})`,
        current: true,
        hash: repo.head.hash,
      })
    }
    for (const name of sortedNames(Object.keys(repo.branches))) {
      const current = repo.head.kind === 'branch' && repo.head.name === name
      rows.push({ name, current, hash: repo.branches[name], local: name })
    }
  }
  if (which !== 'local') {
    const prefix = which === 'all' ? 'remotes/' : ''
    const remote: [string, Row][] = Object.entries(repo.remoteBranches).map(([name, hash]) => [
      name,
      { name: prefix + name, current: false, hash },
    ])
    for (const r of Object.keys(repo.remoteHeads)) {
      const target = remoteHeadTarget(repo, r)
      if (target)
        remote.push([`${r}/HEAD`, { name: `${prefix}${r}/HEAD`, current: false, symref: target }])
    }
    rows.push(...remote.sort(([a], [b]) => compareNames(a, b)).map(([, row]) => row))
  }
  const width = Math.max(0, ...rows.filter((r) => !r.symref).map((r) => r.name.length))
  ctx.out(
    ...rows.map((row) => {
      const mark = row.current ? '*' : ' '
      if (row.symref) return `  ${row.name} -> ${row.symref}`
      if (!verbose) return `${mark} ${row.name}`
      const subject = getCommit(repo, row.hash!).message.split('\n')[0]
      const tracking = row.local ? trackingSummary(repo, row.local, verbose > 1) : ''
      return `${mark} ${row.name.padEnd(width)} ${shortHash(row.hash!)} ${tracking}${subject}`
    }),
  )
}

function setUpstreamTo(ctx: Ctx, upstreamName: string, branch: string | undefined): void {
  const repo = ctx.repo
  const local = branch ?? (repo.head.kind === 'branch' ? repo.head.name : 'HEAD')
  if (!(local in repo.branches)) {
    ctx.fail(128, 'branchNotFound', [`fatal: branch '${local}' does not exist`], {
      branch: local,
    })
    return
  }
  const tracked = splitRemoteBranch(repo, remoteTrackingName(repo, upstreamName) ?? '')
  if (!tracked) {
    ctx.fail(
      128,
      'branchNotFound',
      [
        `fatal: the requested upstream branch '${upstreamName}' does not exist`,
        'hint:',
        'hint: If you are planning on basing your work on an upstream',
        'hint: branch that already exists at the remote, you may need to',
        'hint: run "git fetch" to retrieve it.',
        'hint:',
        'hint: If you are planning to push out a new local branch that',
        'hint: will track its remote counterpart, you may want to use',
        'hint: "git push -u" to set the upstream config as you push.',
        'hint: Disable this message with "git config set advice.setUpstreamFailure false"',
      ],
      { branch: upstreamName },
    )
    return
  }
  setUpstream(ctx, local, tracked.remote, tracked.branch)
  ctx.explain('trackingSetUp', { branch: local, upstream: `${tracked.remote}/${tracked.branch}` })
}

function unsetUpstream(ctx: Ctx, branch: string | undefined): void {
  const repo = ctx.repo
  const local = branch ?? (repo.head.kind === 'branch' ? repo.head.name : 'HEAD')
  if (!repo.upstreams[local]) {
    ctx.fail(128, 'upstreamUnset', [`fatal: branch '${local}' has no upstream information`], {
      branch: local,
    })
    return
  }
  delete repo.upstreams[local]
  ctx.explain('upstreamUnset', { branch: local })
}

export function gitBranch(ctx: Ctx, args: string[]): void {
  const repo = ctx.repo
  const upstreamAt = args.findIndex((a) => a === '-u' || a.startsWith('--set-upstream-to'))
  if (upstreamAt >= 0) {
    const arg = args[upstreamAt]
    const inline = arg.startsWith('--set-upstream-to=')
      ? arg.slice('--set-upstream-to='.length)
      : null
    const value = inline ?? args[upstreamAt + 1]
    if (!value) {
      const option = arg === '-u' ? "switch `u'" : "option `set-upstream-to'"
      ctx.fail(129, 'unsupported', [`error: ${option} requires a value`], {
        command: `git branch ${arg}`,
      })
      return
    }
    const rest = args.filter(
      (_, i) => i !== upstreamAt && (inline !== null || i !== upstreamAt + 1),
    )
    setUpstreamTo(ctx, value, rest[0])
    return
  }
  if (args[0] === '--unset-upstream') {
    unsetUpstream(ctx, args[1])
    return
  }

  const flags = args.filter((a) => a.startsWith('-'))
  const rest = args.filter((a) => !a.startsWith('-'))

  if (flags.includes('-d') || flags.includes('--delete') || flags.includes('-D')) {
    const force = flags.includes('-D') || flags.includes('--force') || flags.includes('-f')
    deleteBranches(ctx, rest, force)
    return
  }
  if (flags.includes('--show-current')) {
    if (repo.head.kind === 'branch') ctx.out(repo.head.name)
    return
  }
  let which: 'local' | 'remote' | 'all' = 'local'
  let verbose = 0
  for (const flag of flags) {
    if (flag === '-r' || flag === '--remotes') which = 'remote'
    else if (flag === '-a' || flag === '--all') which = 'all'
    else if (flag === '-v' || flag === '--verbose') verbose++
    else if (flag === '-vv') verbose += 2
    else {
      ctx.fail(129, 'unsupported', [`error: unknown option '${flag}'`], {
        command: `git branch ${flag}`,
      })
      return
    }
  }
  if (rest.length === 0 || flags.length) {
    listBranches(ctx, which, verbose)
    return
  }
  if (rest.length > 2) {
    ctx.fail(128, 'unsupported', ['fatal: too many arguments'], { command: 'git branch' })
    return
  }
  createBranch(ctx, rest[0], rest[1])
}
