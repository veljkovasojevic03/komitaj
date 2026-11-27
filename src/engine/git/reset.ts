import type { Ctx } from '../context'
import { blobHash, sortedNames } from '../objects'
import { commitEntries, headCommit, resolveRevision } from '../repo'
import type { Hash } from '../types'
import { oneLine, resetIndexAndWorktree, setHead } from './shared'

const MODES = ['--soft', '--mixed', '--hard'] as const
type Mode = (typeof MODES)[number]

function ambiguous(ctx: Ctx, arg: string): void {
  ctx.fail(
    128,
    'resetBadRevision',
    [
      `fatal: ambiguous argument '${arg}': unknown revision or path not in the working tree.`,
      "Use '--' to separate paths from revisions, like this:",
      "'git <command> [<revision>...] -- [<file>...]'",
    ],
    { ref: arg },
  )
}

/** "Unstaged changes after reset:" block listing tracked files that differ from the index. */
function unstagedAfterReset(ctx: Ctx): string[] {
  const repo = ctx.repo
  const lines: string[] = []
  for (const path of sortedNames(Object.keys(repo.index))) {
    const content = ctx.state.worktree[path]
    if (content === undefined) lines.push(`D\t${path}`)
    else if (blobHash(content) !== repo.index[path]) lines.push(`M\t${path}`)
  }
  return lines.length ? ['Unstaged changes after reset:', ...lines] : []
}

function resetPaths(ctx: Ctx, commit: Hash | null, paths: string[]): void {
  const repo = ctx.repo
  const tree = commitEntries(repo, commit)
  for (const path of paths) {
    if (!(path in tree) && !(path in repo.index) && !(path in ctx.state.worktree)) {
      ambiguous(ctx, path)
      return
    }
  }
  for (const path of paths) {
    delete repo.unmerged[path]
    if (path in tree) repo.index[path] = tree[path]
    else delete repo.index[path]
  }
  ctx.emit({ type: 'indexChanged', paths })
  ctx.out(...unstagedAfterReset(ctx))
  ctx.explain('resetPaths', { files: paths.join(', ') })
}

export function gitReset(ctx: Ctx, args: string[]): void {
  const repo = ctx.repo
  const modes = args.filter((a): a is Mode => (MODES as readonly string[]).includes(a))
  const unknown = args.find((a) => a.startsWith('-') && a !== '--' && !modes.includes(a as Mode))
  if (unknown || modes.length > 1) {
    ctx.fail(129, 'unsupported', [], { command: `git reset ${args.join(' ')}` })
    return
  }
  const mode: Mode = modes[0] ?? '--mixed'
  const dashDash = args.indexOf('--')
  const words = args.filter((a, i) => !a.startsWith('-') && (dashDash === -1 || i < dashDash))
  const afterDash = dashDash === -1 ? [] : args.slice(dashDash + 1)

  // The first word is a revision if it resolves to a commit; otherwise everything is a path.
  let rev: string | undefined
  let paths = afterDash
  if (words.length) {
    if (resolveRevision(repo, words[0]) && !(words[0] in ctx.state.worktree)) {
      rev = words[0]
      paths = [...words.slice(1), ...afterDash]
    } else {
      paths = [...words, ...afterDash]
    }
  }

  const head = headCommit(repo)
  const target = rev ? resolveRevision(repo, rev) : head
  if (paths.length) {
    const tree = commitEntries(repo, target)
    const unknownPath = paths.find(
      (p) => !(p in tree) && !(p in repo.index) && !(p in ctx.state.worktree),
    )
    if (unknownPath && dashDash === -1) {
      ambiguous(ctx, unknownPath)
      return
    }
    if (mode !== '--mixed') {
      ctx.fail(128, 'unsupported', [`fatal: Cannot do ${mode.slice(2)} reset with paths.`], {
        command: `git reset ${mode}`,
      })
      return
    }
    resetPaths(ctx, target, paths)
    return
  }
  if (!target) {
    ambiguous(ctx, rev ?? 'HEAD')
    return
  }
  if (mode === '--soft' && repo.merge) {
    ctx.fail(128, 'resetSoftInMerge', ['fatal: Cannot do a soft reset in the middle of a merge.'])
    return
  }

  repo.origHead = head
  if (mode !== '--soft') {
    if (mode === '--hard') resetIndexAndWorktree(ctx, target)
    else {
      repo.index = { ...commitEntries(repo, target) }
      repo.unmerged = {}
      ctx.emit({ type: 'indexChanged', paths: Object.keys(repo.index) })
    }
    repo.merge = null
  }
  setHead(ctx, target)

  const params = { hash: oneLine(ctx, target).slice(0, 7) }
  if (mode === '--hard') {
    ctx.out(`HEAD is now at ${oneLine(ctx, target)}`)
    ctx.explain('resetHard', params)
  } else if (mode === '--mixed') {
    ctx.out(...unstagedAfterReset(ctx))
    ctx.explain('resetMixed', params)
  } else {
    ctx.explain('resetSoft', params)
  }
}
