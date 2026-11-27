// Tree-to-tree changes and git's diffstat output (" a.txt | 2 +-", summary line,
// create/delete/rename mode lines).

import { countChanges } from './diff'
import { compareNames, getBlob, sortedNames } from './objects'
import type { GitRepo, Hash } from './types'

export type FileChange =
  | { kind: 'A' | 'D' | 'M'; path: string; insertions: number; deletions: number }
  | { kind: 'R'; path: string; from: string; insertions: 0; deletions: 0 }

/** Pair deleted and added paths with identical content (git's exact renames). */
export function pairRenames(
  from: Record<string, Hash>,
  to: Record<string, Hash>,
): Map<string, string> {
  const added = sortedNames(Object.keys(to).filter((p) => !(p in from)))
  const deleted = sortedNames(Object.keys(from).filter((p) => !(p in to)))
  const renames = new Map<string, string>()
  const used = new Set<string>()
  for (const path of added) {
    const source = deleted.find((d) => !used.has(d) && from[d] === to[path])
    if (source) {
      renames.set(path, source)
      used.add(source)
    }
  }
  return renames
}

export function treeChanges(
  repo: GitRepo,
  from: Record<string, Hash>,
  to: Record<string, Hash>,
): FileChange[] {
  const renames = pairRenames(from, to)
  const sources = new Set(renames.values())
  const read = (h: Hash | undefined) => (h ? getBlob(repo, h) : '')
  const changes: FileChange[] = []
  for (const path of sortedNames(new Set([...Object.keys(from), ...Object.keys(to)]))) {
    if (from[path] === to[path] || sources.has(path)) continue
    const source = renames.get(path)
    if (source) {
      changes.push({ kind: 'R', path, from: source, insertions: 0, deletions: 0 })
      continue
    }
    const kind = !(path in from) ? 'A' : !(path in to) ? 'D' : 'M'
    changes.push({ kind, path, ...countChanges(read(from[path]), read(to[path])) })
  }
  return changes.sort((a, b) => compareNames(a.path, b.path))
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

function summaryLine(changes: FileChange[]): string {
  const insertions = changes.reduce((n, c) => n + c.insertions, 0)
  const deletions = changes.reduce((n, c) => n + c.deletions, 0)
  const parts = [` ${plural(changes.length, 'file changed', 'files changed')}`]
  if (insertions || !deletions) parts.push(plural(insertions, 'insertion(+)', 'insertions(+)'))
  if (deletions || !insertions) parts.push(plural(deletions, 'deletion(-)', 'deletions(-)'))
  return parts.join(', ')
}

function modeLines(changes: FileChange[]): string[] {
  return changes.flatMap((c) => {
    if (c.kind === 'A') return [` create mode 100644 ${c.path}`]
    if (c.kind === 'D') return [` delete mode 100644 ${c.path}`]
    if (c.kind === 'R') return [` rename ${c.from} => ${c.path} (100%)`]
    return []
  })
}

const TERMINAL_WIDTH = 80
const MAX_GRAPH_WIDTH = 40

/** Per-file lines like " a.txt | 2 +-", scaled like git when changes are large. */
function fileStatLines(changes: FileChange[]): string[] {
  const names = changes.map((c) => (c.kind === 'R' ? `${c.from} => ${c.path}` : c.path))
  const totals = changes.map((c) => c.insertions + c.deletions)
  const nameWidth = Math.max(...names.map((n) => n.length))
  const maxChange = Math.max(...totals)
  const numberWidth = String(maxChange).length
  const graphWidth = Math.min(MAX_GRAPH_WIDTH, TERMINAL_WIDTH - nameWidth - numberWidth - 6)
  const scale = (n: number) =>
    maxChange > graphWidth && n > 0 ? 1 + Math.floor((n * (graphWidth - 1)) / maxChange) : n

  return changes.map((c, i) => {
    const count = String(totals[i]).padStart(numberWidth)
    let plus = scale(c.insertions)
    let minus = scale(c.deletions)
    if (maxChange > graphWidth) {
      const total = scale(totals[i])
      if (plus + minus > total) {
        if (plus > minus) plus = total - minus
        else minus = total - plus
      }
    }
    const graph = '+'.repeat(plus) + '-'.repeat(minus)
    return ` ${names[i].padEnd(nameWidth)} | ${count}${graph ? ` ${graph}` : ''}`
  })
}

/** Lines printed after a commit (`withFiles` = false) or a merge (`withFiles` = true). */
export function diffstat(changes: FileChange[], withFiles: boolean): string[] {
  if (changes.length === 0) return []
  return [...(withFiles ? fileStatLines(changes) : []), summaryLine(changes), ...modeLines(changes)]
}
