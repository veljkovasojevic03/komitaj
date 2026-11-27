import type { Ctx } from '../context'
import { blobHash, getCommit, shortHash, sortedNames, writeTree } from '../objects'
import { formatDate } from './log'
import { commitEntries, computeStatus, currentBranch, headCommit, resolveRevision } from '../repo'
import { diffstat, treeChanges } from '../stat'
import { isCleanMerge, mergeTrees } from '../treemerge'
import { createCommit, setHead, tickClock } from './shared'

export function gitRevert(ctx: Ctx, args: string[]): void {
  const repo = ctx.repo
  const revs = args.filter((a) => a !== '--no-edit')
  if (revs.length !== 1 || revs[0].startsWith('-')) {
    ctx.fail(1, 'unsupported', [], { command: `git revert ${args.join(' ')}` })
    return
  }
  const typed = revs[0]
  const target = resolveRevision(repo, typed)
  const head = headCommit(repo)
  if (!target || !head) {
    ctx.fail(128, 'badRevision', [`fatal: bad revision '${typed}'`], { ref: typed })
    return
  }
  const commit = getCommit(repo, target)
  if (commit.parents.length > 1) {
    ctx.fail(
      128,
      'revertMerge',
      [`error: commit ${target} is a merge but no -m option was given.`, 'fatal: revert failed'],
      { hash: shortHash(target) },
    )
    return
  }

  const status = computeStatus(ctx.state, repo)
  if (status.staged.length || status.unmerged.length) {
    ctx.fail(
      128,
      'revertLocalChanges',
      [
        'error: your local changes would be overwritten by revert.',
        'hint: commit your changes or stash them to proceed.',
        'fatal: revert failed',
      ],
      { files: status.staged.map((c) => c.path).join(', ') },
    )
    return
  }

  // Revert = three-way merge with the commit as base and its parent as "theirs".
  const subject = commit.message.split('\n')[0]
  const ours = commitEntries(repo, head)
  const objectsBefore = { ...repo.objects }
  const result = mergeTrees(
    repo,
    commitEntries(repo, target),
    ours,
    commitEntries(repo, commit.parents[0] ?? null),
    { ours: 'HEAD', theirs: `parent of ${shortHash(target)} (${subject})` },
  )
  const touched = sortedNames(Object.keys(result.worktree))
  const dirty = touched.filter(
    (p) => p in ctx.state.worktree && blobHash(ctx.state.worktree[p]) !== repo.index[p],
  )
  if (dirty.length) {
    ctx.fail(
      128,
      'revertLocalChanges',
      [
        'error: Your local changes to the following files would be overwritten by merge:',
        ...dirty.map((p) => `\t${p}`),
        'Please commit your changes or stash them before you merge.',
        'Aborting',
        'fatal: revert failed',
      ],
      { files: dirty.join(', ') },
    )
    return
  }
  if (!isCleanMerge(result)) {
    // Conflicted reverts are not simulated yet: leave everything as it was.
    repo.objects = objectsBefore
    ctx.exitCode = 1
    ctx.explain('revertConflictUnsupported', { hash: shortHash(target) })
    return
  }

  for (const [path, content] of Object.entries(result.worktree)) {
    if (content === null) delete ctx.state.worktree[path]
    else ctx.state.worktree[path] = content
  }
  repo.index = { ...result.entries }
  const message = `Revert "${subject}"\n\nThis reverts commit ${target}.\n`
  const hash = createCommit(ctx, writeTree(repo, repo.index), [head], message)
  const time = ctx.state.clock
  tickClock(ctx)
  const branch = currentBranch(repo)
  setHead(ctx, hash)
  if (touched.length) {
    ctx.emit({ type: 'indexChanged', paths: touched })
    ctx.emit({ type: 'worktreeChanged', paths: touched })
  }
  ctx.out(
    `[${branch ?? 'detached HEAD'} ${shortHash(hash)}] Revert "${subject}"`,
    ` Date: ${formatDate(time, ctx.state.identity.tzOffset)}`,
    ...diffstat(treeChanges(repo, ours, repo.index), false),
  )
  ctx.emit({ type: 'commitCreated', hash, parents: [head], branch })
  ctx.explain('revertDone', { hash: shortHash(hash), reverted: shortHash(target) })
}
