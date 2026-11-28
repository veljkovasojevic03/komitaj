// Helpers shared by commands that create commits or move HEAD.

import type { Ctx } from '../context'
import { getCommit, shortHash, writeCommit } from '../objects'
import { commitEntries, headCommit } from '../repo'
import type { Hash, Identity } from '../types'

/** Write a commit at the current clock and advance the clock. */
export function createCommit(
  ctx: Ctx,
  tree: Hash,
  parents: Hash[],
  message: string,
  author: { who: Identity; time: number } = { who: ctx.state.identity, time: ctx.state.clock },
): Hash {
  return writeCommit(ctx.repo, {
    tree,
    parents,
    message,
    author: author.who,
    authorTime: author.time,
    committer: ctx.state.identity,
    committerTime: ctx.state.clock,
  })
}

export function tickClock(ctx: Ctx): void {
  ctx.state.clock += ctx.state.clockStep
}

/** Point the current branch (or detached HEAD) at `hash`. */
export function setHead(ctx: Ctx, hash: Hash): void {
  const repo = ctx.repo
  const from = headCommit(repo)
  if (repo.head.kind === 'branch') {
    repo.branches[repo.head.name] = hash
    if (from && from !== hash) {
      ctx.emit({ type: 'branchMoved', name: repo.head.name, from, to: hash })
    }
  } else {
    repo.head = { kind: 'detached', hash }
  }
  if (from !== hash) ctx.emit({ type: 'headMoved', from, to: hash })
}

/** Replace index and worktree entries of tracked files with the tree of `hash`. */
export function resetIndexAndWorktree(ctx: Ctx, hash: Hash | null, paths?: string[]): void {
  const repo = ctx.repo
  const target = commitEntries(repo, hash)
  const affected = paths ?? [
    ...new Set([...Object.keys(repo.index), ...Object.keys(repo.unmerged), ...Object.keys(target)]),
  ]
  for (const path of affected) {
    delete repo.unmerged[path]
    if (path in target) {
      repo.index[path] = target[path]
      const obj = repo.objects[target[path]]
      if (obj.type === 'blob') ctx.state.worktree[path] = obj.content
    } else {
      delete repo.index[path]
      delete ctx.state.worktree[path]
    }
  }
  if (affected.length) {
    ctx.emit({ type: 'indexChanged', paths: affected })
    ctx.emit({ type: 'worktreeChanged', paths: affected })
  }
}

/** "abc1234 subject", as in "HEAD is now at abc1234 subject". */
export function oneLine(ctx: Ctx, hash: Hash): string {
  return `${shortHash(hash)} ${getCommit(ctx.repo, hash).message.split('\n')[0]}`
}

export const UNMERGED_HINT = [
  "hint: Fix them up in the work tree, and then use 'git add/rm <file>'",
  'hint: as appropriate to mark resolution and make a commit.',
  'fatal: Exiting because of an unresolved conflict.',
]
