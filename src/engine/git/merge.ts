import type { Ctx } from '../context'
import { blobHash, shortHash, sortedNames, writeTree } from '../objects'
import {
  commitEntries,
  computeStatus,
  currentBranch,
  headCommit,
  mergeBase,
  resolveRevision,
} from '../repo'
import { diffstat, treeChanges } from '../stat'
import { isCleanMerge, mergeTrees } from '../treemerge'
import type { Hash } from '../types'
import { createCommit, resetIndexAndWorktree, setHead, tickClock, UNMERGED_HINT } from './shared'
import { moveHeadTo } from './switch'

const ORT_FAILED = 'Merge with strategy ort failed.'

function mergeMessage(ctx: Ctx, arg: string): string {
  const repo = ctx.repo
  const what = arg in repo.branches ? `branch '${arg}'` : `commit '${arg}'`
  const branch = currentBranch(repo)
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

function fastForward(ctx: Ctx, head: Hash, target: Hash): void {
  const repo = ctx.repo
  ctx.out(`Updating ${shortHash(head)}..${shortHash(target)}`)
  const before = commitEntries(repo, head)
  if (!moveHeadTo(ctx, target, 'merge')) return
  ctx.out('Fast-forward', ...diffstat(treeChanges(repo, before, commitEntries(repo, target)), true))
  setHead(ctx, target)
  ctx.explain('mergeFastForward', { from: shortHash(head), to: shortHash(target) })
}

function threeWay(ctx: Ctx, head: Hash, target: Hash, base: Hash | null, arg: string): void {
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
    return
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
    return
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

  const message = mergeMessage(ctx, arg)
  if (!isCleanMerge(result)) {
    const conflicted = sortedNames(Object.keys(result.unmerged))
    repo.merge = { head: target, message: `${message}\n`, touched: changedIndex }
    ctx.out('Automatic merge failed; fix conflicts and then commit the result.')
    ctx.exitCode = 1
    ctx.emit({ type: 'mergeConflict', paths: conflicted })
    ctx.explain('mergeConflict', { files: conflicted.join(', '), branch: arg })
    return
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
  if (!unknown && revs.length === 0) {
    // git would merge the upstream branch; Komitaj repos have no remotes.
    ctx.fail(128, 'mergeNeedsBranch', ['fatal: No remote for the current branch.'])
    return
  }
  if (unknown || revs.length !== 1) {
    ctx.fail(1, 'unsupported', [], { command: `git merge ${args.join(' ')}` })
    return
  }

  if (repo.merge) {
    if (Object.keys(repo.unmerged).length) {
      ctx.fail(128, 'mergeNotPossible', [
        'error: Merging is not possible because you have unmerged files.',
        ...UNMERGED_HINT,
      ])
    } else {
      ctx.fail(128, 'mergeNotPossible', [
        'fatal: You have not concluded your merge (MERGE_HEAD exists).',
        'Please, commit your changes before you merge.',
      ])
    }
    return
  }

  const arg = revs[0]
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

  // git records ORIG_HEAD before deciding what kind of merge this is.
  repo.origHead = head
  const base = mergeBase(repo, head, target)
  if (base === target) {
    ctx.out('Already up to date.')
    ctx.explain('mergeAlreadyUpToDate', { branch: arg })
    return
  }
  if (base === head && !noFF) {
    fastForward(ctx, head, target)
    return
  }
  if (ffOnly) {
    ctx.fail(128, 'mergeNotPossible', [
      "hint: Diverging branches can't be fast-forwarded, you need to either:",
      'hint:',
      'hint: \tgit merge --no-ff',
      'hint:',
      'hint: or:',
      'hint:',
      'hint: \tgit rebase',
      'hint:',
      'hint: Disable this message with "git config set advice.diverging false"',
      'fatal: Not possible to fast-forward, aborting.',
    ])
    return
  }
  threeWay(ctx, head, target, base, arg)
}
