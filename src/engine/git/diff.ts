import type { Ctx } from '../context'
import { unifiedHunks } from '../diff'
import { blobHash, getBlob, shortHash, sortedNames } from '../objects'
import { commitEntries, headCommit } from '../repo'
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

export function gitDiff(ctx: Ctx, args: string[]): void {
  const repo = ctx.repo
  const staged = args.includes('--staged') || args.includes('--cached')
  const unknown = args.find((a) => a !== '--staged' && a !== '--cached')
  if (unknown) {
    ctx.fail(128, 'unsupported', [`fatal: unsupported: git diff ${unknown}`], {
      command: `git diff ${unknown}`,
    })
    return
  }

  const read = (h: Hash) => getBlob(repo, h)
  const lines: string[] = []
  if (staged) {
    const head = commitEntries(repo, headCommit(repo))
    const index = repo.index
    const added = sortedNames(Object.keys(index).filter((p) => !(p in head)))
    const deleted = sortedNames(Object.keys(head).filter((p) => !(p in index)))
    const renames = new Map<string, string>()
    for (const path of added) {
      const from = deleted.find(
        (d) => ![...renames.values()].includes(d) && head[d] === index[path],
      )
      if (from) renames.set(path, from)
    }
    const sources = new Set(renames.values())
    const paths = sortedNames(new Set([...Object.keys(head), ...Object.keys(index)]))
    for (const path of paths) {
      if (sources.has(path)) continue
      const from = renames.get(path)
      if (from) {
        lines.push(
          `diff --git a/${from} b/${path}`,
          'similarity index 100%',
          `rename from ${from}`,
          `rename to ${path}`,
        )
      } else if (head[path] !== index[path]) {
        lines.push(...fileDiff(path, head[path] ?? null, index[path] ?? null, read))
      }
    }
  } else {
    // Hash worktree content without storing it in the object database.
    const scratch: Record<Hash, string> = {}
    for (const path of sortedNames(Object.keys(repo.index))) {
      const content = ctx.state.worktree[path]
      const newHash = content === undefined ? null : blobHash(content)
      if (newHash === repo.index[path]) continue
      if (content !== undefined && newHash) scratch[newHash] = content
      lines.push(...fileDiff(path, repo.index[path], newHash, (h) => scratch[h] ?? read(h)))
    }
  }
  ctx.out(...lines)
}
