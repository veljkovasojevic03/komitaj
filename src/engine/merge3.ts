// Line-based three-way merge, modelled on git's xdiff merge (XDL_MERGE_ZEALOUS):
// changes from both sides that overlap or touch become conflicts, and each
// conflict is then narrowed to the lines where the two sides really differ.

import { diffLines, splitLines } from './diff'

type Line = ReturnType<typeof splitLines>[number]

interface Hunk {
  /** Range [start, end) in the base that this side replaces. */
  start: number
  end: number
  lines: Line[]
}

function hunks(base: Line[], side: Line[]): Hunk[] {
  const result: Hunk[] = []
  let current: Hunk | null = null
  let aPos = 0
  for (const op of diffLines(base, side)) {
    if (op.type === 'equal') {
      if (current) result.push(current)
      current = null
      aPos = op.a + 1
      continue
    }
    current ??= { start: aPos, end: aPos, lines: [] }
    if (op.type === 'delete') {
      current.end = op.a + 1
      aPos = op.a + 1
    } else {
      current.lines.push(side[op.b])
    }
  }
  if (current) result.push(current)
  return result
}

/** Apply `side` (hunks that all lie inside base[start, end)) to that base range. */
function applyRange(base: Line[], side: Hunk[], start: number, end: number): Line[] {
  const out: Line[] = []
  let pos = start
  for (const h of side) {
    out.push(...base.slice(pos, h.start), ...h.lines)
    pos = h.end
  }
  out.push(...base.slice(pos, end))
  return out
}

const sameLines = (a: Line[], b: Line[]) =>
  a.length === b.length && a.every((l, i) => l.text === b[i].text && l.newline === b[i].newline)

/**
 * `base`: lines both sides left alone (or agree on after refining);
 * `change`: a change that applies cleanly; `conflict`: both sides differ.
 */
type Chunk =
  { kind: 'base' | 'change'; lines: Line[] } | { kind: 'conflict'; ours: Line[]; theirs: Line[] }

/** Split a conflict into common runs and smaller conflicts (git's zealous refine). */
function refine(ours: Line[], theirs: Line[]): Chunk[] {
  if (ours.length === 0 || theirs.length === 0) return [{ kind: 'conflict', ours, theirs }]
  const chunks: Chunk[] = []
  let pending: { ours: Line[]; theirs: Line[] } | null = null
  for (const op of diffLines(ours, theirs)) {
    if (op.type === 'equal') {
      if (pending) chunks.push({ kind: 'conflict', ...pending })
      pending = null
      const last = chunks[chunks.length - 1]
      if (last?.kind === 'base') last.lines.push(ours[op.a])
      else chunks.push({ kind: 'base', lines: [ours[op.a]] })
    } else {
      pending ??= { ours: [], theirs: [] }
      if (op.type === 'delete') pending.ours.push(ours[op.a])
      else pending.theirs.push(theirs[op.b])
    }
  }
  if (pending) chunks.push({ kind: 'conflict', ...pending })
  return chunks
}

/**
 * Like git, fold two conflicts into one when at most 3 untouched lines separate
 * them: the combined conflict is easier to read than two tiny ones.
 */
function simplify(chunks: Chunk[]): Chunk[] {
  const out: Chunk[] = []
  for (const chunk of chunks) {
    const gap = out[out.length - 1]
    const prev = out[out.length - 2]
    if (
      chunk.kind === 'conflict' &&
      gap?.kind === 'base' &&
      gap.lines.length <= 3 &&
      prev?.kind === 'conflict'
    ) {
      out.splice(-2, 2, {
        kind: 'conflict',
        ours: [...prev.ours, ...gap.lines, ...chunk.ours],
        theirs: [...prev.theirs, ...gap.lines, ...chunk.theirs],
      })
      continue
    }
    const last = out[out.length - 1]
    if (chunk.kind === 'base' && last?.kind === 'base') last.lines.push(...chunk.lines)
    else out.push(chunk.kind === 'conflict' ? chunk : { kind: chunk.kind, lines: [...chunk.lines] })
  }
  return out
}

function render(lines: Line[]): string {
  return lines.map((l) => l.text + (l.newline ? '\n' : '')).join('')
}

/** Text of one side inside conflict markers; a missing final newline is added. */
function renderSide(lines: Line[]): string {
  return lines.map((l) => l.text + '\n').join('')
}

export interface Merge3Result {
  clean: boolean
  content: string
}

export function merge3(
  baseText: string,
  oursText: string,
  theirsText: string,
  labels: { ours: string; theirs: string },
): Merge3Result {
  const base = splitLines(baseText)
  const ours = hunks(base, splitLines(oursText))
  const theirs = hunks(base, splitLines(theirsText))

  const chunks: Chunk[] = []
  const push = (kind: 'base' | 'change', lines: Line[]) => {
    if (lines.length) chunks.push({ kind, lines })
  }

  let pos = 0
  let i = 0
  let j = 0
  while (i < ours.length || j < theirs.length) {
    const o = ours[i]
    const t = theirs[j]
    // A hunk strictly before the other side's next hunk applies cleanly.
    if (o && (!t || o.end < t.start)) {
      push('base', base.slice(pos, o.start))
      push('change', o.lines)
      pos = o.end
      i++
      continue
    }
    if (t && (!o || t.end < o.start)) {
      push('base', base.slice(pos, t.start))
      push('change', t.lines)
      pos = t.end
      j++
      continue
    }
    // Overlapping or touching hunks: grow the region until it is closed.
    let start = Math.min(o.start, t.start)
    let end = Math.max(o.end, t.end)
    const oursIn: Hunk[] = [o]
    const theirsIn: Hunk[] = [t]
    i++
    j++
    for (;;) {
      if (i < ours.length && ours[i].start <= end) {
        oursIn.push(ours[i])
        end = Math.max(end, ours[i++].end)
      } else if (j < theirs.length && theirs[j].start <= end) {
        theirsIn.push(theirs[j])
        end = Math.max(end, theirs[j++].end)
      } else break
    }
    start = Math.min(start, oursIn[0].start, theirsIn[0].start)
    push('base', base.slice(pos, start))
    const oursLines = applyRange(base, oursIn, start, end)
    const theirsLines = applyRange(base, theirsIn, start, end)
    if (sameLines(oursLines, theirsLines)) push('change', oursLines)
    else chunks.push(...refine(oursLines, theirsLines))
    pos = end
  }
  push('base', base.slice(pos))

  let clean = true
  let content = ''
  for (const chunk of simplify(chunks)) {
    if (chunk.kind !== 'conflict') {
      content += render(chunk.lines)
      continue
    }
    clean = false
    if (content !== '' && !content.endsWith('\n')) content += '\n'
    content +=
      `<<<<<<< ${labels.ours}\n` +
      renderSide(chunk.ours) +
      '=======\n' +
      renderSide(chunk.theirs) +
      `>>>>>>> ${labels.theirs}\n`
  }
  return { clean, content }
}
