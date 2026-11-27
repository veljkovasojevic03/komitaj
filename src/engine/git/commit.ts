import type { Ctx } from '../context'
import { countChanges } from '../diff'
import {
  getBlob,
  getCommit,
  shortHash,
  sortedNames,
  writeBlob,
  writeCommit,
  writeTree,
} from '../objects'
import { commitEntries, computeStatus, headCommit } from '../repo'
import type { GitRepo, Hash } from '../types'
import { longStatus } from './status'

interface CommitArgs {
  messages: string[]
  all: boolean
}

function parseArgs(args: string[]): CommitArgs | { error: string } {
  const result: CommitArgs = { messages: [], all: false }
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

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Summary lines git prints after a commit: diffstat line plus create/delete/rename lines. */
export function commitSummary(repo: GitRepo, from: Record<string, Hash>, to: Record<string, Hash>) {
  const added = sortedNames(Object.keys(to).filter((p) => !(p in from)))
  const deleted = sortedNames(Object.keys(from).filter((p) => !(p in to)))
  const modified = sortedNames(Object.keys(to).filter((p) => p in from && from[p] !== to[p]))

  const renames = new Map<string, string>()
  for (const path of added) {
    const source = deleted.find((d) => ![...renames.values()].includes(d) && from[d] === to[path])
    if (source) renames.set(path, source)
  }
  const renamedSources = new Set(renames.values())

  let files = 0
  let insertions = 0
  let deletions = 0
  const modeLines: { key: string; text: string }[] = []
  const tally = (oldContent: string, newContent: string) => {
    const c = countChanges(oldContent, newContent)
    files++
    insertions += c.insertions
    deletions += c.deletions
  }
  for (const path of added) {
    const source = renames.get(path)
    if (source) {
      files++
      modeLines.push({ key: path, text: ` rename ${source} => ${path} (100%)` })
    } else {
      tally('', getBlob(repo, to[path]))
      modeLines.push({ key: path, text: ` create mode 100644 ${path}` })
    }
  }
  for (const path of deleted) {
    if (renamedSources.has(path)) continue
    tally(getBlob(repo, from[path]), '')
    modeLines.push({ key: path, text: ` delete mode 100644 ${path}` })
  }
  for (const path of modified) tally(getBlob(repo, from[path]), getBlob(repo, to[path]))

  const parts = [` ${plural(files, 'file changed', 'files changed')}`]
  if (insertions || !deletions) parts.push(plural(insertions, 'insertion(+)', 'insertions(+)'))
  if (deletions || !insertions) parts.push(plural(deletions, 'deletion(-)', 'deletions(-)'))
  const stat = parts.join(', ')
  const sortedModes = modeLines.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
  return [stat, ...sortedModes.map((m) => m.text)]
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

  if (parsed.all) {
    for (const path of Object.keys(repo.index)) {
      if (path in ctx.state.worktree) repo.index[path] = writeBlob(repo, ctx.state.worktree[path])
      else delete repo.index[path]
    }
  }

  const parent = headCommit(repo)
  const parentEntries = commitEntries(repo, parent)
  const tree = writeTree(repo, repo.index)
  const parentTree = parent ? getCommit(repo, parent).tree : null
  const unchanged = parent ? tree === parentTree : Object.keys(repo.index).length === 0

  if (unchanged) {
    ctx.out(...longStatus(repo, computeStatus(ctx.state, repo), true))
    ctx.exitCode = 1
    ctx.explain('commitNothing')
    return
  }

  if (parsed.messages.length === 0) {
    ctx.exitCode = 1
    ctx.explain('commitNeedsMessage')
    return
  }
  const message = cleanupMessage(parsed.messages.join('\n\n'))
  if (message === '') {
    ctx.fail(1, 'commitEmptyMessage', ['Aborting commit due to empty commit message.'])
    return
  }

  const parents = parent ? [parent] : []
  const hash = writeCommit(
    repo,
    { tree, parents, message, timestamp: ctx.state.clock },
    ctx.state.identity,
  )
  ctx.state.clock += ctx.state.clockStep

  const branch = repo.head.kind === 'branch' ? repo.head.name : null
  if (repo.head.kind === 'branch') repo.branches[repo.head.name] = hash
  else repo.head = { kind: 'detached', hash }

  const where = branch ? `${branch}${parent ? '' : ' (root-commit)'}` : 'detached HEAD'
  ctx.out(
    `[${where} ${shortHash(hash)}] ${message.split('\n')[0]}`,
    ...commitSummary(repo, parentEntries, repo.index),
  )
  ctx.emit({ type: 'commitCreated', hash, parents, branch })
  ctx.explain('commitDone', { hash: shortHash(hash), branch: branch ?? 'HEAD' })
}
