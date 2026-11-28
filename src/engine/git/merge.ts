import type { Ctx } from '../context'
import { blobHash, shortHash, sortedNames, writeTree } from '../objects'
import {
  commitEntries,
  computeStatus,
  currentBranch,
  headCommit,
  mergeBase,
  remoteTrackingName,
  resolveRevision,
  upstreamRef,
} from '../repo'
import { diffstat, treeChanges } from '../stat'
import { isCleanMerge, mergeTrees } from '../treemerge'
import type { Hash } from '../types'
import { createCommit, resetIndexAndWorktree, setHead, tickClock, UNMERGED_HINT } from './shared'
import { moveHeadTo } from './switch'

const ORT_FAILED = 'Merge with strategy ort failed.'

/** "branch 'x'", "remote-tracking branch 'origin/x'" or "commit 'abc'", as in merge messages. */
function describe(ctx: Ctx, arg: string): string {
  const repo = ctx.repo
  if (arg in repo.branches) return `branch '${arg}'`
  const remote = remoteTrackingName(repo, arg)
  return remote ? `remote-tracking branch '${remote}'` : `commit '${arg}'`
}

/** "Merge <what>" plus " into <branch>" unless merging into main or master. */
export function mergeMessage(ctx: Ctx, what: string): string {
  const branch = currentBranch(ctx.repo)
  const into = branch === 'main' || branch === 'master' ? '' : ` into ${branch ?? 'HEAD'}`
  return `Merge ${what}${into}`
}

function abort(ctx: Ctx): void {
  const repo = ctx.repo
  if (!repo.merge) {
    ctx.fail(128, 'mergeNoAbort', ['fatal: There is no merge to abort (MERGE_HEAD missing).'])
    return
  }
  const paths = [...new Set([...repo.merge.touched, ...Object.keys(repo.unmerged)])]
  resetIndexAndWorktree(ctx, headCommit(repo), paths)
  repo.merge = null
  ctx.emit({ type: 'mergeAborted' })
  ctx.explain('mergeAborted')
}

function fastForward(ctx: Ctx, head: Hash, target: Hash): MergeOutcome {
  const repo = ctx.repo
  ctx.out(`Updating ${shortHash(head)}..${shortHash(target)}`)
  const before = commitEntries(repo, head)
  if (!moveHeadTo(ctx, target, 'merge')) return 'failed'
  ctx.out('Fast-forward', ...diffstat(treeChanges(repo, before, commitEntries(repo, target)), true))
  setHead(ctx, target)
  ctx.explain('mergeFastForward', { from: shortHash(head), to: shortHash(target) })
  return 'fastForward'
}

export const DIVERGING_HINT = [
  "hint: Diverging branches can't be fast-forwarded, you need to either:",
  'hint:',
  'hint: 	git merge --no-ff',
  'hint:',
  'hint: or:',
  'hint:',
  'hint: 	git rebase',
  'hint:',
  'hint: Disable this message with "git config set advice.diverging false"',
  'fatal: Not possible to fast-forward, aborting.',
]

/** Merge commit `target` into HEAD (which has commits): up to date, fast-forward or a real merge. */
export function mergeTarget(ctx: Ctx, head: Hash, target: Hash, opts: MergeOptions): MergeOutcome {
  const repo = ctx.repo
  // git records ORIG_HEAD before deciding what kind of merge this is.
  repo.origHead = head
  const base = mergeBase(repo, head, target)
  if (base === target) {
    ctx.out('Already up to date.')
    ctx.explain('mergeAlreadyUpToDate', { branch: opts.label })
    return 'upToDate'
  }
  if (base === head && !opts.noFF) return fastForward(ctx, head, target)
  if (opts.ffOnly) {
    ctx.fail(128, 'mergeNotPossible', DIVERGING_HINT)
    return 'failed'
  }
  return threeWay(ctx, head, target, base, opts)
}

/** Refuse to start a merge while another one waits to be concluded. */
export function refuseDuringMerge(ctx: Ctx, verb: 'Merging' | 'Pulling'): boolean {
  const repo = ctx.repo
  if (!repo.merge) return false
  const code = verb === 'Pulling' ? 'pullUnmerged' : 'mergeNotPossible'
  if (Object.keys(repo.unmerged).length) {
    ctx.fail(128, code, [
      `error: ${verb} is not possible because you have unmerged files.`,
      ...UNMERGED_HINT,
    ])
  } else {
    ctx.fail(128, code, [
      'fatal: You have not concluded your merge (MERGE_HEAD exists).',
      'Please, commit your changes before you merge.',
    ])
  }
  return true
}

export type MergeOutcome = 'upToDate' | 'fastForward' | 'merged' | 'conflict' | 'failed'

interface MergeOptions {
  /** Label for "theirs" in conflict markers and the name in explanations. */
  label: string
  message: string
  noFF?: boolean
  ffOnly?: boolean
}

