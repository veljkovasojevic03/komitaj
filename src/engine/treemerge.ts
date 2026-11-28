// Three-way merge of two flat trees against their merge base, like git's "ort"
// strategy for the cases Komitaj supports (content, add/add, modify/delete).

import { merge3 } from './merge3'
import { getBlob, sortedNames, writeBlob } from './objects'
import type { Hash, ObjectStore, UnmergedEntry } from './types'

export interface TreeMergeResult {
  /** Resolved index entries (stage 0) for the merged tree. */
  entries: Record<string, Hash>
  unmerged: Record<string, UnmergedEntry>
  /** New working tree content for every path that differs from `ours` (null = delete). */
  worktree: Record<string, string | null>
  /** "Auto-merging" / "CONFLICT" lines, in git's order. */
  messages: string[]
}

export function mergeTrees(
  repo: ObjectStore,
  base: Record<string, Hash>,
  ours: Record<string, Hash>,
  theirs: Record<string, Hash>,
  labels: { ours: string; theirs: string },
): TreeMergeResult {
  const result: TreeMergeResult = { entries: {}, unmerged: {}, worktree: {}, messages: [] }
  const read = (h: Hash | undefined) => (h ? getBlob(repo, h) : '')
  const paths = sortedNames(
    new Set([...Object.keys(base), ...Object.keys(ours), ...Object.keys(theirs)]),
  )

  for (const path of paths) {
    const b = base[path]
    const o = ours[path]
    const t = theirs[path]
    const take = (h: Hash | undefined) => {
      if (h) result.entries[path] = h
      if (h !== o) result.worktree[path] = h ? read(h) : null
    }

    if (o === t) take(o)
    else if (b === o) take(t)
    else if (b === t) take(o)
    else if (o && t) {
      result.messages.push(`Auto-merging ${path}`)
      const merged = merge3(read(b), read(o), read(t), labels)
      if (merged.clean) {
        take(writeBlob(repo, merged.content))
      } else {
        const kind = b ? 'content' : 'add/add'
        result.messages.push(`CONFLICT (${kind}): Merge conflict in ${path}`)
        result.unmerged[path] = { base: b, ours: o, theirs: t }
        result.worktree[path] = merged.content
      }
    } else {
      // One side deleted the file, the other modified it: keep the modified version.
      const [deletedIn, keptIn] = o ? [labels.theirs, labels.ours] : [labels.ours, labels.theirs]
      result.messages.push(
        `CONFLICT (modify/delete): ${path} deleted in ${deletedIn} and modified in ${keptIn}.  Version ${keptIn} of ${path} left in tree.`,
      )
      result.unmerged[path] = { base: b, ours: o, theirs: t }
      if (!o) result.worktree[path] = read(t)
    }
  }
  return result
}

export function isCleanMerge(result: TreeMergeResult): boolean {
  return Object.keys(result.unmerged).length === 0
}
