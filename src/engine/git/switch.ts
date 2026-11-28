import type { Ctx } from '../context'
import { blobHash, getBlob, shortHash, sortedNames } from '../objects'
import { commitEntries, headCommit, isAncestor, remoteTrackingName, resolveRevision } from '../repo'
import type { Hash } from '../types'
import { createBranch } from './branch'
import { walkCommits } from './log'
import { oneLine } from './shared'
import { trackingLines } from './tracking'

/**
 * Move HEAD to `target` and update index + worktree like git's two-way merge:
 * paths that differ between the old and new commit are replaced, local changes
 * to other paths are carried over, and conflicting local changes abort.
 * Returns false (after printing git's error) when the switch is refused.
 */
export function moveHeadTo(
  ctx: Ctx,
  target: Hash | null,
  verb: 'checkout' | 'merge' = 'checkout',
): boolean {
  const repo = ctx.repo
  const worktree = ctx.state.worktree
  const conflicted = sortedNames(Object.keys(repo.unmerged))
  if (conflicted.length) {
    ctx.out(...conflicted.map((p) => `${p}: needs merge`))
    ctx.fail(1, 'commitUnmerged', ['error: you need to resolve your current index first'], {
      files: conflicted.join(', '),
    })
    return false
  }
  const from = commitEntries(repo, headCommit(repo))
  const to = commitEntries(repo, target)

  const localChanges: string[] = []
  const untracked: string[] = []
  const updates: string[] = []
  for (const path of sortedNames(new Set([...Object.keys(from), ...Object.keys(to)]))) {
    if (from[path] === to[path]) continue
    const indexed = repo.index[path]
    const inWorktree = path in worktree
    const worktreeClean = inWorktree
      ? indexed !== undefined && blobHash(worktree[path]) === indexed
      : indexed === undefined
    if (indexed === to[path] && (!inWorktree || worktreeClean || to[path] === undefined)) {
      continue
    }
    if (indexed === from[path] && worktreeClean) {
      updates.push(path)
    } else if (indexed === undefined && from[path] === undefined && inWorktree) {
      untracked.push(path)
    } else {
      localChanges.push(path)
    }
  }

  if (localChanges.length || untracked.length) {
    const before = verb === 'merge' ? 'merge' : 'switch branches'
    const lines: string[] = []
    if (localChanges.length) {
      lines.push(
        `error: Your local changes to the following files would be overwritten by ${verb}:`,
        ...localChanges.map((p) => `\t${p}`),
        `Please commit your changes or stash them before you ${before}.`,
      )
    }
    if (untracked.length) {
      lines.push(
        `error: The following untracked working tree files would be overwritten by ${verb}:`,
        ...untracked.map((p) => `\t${p}`),
        `Please move or remove them before you ${before}.`,
      )
    }
    lines.push('Aborting')
    const files = [...localChanges, ...untracked].join(', ')
    ctx.fail(1, localChanges.length ? 'switchLocalChanges' : 'switchUntrackedOverwritten', lines, {
      files,
    })
    return false
  }

  for (const path of updates) {
    const hash = to[path]
    if (hash === undefined) {
      delete repo.index[path]
      delete worktree[path]
    } else {
      repo.index[path] = hash
      worktree[path] = getBlob(repo, hash)
    }
  }
  if (updates.length) {
    ctx.emit({ type: 'indexChanged', paths: updates })
    ctx.emit({ type: 'worktreeChanged', paths: updates })
  }
  return true
}

/** Lines like "M\ta.txt" that git prints for local changes relative to commit `at`. */
function carriedChanges(ctx: Ctx, at: Hash | null = headCommit(ctx.repo)): string[] {
  const repo = ctx.repo
  const head = commitEntries(repo, at)
  const lines: string[] = []
  for (const path of sortedNames(new Set([...Object.keys(head), ...Object.keys(repo.index)]))) {
    const indexed = repo.index[path]
    const inWorktree = path in ctx.state.worktree
    if (head[path] === undefined) lines.push(`A\t${path}`)
    else if (indexed === undefined || !inWorktree) lines.push(`D\t${path}`)
    else if (indexed !== head[path] || blobHash(ctx.state.worktree[path]) !== indexed) {
      lines.push(`M\t${path}`)
    }
  }
  return lines
}

/** Commits reachable from `hash` that no branch contains, newest first. */
function unreachableFromBranches(ctx: Ctx, hash: Hash): Hash[] {
  const repo = ctx.repo
  const tips = Object.values(repo.branches)
  return walkCommits(repo, [hash]).filter((h) => !tips.some((tip) => isAncestor(repo, h, tip)))
}

const ORPHAN_CUTOFF = 4

/**
 * Leaving a detached HEAD: warn about commits that no branch keeps, or print
 * "Previous HEAD position was ...". Must run before HEAD moves.
 */