function threeWay(
  ctx: Ctx,
  head: Hash,
  target: Hash,
  base: Hash | null,
  opts: MergeOptions,
): MergeOutcome {
  const arg = opts.label
  const repo = ctx.repo
  const worktree = ctx.state.worktree
  const ours = commitEntries(repo, head)

  const staged = computeStatus(ctx.state, repo).staged.map((c) => c.path)
  if (staged.length) {
    ctx.fail(
      2,
      'mergeLocalChanges',
      [
        'error: Your local changes to the following files would be overwritten by merge:',
        ...sortedNames(staged).map((p) => `  ${p}`),
        ORT_FAILED,
      ],
      { files: staged.join(', ') },
    )
    return 'failed'
  }

  const result = mergeTrees(repo, commitEntries(repo, base), ours, commitEntries(repo, target), {
    ours: 'HEAD',
    theirs: arg,
  })
  const touched = sortedNames(Object.keys(result.worktree))
  const dirty = touched.filter(
    (p) => p in repo.index && (!(p in worktree) || blobHash(worktree[p]) !== repo.index[p]),
  )
  const untracked = touched.filter((p) => !(p in repo.index) && p in worktree)
  if (dirty.length || untracked.length) {
    const lines: string[] = []
    if (dirty.length) {
      lines.push(
        'error: Your local changes to the following files would be overwritten by merge:',
        ...dirty.map((p) => `\t${p}`),
        'Please commit your changes or stash them before you merge.',
      )
    }
    if (untracked.length) {
      lines.push(
        'error: The following untracked working tree files would be overwritten by merge:',
        ...untracked.map((p) => `\t${p}`),
        'Please move or remove them before you merge.',
      )
    }
    lines.push('Aborting', ORT_FAILED)
    ctx.fail(2, dirty.length ? 'mergeLocalChanges' : 'switchUntrackedOverwritten', lines, {
      files: [...dirty, ...untracked].join(', '),
    })
    return 'failed'
  }

  // Write the merge result into index and working tree.
  for (const [path, content] of Object.entries(result.worktree)) {
    if (content === null) delete worktree[path]
    else worktree[path] = content
  }
  const changedIndex = sortedNames(
    new Set([...Object.keys(ours), ...Object.keys(result.entries)]),
  ).filter((p) => ours[p] !== result.entries[p] || p in result.unmerged)
  for (const path of changedIndex) {
    if (path in result.entries) repo.index[path] = result.entries[path]
    else delete repo.index[path]
  }
  repo.unmerged = result.unmerged
  if (changedIndex.length) ctx.emit({ type: 'indexChanged', paths: changedIndex })
  if (touched.length) ctx.emit({ type: 'worktreeChanged', paths: touched })
  ctx.out(...result.messages)

  const message = opts.message
  if (!isCleanMerge(result)) {
    const conflicted = sortedNames(Object.keys(result.unmerged))
    repo.merge = { head: target, message: `${message}\n`, touched: changedIndex }
    ctx.out('Automatic merge failed; fix conflicts and then commit the result.')
    ctx.exitCode = 1
    ctx.emit({ type: 'mergeConflict', paths: conflicted })
    ctx.explain('mergeConflict', { files: conflicted.join(', '), branch: arg })
    return 'conflict'
  }

  const tree = writeTree(repo, repo.index)
  const hash = createCommit(ctx, tree, [head, target], `${message}\n`)
  tickClock(ctx)
  const branch = currentBranch(repo)
  setHead(ctx, hash)
  ctx.out(
    "Merge made by the 'ort' strategy.",
    ...diffstat(treeChanges(repo, ours, repo.index), true),
  )
  ctx.emit({ type: 'commitCreated', hash, parents: [head, target], branch })
  ctx.explain('mergeDone', { branch: arg, hash: shortHash(hash) })
  return 'merged'
}

export function gitMerge(ctx: Ctx, args: string[]): void {
  const repo = ctx.repo
  if (args.includes('--abort')) {
    abort(ctx)
    return
  }
  const noFF = args.includes('--no-ff')
  const ffOnly = args.includes('--ff-only')
  const revs = args.filter((a) => !a.startsWith('-') && a !== '--no-edit')
  const unknown = args.find(
    (a) => a.startsWith('-') && !['--no-ff', '--ff-only', '--no-edit'].includes(a),
  )
  if (unknown || revs.length > 1) {
    ctx.fail(1, 'unsupported', [], { command: `git merge ${args.join(' ')}` })
    return
  }
  if (refuseDuringMerge(ctx, 'Merging')) return

  // Without a branch, git merges the upstream (merge.defaultToUpstream).
  const branch = currentBranch(repo)
  const upstream = branch ? upstreamRef(repo, branch) : null
  if (revs.length === 0 && !(upstream && upstream in repo.remoteBranches)) {
    ctx.fail(128, 'mergeNeedsBranch', ['fatal: No remote for the current branch.'])
    return
  }
  const arg = revs[0] ?? upstream!
  const target = resolveRevision(repo, arg)
  if (!target) {
    ctx.fail(1, 'mergeNothingToMerge', [`merge: ${arg} - not something we can merge`], {
      ref: arg,
    })
    return
  }
  const head = headCommit(repo)
  if (!head) {
    ctx.fail(1, 'unsupported', [], { command: 'git merge' })
    return
  }
  mergeTarget(ctx, head, target, {
    label: arg,
    message: mergeMessage(ctx, describe(ctx, arg)),
    noFF,
    ffOnly,
  })
}
