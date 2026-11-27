import type { Ctx } from '../context'
import { blobHash, getBlob, sortedNames } from '../objects'
import { commitEntries, headCommit, resolveRevision } from '../repo'
import type { Hash } from '../types'
import { createBranch } from './branch'

/**
 * Move HEAD to `target` and update index + worktree like git's two-way merge:
 * paths that differ between the old and new commit are replaced, local changes
 * to other paths are carried over, and conflicting local changes abort.
 * Returns false (after printing git's error) when the switch is refused.
 */
export function moveHeadTo(ctx: Ctx, target: Hash | null): boolean {
  const repo = ctx.repo
  const worktree = ctx.state.worktree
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
    const lines: string[] = []
    if (localChanges.length) {
      lines.push(
        'error: Your local changes to the following files would be overwritten by checkout:',
        ...localChanges.map((p) => `\t${p}`),
        'Please commit your changes or stash them before you switch branches.',
      )
    }
    if (untracked.length) {
      lines.push(
        'error: The following untracked working tree files would be overwritten by checkout:',
        ...untracked.map((p) => `\t${p}`),
        'Please move or remove them before you switch branches.',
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

/** Lines like "M\ta.txt" that git prints for local changes carried across a switch. */
function carriedChanges(ctx: Ctx): string[] {
  const repo = ctx.repo
  const head = commitEntries(repo, headCommit(repo))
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

function switchToBranch(ctx: Ctx, name: string): void {
  const repo = ctx.repo
  if (repo.head.kind === 'branch' && repo.head.name === name) {
    ctx.err(`Already on '${name}'`)
    ctx.out(...carriedChanges(ctx))
    ctx.explain('alreadyOnBranch', { branch: name })
    return
  }
  if (!moveHeadTo(ctx, repo.branches[name])) return
  repo.head = { kind: 'branch', name }
  ctx.err(`Switched to branch '${name}'`)
  ctx.out(...carriedChanges(ctx))
  ctx.emit({ type: 'headAttached', branch: name })
  ctx.explain('switched', { branch: name })
}

function switchToNewBranch(ctx: Ctx, name: string, startPoint?: string): void {
  const repo = ctx.repo
  const unborn = headCommit(repo) === null
  if (unborn && startPoint === undefined && !(name in repo.branches)) {
    // On a branch without commits git just renames the unborn branch.
    repo.head = { kind: 'branch', name }
  } else {
    const before = { ...repo.branches }
    const hash = createBranch(ctx, name, startPoint)
    if (hash === null) return
    if (!moveHeadTo(ctx, hash)) {
      repo.branches = before
      ctx.events = ctx.events.filter((e) => e.type !== 'branchCreated')
      return
    }
    repo.head = { kind: 'branch', name }
  }
  ctx.err(`Switched to a new branch '${name}'`)
  ctx.out(...carriedChanges(ctx))
  ctx.emit({ type: 'headAttached', branch: name })
  ctx.explain('switchedNew', { branch: name })
}

export function gitSwitch(ctx: Ctx, args: string[]): void {
  const [first, ...rest] = args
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
  if (!first || first.startsWith('-') || rest.length) {
    ctx.fail(128, 'unsupported', [`fatal: unsupported: git switch ${args.join(' ')}`], {
      command: `git switch ${args.join(' ')}`,
    })
    return
  }
  if (first in ctx.repo.branches) {
    switchToBranch(ctx, first)
    return
  }
  const commit = resolveRevision(ctx.repo, first)
  if (commit) {
    ctx.fail(128, 'switchInvalidRef', [`fatal: a branch is expected, got commit '${first}'`], {
      ref: first,
    })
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
  if (!first || first.startsWith('-') || rest.length) {
    ctx.fail(128, 'unsupported', [`fatal: unsupported: git checkout ${args.join(' ')}`], {
      command: `git checkout ${args.join(' ')}`,
    })
    return
  }
  if (first in ctx.repo.branches) {
    switchToBranch(ctx, first)
    return
  }
  if (resolveRevision(ctx.repo, first) || first in ctx.repo.index) {
    // Detached HEAD arrives in Phase 2; restoring files is not in the game yet.
    ctx.fail(128, 'unsupported', [`fatal: unsupported: git checkout ${first}`], {
      command: `git checkout ${first}`,
    })
    return
  }
  ctx.fail(
    1,
    'checkoutNoMatch',
    [`error: pathspec '${first}' did not match any file(s) known to git`],
    { ref: first },
  )
}