function leaveDetached(ctx: Ctx, newCommit: Hash | null): void {
  const repo = ctx.repo
  if (repo.head.kind !== 'detached' || repo.head.hash === newCommit) return
  const old = repo.head.hash
  const lost = unreachableFromBranches(ctx, old).filter(
    (h) => !(newCommit && isAncestor(repo, h, newCommit)),
  )
  if (lost.length === 0) {
    ctx.err(`Previous HEAD position was ${oneLine(ctx, old)}`)
    return
  }
  const shown = lost.length > ORPHAN_CUTOFF + 1 ? lost.slice(0, ORPHAN_CUTOFF) : lost
  ctx.err(
    `Warning: you are leaving ${lost.length} commit${lost.length === 1 ? '' : 's'} behind, not connected to`,
    'any of your branches:',
    '',
    ...shown.map((h) => `  ${oneLine(ctx, h)}`),
    ...(shown.length < lost.length ? [` ... and ${lost.length - shown.length} more.`] : []),
    '',
    'If you want to keep it by creating a new branch, this may be a good time',
    'to do so with:',
    '',
    ` git branch <new-branch-name> ${shortHash(old)}`,
    '',
  )
  ctx.explain('detachedLeavingCommits', { count: lost.length, hash: shortHash(old) })
}

/** Set an explanation unless a warning explanation was already given. */
function explainUnlessWarned(ctx: Ctx, ...args: Parameters<Ctx['explain']>): void {
  if (ctx.explanation?.code !== 'detachedLeavingCommits') ctx.explain(...args)
}

function attach(ctx: Ctx, name: string, from: Hash | null): void {
  const repo = ctx.repo
  repo.head = { kind: 'branch', name }
  repo.detachedAt = null
  repo.detachedRef = null
  const to = repo.branches[name] ?? null
  if (to && from !== to) ctx.emit({ type: 'headMoved', from, to })
  ctx.emit({ type: 'headAttached', branch: name })
}

function switchToBranch(ctx: Ctx, name: string): void {
  const repo = ctx.repo
  if (repo.head.kind === 'branch' && repo.head.name === name) {
    ctx.out(...carriedChanges(ctx))
    ctx.err(`Already on '${name}'`)
    ctx.out(...trackingLines(repo, name))
    ctx.explain('alreadyOnBranch', { branch: name })
    return
  }
  const from = headCommit(repo)
  const target = repo.branches[name]
  if (!moveHeadTo(ctx, target)) return
  ctx.out(...carriedChanges(ctx, target))
  leaveDetached(ctx, target)
  attach(ctx, name, from)
  ctx.err(`Switched to branch '${name}'`)
  ctx.out(...trackingLines(repo, name))
  explainUnlessWarned(ctx, 'switched', { branch: name })
}

function switchToNewBranch(ctx: Ctx, name: string, startPoint?: string): void {
  const repo = ctx.repo
  const from = headCommit(repo)
  if (from === null && startPoint === undefined && !(name in repo.branches)) {
    // On a branch without commits git just renames the unborn branch.
    attach(ctx, name, from)
  } else {
    const before = { ...repo.branches }
    const upstreams = { ...repo.upstreams }
    const hash = createBranch(ctx, name, startPoint)
    if (hash === null) return
    if (!moveHeadTo(ctx, hash)) {
      repo.branches = before
      repo.upstreams = upstreams
      // git creates the branch only after the switch succeeds: no tracking to report.
      const tracking = `branch '${name}' set up to track`
      ctx.output = ctx.output.filter((o) => !o.text.startsWith(tracking))
      ctx.events = ctx.events.filter((e) => e.type !== 'branchCreated')
      return
    }
    ctx.out(...carriedChanges(ctx, hash))
    leaveDetached(ctx, hash)
    attach(ctx, name, from)
  }
  ctx.err(`Switched to a new branch '${name}'`)
  explainUnlessWarned(ctx, 'switchedNew', { branch: name })
}

function detachAdvice(typed: string): string[] {
  return [
    `Note: switching to '${typed}'.`,
    '',
    "You are in 'detached HEAD' state. You can look around, make experimental",
    'changes and commit them, and you can discard any commits you make in this',
    'state without impacting any branches by switching back to a branch.',
    '',
    'If you want to create a new branch to retain commits you create, you may',
    'do so (now or later) by using -c with the switch command. Example:',
    '',
    '  git switch -c <new-branch-name>',
    '',
    'Or undo this operation with:',
    '',
    '  git switch -',
    '',
    'Turn off this advice by setting config variable advice.detachedHead to false',
    '',
  ]
}

/** Detach HEAD at `target`; `typed` is the revision as the player wrote it. */
function detachAt(ctx: Ctx, target: Hash, typed: string, withAdvice: boolean): void {
  const repo = ctx.repo
  const from = headCommit(repo)
  if (!moveHeadTo(ctx, target)) return
  ctx.out(...carriedChanges(ctx, target))
  const wasOnBranch = repo.head.kind === 'branch'
  leaveDetached(ctx, target)
  if (wasOnBranch && withAdvice) ctx.err(...detachAdvice(typed))
  repo.head = { kind: 'detached', hash: target }
  repo.detachedAt = target
  repo.detachedRef = typed in repo.branches ? null : remoteTrackingName(repo, typed)
  ctx.err(`HEAD is now at ${oneLine(ctx, target)}`)
  if (from !== target) ctx.emit({ type: 'headMoved', from, to: target })
  ctx.emit({ type: 'headDetached', hash: target })
  explainUnlessWarned(ctx, 'detached', { hash: shortHash(target) })
}

