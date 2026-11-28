import type { Ctx } from '../context'
import { unifiedHunks } from '../diff'
import { blobHash, getBlob, shortHash, sortedNames } from '../objects'
import { commitEntries, headCommit, resolveRevision } from '../repo'
import type { Hash } from '../types'

const NULL_HASH = '0000000'

function fileDiff(
  path: string,
  oldHash: Hash | null,
  newHash: Hash | null,
  read: (h: Hash) => string,
) {
  const oldContent = oldHash ? read(oldHash) : ''
  const newContent = newHash ? read(newHash) : ''
  const lines = [`diff --git a/${path} b/${path}`]
  const hunks = unifiedHunks(oldContent, newContent)
  if (!oldHash) {
    lines.push('new file mode 100644', `index ${NULL_HASH}..${shortHash(newHash!)}`)
  } else if (!newHash) {
    lines.push('deleted file mode 100644', `index ${shortHash(oldHash)}..${NULL_HASH}`)
  } else {
    lines.push(`index ${shortHash(oldHash)}..${shortHash(newHash)} 100644`)
  }
  if (hunks.length) {
    lines.push(
      oldHash ? `--- a/${path}` : '--- /dev/null',
      newHash ? `+++ b/${path}` : '+++ /dev/null',
    )
    lines.push(...hunks)
  }
  return lines
}

/** Diff of two snapshots (path -> blob), with exact renames like `git diff --staged`. */
function treeDiff(
  from: Record<string, Hash>,
  to: Record<string, Hash>,
  read: (h: Hash) => string,
): string[] {
  const lines: string[] = []
  const added = sortedNames(Object.keys(to).filter((p) => !(p in from)))
  const deleted = sortedNames(Object.keys(from).filter((p) => !(p in to)))
  const renames = new Map<string, string>()
  for (const path of added) {
    const source = deleted.find((d) => ![...renames.values()].includes(d) && from[d] === to[path])
    if (source) renames.set(path, source)
  }
  const sources = new Set(renames.values())
  for (const path of sortedNames(new Set([...Object.keys(from), ...Object.keys(to)]))) {
    if (sources.has(path)) continue
    const source = renames.get(path)
    if (source) {
      lines.push(
        `diff --git a/${source} b/${path}`,
        'similarity index 100%',
        `rename from ${source}`,
        `rename to ${path}`,
      )
    } else if (from[path] !== to[path]) {
      lines.push(...fileDiff(path, from[path] ?? null, to[path] ?? null, read))
    }
  }
  return lines
}

export function gitDiff(ctx: Ctx, args: string[]): void {
  const repo = ctx.repo
  const staged = args.includes('--staged') || args.includes('--cached')
  const revs = args.filter((a) => !a.startsWith('-')).flatMap((a) => a.split('..'))
  const unknown = args.find((a) => a.startsWith('-') && a !== '--staged' && a !== '--cached')
  const read = (h: Hash) => getBlob(repo, h)
  if (!unknown && !staged && revs.length === 2) {
    // Two commits: compare their snapshots.
    const [a, b] = revs.map((r) => (r === '' ? 'HEAD' : r)).map((r) => resolveRevision(repo, r))
    if (a && b) {
      ctx.out(...treeDiff(commitEntries(repo, a), commitEntries(repo, b), read))
      return
    }
  }
  if (unknown || revs.length) {
    const shown = unknown ?? revs.join(' ')
    ctx.fail(128, 'unsupported', [`fatal: unsupported: git diff ${shown}`], {
      command: `git diff ${shown}`,
    })
    return
  }

  if (staged) {
    ctx.out(...treeDiff(commitEntries(repo, headCommit(repo)), repo.index, read))
    return
  }
  // Hash worktree content without storing it in the object database.
  const lines: string[] = []
  const scratch: Record<Hash, string> = {}
  for (const path of sortedNames(Object.keys(repo.index))) {
    const content = ctx.state.worktree[path]
    const newHash = content === undefined ? null : blobHash(content)
    if (newHash === repo.index[path]) continue
    if (content !== undefined && newHash) scratch[newHash] = content
    lines.push(...fileDiff(path, repo.index[path], newHash, (h) => scratch[h] ?? read(h)))
  }
  ctx.out(...lines)
}
