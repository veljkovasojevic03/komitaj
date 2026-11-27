// Line-based Myers diff, unified diff hunks and insertion/deletion counts.

interface Line {
  text: string
  /** False only for a last line without a trailing newline. */
  newline: boolean
}

export type DiffOp =
  | { type: 'equal'; a: number; b: number }
  | { type: 'delete'; a: number }
  | { type: 'insert'; b: number }

export function splitLines(content: string): Line[] {
  if (content === '') return []
  const parts = content.split('\n')
  const last = parts.pop()!
  const lines = parts.map((text) => ({ text, newline: true }))
  if (last !== '') lines.push({ text: last, newline: false })
  return lines
}

const same = (x: Line, y: Line) => x.text === y.text && x.newline === y.newline

/** Shortest edit script between two line lists (Myers, O(ND)). */
export function diffLines(a: Line[], b: Line[]): DiffOp[] {
  const n = a.length
  const m = b.length
  const max = n + m
  const v = new Map<number, number>([[1, 0]])
  const trace: Map<number, number>[] = []

  outer: for (let d = 0; d <= max; d++) {
    trace.push(new Map(v))
    for (let k = -d; k <= d; k += 2) {
      const down = k === -d || (k !== d && v.get(k - 1)! < v.get(k + 1)!)
      let x = down ? v.get(k + 1)! : v.get(k - 1)! + 1
      let y = x - k
      while (x < n && y < m && same(a[x], b[y])) {
        x++
        y++
      }
      v.set(k, x)
      if (x >= n && y >= m) break outer
    }
  }

  const ops: DiffOp[] = []
  let x = n
  let y = m
  for (let d = trace.length - 1; d >= 0; d--) {
    const vd = trace[d]
    const k = x - y
    const down = k === -d || (k !== d && vd.get(k - 1)! < vd.get(k + 1)!)
    const prevK = down ? k + 1 : k - 1
    const prevX = vd.get(prevK) ?? 0
    const prevY = prevX - prevK
    while (x > prevX && y > prevY) {
      x--
      y--
      ops.push({ type: 'equal', a: x, b: y })
    }
    if (d > 0) {
      if (down) ops.push({ type: 'insert', b: --y })
      else ops.push({ type: 'delete', a: --x })
    }
  }
  ops.reverse()

  // Like git, show all deletions of a changed block before its insertions.
  const result: DiffOp[] = []
  for (let i = 0; i < ops.length;) {
    if (ops[i].type === 'equal') {
      result.push(ops[i++])
      continue
    }
    const dels: DiffOp[] = []
    const ins: DiffOp[] = []
    while (i < ops.length && ops[i].type !== 'equal') {
      ;(ops[i].type === 'delete' ? dels : ins).push(ops[i])
      i++
    }
    result.push(...dels, ...ins)
  }
  return result
}

export function countChanges(oldContent: string, newContent: string) {
  let insertions = 0
  let deletions = 0
  for (const op of diffLines(splitLines(oldContent), splitLines(newContent))) {
    if (op.type === 'insert') insertions++
    else if (op.type === 'delete') deletions++
  }
  return { insertions, deletions }
}

const CONTEXT = 3

function range(start: number, count: number): string {
  // Git prints the line before the hunk when the range is empty, and omits ",1".
  if (count === 0) return `${start},0`
  return count === 1 ? `${start + 1}` : `${start + 1},${count}`
}

/** Unified diff hunks (without file headers), one string per output line. */
export function unifiedHunks(oldContent: string, newContent: string): string[] {
  const a = splitLines(oldContent)
  const b = splitLines(newContent)
  const ops = diffLines(a, b)
  const changes = ops.flatMap((op, i) => (op.type === 'equal' ? [] : [i]))
  if (changes.length === 0) return []

  // Group changes whose surrounding context would overlap or touch.
  const groups: [number, number][] = []
  for (const i of changes) {
    const last = groups[groups.length - 1]
    if (last && i - last[1] - 1 <= CONTEXT * 2) last[1] = i
    else groups.push([i, i])
  }

  const out: string[] = []
  for (const [first, lastChange] of groups) {
    const start = Math.max(0, first - CONTEXT)
    const end = Math.min(ops.length - 1, lastChange + CONTEXT)
    const slice = ops.slice(start, end + 1)
    const aStart = firstIndex(ops, start, 'a')
    const bStart = firstIndex(ops, start, 'b')
    const aCount = slice.filter((op) => op.type !== 'insert').length
    const bCount = slice.filter((op) => op.type !== 'delete').length
    out.push(`@@ -${range(aStart, aCount)} +${range(bStart, bCount)} @@`)
    for (const op of slice) {
      const line = op.type === 'insert' ? b[op.b] : a[op.a]
      const prefix = op.type === 'equal' ? ' ' : op.type === 'insert' ? '+' : '-'
      out.push(prefix + line.text)
      if (!line.newline) out.push('\\ No newline at end of file')
    }
  }
  return out
}

/** Number of lines of side `side` that come before ops[index]. */
function firstIndex(ops: DiffOp[], index: number, side: 'a' | 'b'): number {
  let count = 0
  for (let i = 0; i < index; i++) {
    const op = ops[i]
    if (op.type === 'equal' || (side === 'a' ? op.type === 'delete' : op.type === 'insert')) count++
  }
  return count
}
