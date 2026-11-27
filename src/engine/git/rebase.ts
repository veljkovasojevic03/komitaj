import type { Ctx } from '../context'
import { getCommit, shortHash, writeTree } from '../objects'
import {
  commitEntries,
  computeStatus,
  currentBranch,
  headCommit,
  isAncestor,
  mergeBase,
  resolveRevision,
} from '../repo'
import { isCleanMerge, mergeTrees } from '../treemerge'
import type { Hash } from '../types'
import { walkCommits } from './log'
import { createCommit, setHead, tickClock } from './shared'
import { moveHeadTo } from './switch'

/** Identity of a commit's change (path -> old/new blob), like a simplified patch-id. */
function patchKey(ctx: Ctx, hash: Hash): string {
  const repo = ctx.repo
  const commit = getCommit(repo, hash)
  const before = commitEntries(repo, commit.parents[0] ?? null)
  const after = commitEntries(repo, hash)
  const paths = [...new Set([...Object.keys(before), ...Object.keys(after)])].sort()
  return JSON.stringify(
    paths.filter((p) => before[p] !== after[p]).map((p) => [p, before[p], after[p]]),
  )
}

export function gitRebase(ctx: Ctx, args: string[]): void {
  const repo = ctx.repo
  if (args.some((a) => ['--continue', '--abort', '--skip'].includes(a))) {
    ctx.fail(128, 'unsupported', ['fatal: no rebase in progress'], {
      command: `git rebase ${args.join(' ')}`,
    })
    return
  }
  if (args.length !== 1 || args[0].startsWith('-')) {
    ctx.fail(1, 'unsupported', [], { command: `git rebase ${args.join(' ')}` })
    return
  }
  const typed = args[0]
  const onto = resolveRevision(repo, typed)
  if (!onto) {
    ctx.fail(128, 'rebaseBadUpstream', [`fatal: invalid upstream '${typed}'`], { ref: typed })
    return
  }
  const head = headCommit(repo)
  if (!head) {
    ctx.fail(1, 'unsupported', [], { command: 'git rebase' })
    return
  }

  const status = computeStatus(ctx.state, repo)
  const unstaged = status.unstaged.length > 0 || status.unmerged.length > 0
  const staged = status.staged.length > 0
  if (unstaged || staged) {
    const lines = unstaged
      ? [
          'error: cannot rebase: You have unstaged changes.',
          ...(staged ? ['error: additionally, your index contains uncommitted changes.'] : []),
        ]
      : ['error: cannot rebase: Your index contains uncommitted changes.']
    ctx.fail(1, 'rebaseDirty', [...lines, 'error: Please commit or stash them.'])
    return
  }

  const branch = currentBranch(repo)
  const where = branch ? `refs/heads/${branch}` : 'detached HEAD'
  const base = mergeBase(repo, head, onto)
  if (base === onto) {
    ctx.out(`Current branch ${branch ?? 'HEAD'} is up to date.`)
    ctx.explain('rebaseUpToDate', { branch: branch ?? 'HEAD', onto: typed })
    return
  }

  // Commits to replay: on our side only, oldest first, merge commits dropped.
  const picks = walkCommits(repo, [head])
    .filter((h) => !isAncestor(repo, h, onto))
    .filter((h) => getCommit(repo, h).parents.length === 1)
    .reverse()
  // Like git, skip commits whose exact change is already on the upstream side.
  const upstreamPatches = new Set(
    walkCommits(repo, [onto])
      .filter((h) => !isAncestor(repo, h, head) && getCommit(repo, h).parents.length === 1)
      .map((h) => patchKey(ctx, h)),
  )
  const skipped = picks.filter((h) => upstreamPatches.has(patchKey(ctx, h)))

  const objectsBefore = { ...repo.objects }
  let tip = onto
  const mapping: Record<Hash, Hash> = {}
  const created: Hash[] = []
  for (const pick of picks) {
    if (skipped.includes(pick)) continue
    const commit = getCommit(repo, pick)
    const result = mergeTrees(
      repo,
      commitEntries(repo, commit.parents[0]),
      commitEntries(repo, tip),
      commitEntries(repo, pick),
      { ours: 'HEAD', theirs: shortHash(pick) },
    )
    if (!isCleanMerge(result)) {
      // Conflicting rebases are not simulated yet: nothing has been changed.
      repo.objects = objectsBefore
      ctx.exitCode = 1
      ctx.explain('rebaseConflictUnsupported', { hash: shortHash(pick), onto: typed })
      return
    }
    const tree = writeTree(repo, result.entries)
    if (tree === getCommit(repo, tip).tree) continue // already upstream: dropped
    const hash = createCommit(ctx, tree, [tip], commit.message, commit.authorTime)
    created.push(hash)
    mapping[pick] = hash
    tip = hash
  }

  if (!moveHeadTo(ctx, tip)) return
  repo.origHead = head
  setHead(ctx, tip)
  if (created.length) tickClock(ctx)
  let parent = onto
  for (const hash of created) {
    ctx.emit({ type: 'commitCreated', hash, parents: [parent], branch })
    parent = hash
  }
  if (created.length) ctx.emit({ type: 'commitsRewritten', mapping })
  if (skipped.length) {
    ctx.err(
      ...skipped.map((h) => `warning: skipped previously applied commit ${shortHash(h)}`),
      'hint: use --reapply-cherry-picks to include skipped commits',
      'hint: Disable this message with "git config set advice.skippedCherryPicks false"',
    )
  }
  ctx.err(`Successfully rebased and updated ${where}.`)
  ctx.explain(base === head ? 'rebaseFastForward' : 'rebaseDone', {
    branch: branch ?? 'HEAD',
    onto: typed,
    count: created.length,
  })
}