/**
 * `git switch meni` without a local `meni`: if exactly one remote has it, git
 * creates `meni` tracking `origin/meni` (checkout.guess / --guess).
 */
function guessRemoteBranch(ctx: Ctx, name: string): string | null {
  const repo = ctx.repo
  const matches = Object.keys(repo.remotes)
    .map((remote) => `${remote}/${name}`)
    .filter((ref) => ref in repo.remoteBranches)
  return matches.length === 1 ? matches[0] : null
}

export function gitSwitch(ctx: Ctx, args: string[]): void {
  const [first, ...rest] = args
  if (ctx.repo.merge) {
    ctx.fail(128, 'mergeNotPossible', [
      'fatal: cannot switch branch while merging',
      'Consider "git merge --quit" or "git worktree add".',
    ])
    return
  }
  if (first === '-c' || first === '--create') {
    if (!rest[0]) {
      ctx.fail(129, 'unsupported', ["error: switch `c' requires a value"], {
        command: 'git switch -c',
      })
      return
    }
    switchToNewBranch(ctx, rest[0], rest[1])
    return
  }
  if (first === '--detach' || first === '-d') {
    const typed = rest[0] ?? 'HEAD'
    const target = resolveRevision(ctx.repo, typed)
    if (!target || rest.length > 1) {
      ctx.fail(128, 'switchInvalidRef', [`fatal: invalid reference: ${typed}`], { ref: typed })
      return
    }
    detachAt(ctx, target, typed, false)
    return
  }
  if (!first || first.startsWith('-') || rest.length) {
    ctx.fail(128, 'unsupported', [], { command: `git switch ${args.join(' ')}` })
    return
  }
  if (first in ctx.repo.branches) {
    switchToBranch(ctx, first)
    return
  }
  const guess = guessRemoteBranch(ctx, first)
  if (guess) {
    switchToNewBranch(ctx, first, guess)
    return
  }
  if (remoteTrackingName(ctx.repo, first)) {
    ctx.fail(
      128,
      'switchNeedsDetach',
      [
        `fatal: a branch is expected, got remote branch '${first}'`,
        'hint: If you want to detach HEAD at the commit, try again with the --detach option.',
      ],
      { ref: first },
    )
    return
  }
  if (resolveRevision(ctx.repo, first)) {
    ctx.fail(
      128,
      'switchNeedsDetach',
      [
        `fatal: a branch is expected, got commit '${first}'`,
        'hint: If you want to detach HEAD at the commit, try again with the --detach option.',
      ],
      { ref: first },
    )
    return
  }
  ctx.fail(128, 'switchInvalidRef', [`fatal: invalid reference: ${first}`], { ref: first })
}

export function gitCheckout(ctx: Ctx, args: string[]): void {
  const [first, ...rest] = args
  if (first === '-b') {
    if (!rest[0]) {
      ctx.fail(129, 'unsupported', ["error: switch `b' requires a value"], {
        command: 'git checkout -b',
      })
      return
    }
    switchToNewBranch(ctx, rest[0], rest[1])
    return
  }
  const detach = first === '--detach'
  const typed = detach ? (rest[0] ?? 'HEAD') : first
  const badArgs = detach ? rest.length > 1 : !first || first.startsWith('-') || rest.length > 0
  if (badArgs) {
    ctx.fail(128, 'unsupported', [], { command: `git checkout ${args.join(' ')}` })
    return
  }
  if (!detach && typed === 'HEAD') {
    // `git checkout HEAD` keeps the current branch and only reports local changes.
    ctx.out(...carriedChanges(ctx))
    if (ctx.repo.head.kind === 'branch') ctx.out(...trackingLines(ctx.repo, ctx.repo.head.name))
    return
  }
  if (!detach && typed in ctx.repo.branches) {
    switchToBranch(ctx, typed)
    return
  }
  const target = resolveRevision(ctx.repo, typed)
  if (target) {
    detachAt(ctx, target, typed, !detach)
    return
  }
  const guess = detach ? null : guessRemoteBranch(ctx, typed)
  if (guess) {
    switchToNewBranch(ctx, typed, guess)
    return
  }
  if (typed in ctx.repo.index) {
    // Restoring files with checkout is not part of the game (yet).
    ctx.fail(128, 'unsupported', [], { command: `git checkout ${typed}` })
    return
  }
  ctx.fail(
    1,
    'checkoutNoMatch',
    [`error: pathspec '${typed}' did not match any file(s) known to git`],
    { ref: typed },
  )
}
