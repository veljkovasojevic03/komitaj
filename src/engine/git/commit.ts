import type { Ctx } from '../context'
import { getCommit, shortHash, sortedNames, writeBlob, writeTree } from '../objects'
import { commitEntries, computeStatus, currentBranch, headCommit } from '../repo'
import { diffstat, treeChanges } from '../stat'
import { createCommit, setHead, tickClock, UNMERGED_HINT } from './shared'
import { longStatus } from './status'

interface CommitArgs {
  messages: string[]
  all: boolean
  /** Pathspecs; usually the rest of an unquoted message (`-m Prva verzija`). */
  paths: string[]
}

function parseArgs(args: string[]): CommitArgs | { error: string } {
  const result: CommitArgs = { messages: [], all: false, paths: [] }
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '-a' || arg === '--all') result.all = true
    else if (arg === '-m' || arg === '--message') {
      if (i + 1 >= args.length) return { error: `error: switch \`m' requires a value` }
      result.messages.push(args[++i])
    } else if (arg.startsWith('--message=')) result.messages.push(arg.slice(10))
    else if (arg === '-am') {
      result.all = true
      if (i + 1 >= args.length) return { error: `error: switch \`m' requires a value` }
      result.messages.push(args[++i])
    } else if (arg.startsWith('-m')) result.messages.push(arg.slice(2))
    else if (!arg.startsWith('-')) result.paths.push(arg)
    else return { error: arg }
  }
  return result
}

/** git's "whitespace" cleanup: trim line ends, drop blank lines at the edges, squash runs. */
export function cleanupMessage(raw: string): string {
  const lines = raw.split('\n').map((l) => l.replace(/\s+$/, ''))
  const out: string[] = []
  for (const line of lines) {
    if (line === '' && (out.length === 0 || out[out.length - 1] === '')) continue
    out.push(line)
  }
  while (out.length && out[out.length - 1] === '') out.pop()
  return out.length ? out.join('\n') + '\n' : ''
}

export function gitCommit(ctx: Ctx, args: string[]): void {
  const repo = ctx.repo
  const parsed = parseArgs(args)
  if ('error' in parsed) {
    ctx.fail(
      129,
      'unsupported',
      [
        parsed.error.startsWith('error:')
          ? parsed.error
          : `error: unknown option \`${parsed.error.replace(/^-+/, '')}'`,
      ],
      { command: `git commit ${parsed.error}` },
    )
    return
  }

  if (parsed.paths.length) {
    // An unquoted message: git reads the extra words as file names.
    const message = [parsed.messages[parsed.messages.length - 1], ...parsed.paths].join(' ')
    const code = parsed.messages.length ? 'commitUnquoted' : 'unsupported'
    const params = { message, command: 'git commit <fajl>' }
    if (parsed.all) {
      ctx.fail(
        128,
        code,
        [`fatal: paths '${parsed.paths[0]} ...' with -a does not make sense`],
        params,
      )
      return
    }
    const known = new Set([
      ...Object.keys(repo.index),
      ...Object.keys(commitEntries(repo, headCommit(repo))),
    ])
    const unmatched = parsed.paths.filter((p) => !known.has(p))
    if (unmatched.length) {
      ctx.fail(
        1,
        code,
        unmatched.map((p) => `error: pathspec '${p}' did not match any file(s) known to git`),
        params,
      )
    } else {
      // Committing only some paths is not part of the game.
      ctx.fail(1, 'unsupported', [], params)
    }
    return
  }

  const unmerged = sortedNames(Object.keys(repo.unmerged))
  if (unmerged.length) {
    ctx.out(...unmerged.map((p) => `U\t${p}`))
    ctx.fail(
      128,
      'commitUnmerged',
      ['error: Committing is not possible because you have unmerged files.', ...UNMERGED_HINT],
      { files: unmerged.join(', ') },
    )
    return
  }

  if (parsed.all) {
    for (const path of Object.keys(repo.index)) {
      if (path in ctx.state.worktree) repo.index[path] = writeBlob(repo, ctx.state.worktree[path])
      else delete repo.index[path]
    }
  }

  const parent = headCommit(repo)
  const merging = repo.merge
  const tree = writeTree(repo, repo.index)
  const parentTree = parent ? getCommit(repo, parent).tree : null
  const unchanged = parent ? tree === parentTree : Object.keys(repo.index).length === 0

  // A merge commit may record an unchanged tree; any other commit needs changes.
  if (unchanged && !merging) {
    ctx.out(...longStatus(repo, computeStatus(ctx.state, repo), true))
    ctx.exitCode = 1
    ctx.explain('commitNothing')
    return
  }

  // During a merge, `git commit` without -m takes the prepared merge message.
  if (parsed.messages.length === 0 && !merging) {
    ctx.exitCode = 1
    ctx.explain('commitNeedsMessage')
    return
  }
  const message = cleanupMessage(
    parsed.messages.length ? parsed.messages.join('\n\n') : merging!.message,
  )
  if (message === '') {
    ctx.fail(1, 'commitEmptyMessage', ['Aborting commit due to empty commit message.'])
    return
  }

  const parents = [...(parent ? [parent] : []), ...(merging ? [merging.head] : [])]
  const hash = createCommit(ctx, tree, parents, message)
  tickClock(ctx)
  const branch = currentBranch(repo)
  setHead(ctx, hash)
  repo.merge = null

  const where = branch ? `${branch}${parent ? '' : ' (root-commit)'}` : 'detached HEAD'
  ctx.out(`[${where} ${shortHash(hash)}] ${message.split('\n')[0]}`)
  // git prints no diffstat for merge commits.
  if (!merging)
    ctx.out(...diffstat(treeChanges(repo, commitEntries(repo, parent), repo.index), false))
  ctx.emit({ type: 'commitCreated', hash, parents, branch })
  ctx.explain(merging ? 'mergeConcluded' : 'commitDone', {
    hash: shortHash(hash),
    branch: branch ?? 'HEAD',
  })
}
