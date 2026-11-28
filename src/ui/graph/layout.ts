// Transit-map layout of the commit graph. Pure: repo in, positions out.
// Time runs left to right (one column per commit); every branch owns a lane
// (one horizontal line); lane changes bend at 45° like a transit diagram.

import type { GitRepo, Hash } from '../../engine'

export const COL_WIDTH = 140
export const LANE_HEIGHT = 136
export const PAD_X = 64
export const PAD_TOP = 64
/** Lines stay level this far from a station before bending, clear of its name. */
const LEAVE = COL_WIDTH / 2

export interface GraphNode {
  hash: Hash
  col: number
  lane: number
  x: number
  y: number
  subject: string
  /** Merge commits are drawn as interchanges. */
  merge: boolean
  /** Not reachable from any branch or HEAD: drawn as an abandoned line. */
  ghost: boolean
}

export interface GraphEdge {
  id: string
  /** Lane whose colour the edge takes. */
  lane: number
  d: string
  ghost: boolean
}

export interface GraphLabel {
  branch: string
  hash: Hash
  lane: number
  /** Position among labels stacked on the same commit (0 = closest). */
  stack: number
  current: boolean
  /** A remote-tracking branch such as `origin/main` (what the player last saw on the server). */
  remote: boolean
}

export interface PendingMerge {
  x: number
  y: number
  /** Dashed lines from HEAD and from MERGE_HEAD into the future interchange. */
  edges: { id: string; lane: number; d: string }[]
}

export interface GraphLayout {
  nodes: GraphNode[]
  edges: GraphEdge[]
  labels: GraphLabel[]
  head: { hash: Hash | null; branch: string | null; detached: boolean }
  /** The current branch has no commits yet. */
  unborn: boolean
  /** A conflicted merge waiting for `git commit`: where its interchange will appear. */
  pending: PendingMerge | null
  width: number
  height: number
  laneCount: number
}

const commitOf = (repo: GitRepo, h: Hash) => {
  const obj = repo.objects[h]
  if (obj?.type !== 'commit') throw new Error(`not a commit: ${h}`)
  return obj
}

function reachableFrom(repo: GitRepo, starts: Hash[]): Set<Hash> {
  const seen = new Set<Hash>()
  const stack = [...starts]
  while (stack.length) {
    const h = stack.pop()!
    if (seen.has(h)) continue
    seen.add(h)
    stack.push(...commitOf(repo, h).parents)
  }
  return seen
}

/** Parents before children; ties broken by commit time, then creation order. */
function topoOrder(repo: GitRepo, hashes: Hash[]): Hash[] {
  const creation = new Map(Object.keys(repo.objects).map((h, i) => [h, i]))
  const set = new Set(hashes)
  const pending = new Map(
    hashes.map((h) => [h, commitOf(repo, h).parents.filter((p) => set.has(p)).length]),
  )
  const children = new Map<Hash, Hash[]>()
  for (const h of hashes) {
    for (const p of commitOf(repo, h).parents) {
      if (set.has(p)) children.set(p, [...(children.get(p) ?? []), h])
    }
  }
  const key = (h: Hash) => {
    const c = commitOf(repo, h)
    return [c.committerTime, c.authorTime, creation.get(h) ?? 0]
  }
  const before = (a: Hash, b: Hash) => {
    const [ka, kb] = [key(a), key(b)]
    for (let i = 0; i < ka.length; i++) if (ka[i] !== kb[i]) return ka[i] - kb[i]
    return 0
  }
  const ready = hashes.filter((h) => pending.get(h) === 0)
  const order: Hash[] = []
  while (ready.length) {
    ready.sort(before)
    const h = ready.shift()!
    order.push(h)
    for (const child of children.get(h) ?? []) {
      const left = pending.get(child)! - 1
      pending.set(child, left)
      if (left === 0) ready.push(child)
    }
  }
  return order
}

/** Polyline through `points` with softly rounded corners, like a transit diagram. */
function roundedPath(points: [number, number][], radius = 18): string {
  const clean = points.filter(
    (p, i) => i === 0 || p[0] !== points[i - 1][0] || p[1] !== points[i - 1][1],
  )
  let d = `M${clean[0][0]} ${clean[0][1]}`
  for (let i = 1; i < clean.length; i++) {
    const [x, y] = clean[i]
    const next = clean[i + 1]
    if (!next) {
      d += ` L${x} ${y}`
      break
    }
    const [px, py] = clean[i - 1]
    const lenIn = Math.hypot(x - px, y - py)
    const lenOut = Math.hypot(next[0] - x, next[1] - y)
    const r = Math.min(radius, lenIn / 2, lenOut / 2)
    const ax = x - ((x - px) / lenIn) * r
    const ay = y - ((y - py) / lenIn) * r
    const bx = x + ((next[0] - x) / lenOut) * r
    const by = y + ((next[1] - y) / lenOut) * r
    d += ` L${ax} ${ay} Q${x} ${y} ${bx} ${by}`
  }
  return d
}

export function layoutGraph(repo: GitRepo | null): GraphLayout {
  const empty: GraphLayout = {
    nodes: [],
    edges: [],
    labels: [],
    head: { hash: null, branch: null, detached: false },
    unborn: false,
    pending: null,
    width: PAD_X * 2,
    height: PAD_TOP * 2,
    laneCount: 0,
  }
  if (!repo) return empty

  const headHash =
    repo.head.kind === 'detached' ? repo.head.hash : (repo.branches[repo.head.name] ?? null)
  const headBranch = repo.head.kind === 'branch' ? repo.head.name : null
  const remotes = Object.keys(repo.remoteBranches).sort()
  const tips = [
    ...Object.values(repo.branches),
    ...remotes.map((r) => repo.remoteBranches[r]),
    ...(headHash ? [headHash] : []),
  ]
  if (repo.merge) tips.push(repo.merge.head)
  const live = reachableFrom(repo, tips)
  const allCommits = Object.keys(repo.objects).filter((h) => repo.objects[h].type === 'commit')
  const order = topoOrder(repo, allCommits)
  const col = new Map(order.map((h, i) => [h, i]))

  // Lanes: main first, then branches by where they start, then leftovers.
  const lane = new Map<Hash, number>()
  let nextLane = 0
  /** Give `tip` and its first-parent line a lane: a new one, or `into` to extend a line. */
  const claim = (tip: Hash, into?: number) => {
    let h: Hash | undefined = tip
    let claimed = false
    while (h && !lane.has(h)) {
      lane.set(h, into ?? nextLane)
      claimed = true
      h = commitOf(repo, h).parents[0]
    }
    if (claimed && into === undefined) nextLane++
  }
  const mainName = ['main', 'master'].find((b) => b in repo.branches)
  const others = Object.keys(repo.branches)
    .filter((b) => b !== mainName)
    .sort((a, b) => col.get(repo.branches[a])! - col.get(repo.branches[b])! || (a < b ? -1 : 1))
  for (const b of [...(mainName ? [mainName] : []), ...others]) claim(repo.branches[b])
  if (headHash) claim(headHash)
  // origin/x ahead of x (after a fetch) continues x's line; otherwise it gets its own.
  for (const r of remotes) {
    const tip = repo.remoteBranches[r]
    const local = repo.branches[r.slice(r.indexOf('/') + 1)]
    const continues = local !== undefined && reachableFrom(repo, [tip]).has(local)
    claim(tip, continues ? lane.get(local) : undefined)
  }
  for (const h of [...order].reverse()) if (live.has(h)) claim(h)
  for (const h of [...order].reverse()) claim(h)

  const nodes: GraphNode[] = order.map((h) => {
    const c = commitOf(repo, h)
    const l = lane.get(h)!
    return {
      hash: h,
      col: col.get(h)!,
      lane: l,
      x: PAD_X + col.get(h)! * COL_WIDTH,
      y: PAD_TOP + l * LANE_HEIGHT,
      subject: c.message.split('\n')[0],
      merge: c.parents.length > 1,
      ghost: !live.has(h),
    }
  })
  const byHash = new Map(nodes.map((n) => [n.hash, n]))

  const edges: GraphEdge[] = []
  for (const child of nodes) {
    commitOf(repo, child.hash).parents.forEach((p, i) => {
      const parent = byHash.get(p)
      if (!parent) return
      const dy = child.y - parent.y
      let points: [number, number][]
      let edgeLane: number
      if (dy === 0) {
        points = [
          [parent.x, parent.y],
          [child.x, child.y],
        ]
        edgeLane = child.lane
      } else {
        // Lane changes happen in the gap halfway between two columns, where no
        // station name sits: a branch turns off right after its parent, a merged
        // line turns in right before the interchange.
        // Lines turning in the same gap are offset by lane so they never overlap.
        const lineLane = i === 0 ? child.lane : parent.lane
        const offset = ((lineLane % 3) - 1) * 12
        const turnX = (i === 0 ? parent.x + LEAVE : child.x - LEAVE) + offset
        points = [
          [parent.x, parent.y],
          [turnX, parent.y],
          [turnX, child.y],
          [child.x, child.y],
        ]
        edgeLane = i === 0 ? child.lane : parent.lane
      }
      edges.push({
        id: `${p}-${child.hash}`,
        lane: edgeLane,
        d: roundedPath(points, 28),
        ghost: child.ghost || parent.ghost,
      })
    })
  }

  const labels: GraphLabel[] = []
  const stackCount = new Map<Hash, number>()
  const branchNames = Object.keys(repo.branches).sort((a, b) =>
    a === headBranch ? -1 : b === headBranch ? 1 : a < b ? -1 : 1,
  )
  for (const branch of branchNames) {
    const hash = repo.branches[branch]
    const stack = stackCount.get(hash) ?? 0
    stackCount.set(hash, stack + 1)
    labels.push({
      branch,
      hash,
      lane: lane.get(hash)!,
      stack,
      current: branch === headBranch,
      remote: false,
    })
  }
  for (const branch of remotes) {
    const hash = repo.remoteBranches[branch]
    const stack = stackCount.get(hash) ?? 0
    stackCount.set(hash, stack + 1)
    labels.push({ branch, hash, lane: lane.get(hash)!, stack, current: false, remote: true })
  }

  // A merge in progress gets one extra column for its future interchange.
  let pending: PendingMerge | null = null
  const ours = headHash ? byHash.get(headHash) : undefined
  const theirs = repo.merge ? byHash.get(repo.merge.head) : undefined
  if (ours && theirs) {
    const x = PAD_X + order.length * COL_WIDTH
    const y = ours.y
    const turnX = x - LEAVE + ((theirs.lane % 3) - 1) * 12
    pending = {
      x,
      y,
      edges: [
        {
          id: 'pending-ours',
          lane: ours.lane,
          d: roundedPath(
            [
              [ours.x, y],
              [x, y],
            ],
            28,
          ),
        },
        {
          id: 'pending-theirs',
          lane: theirs.lane,
          d: roundedPath(
            [
              [theirs.x, theirs.y],
              [turnX, theirs.y],
              [turnX, y],
              [x, y],
            ],
            28,
          ),
        },
      ],
    }
  }

  const laneCount = Math.max(nextLane, 1)
  return {
    nodes,
    edges,
    labels,
    head: { hash: headHash, branch: headBranch, detached: repo.head.kind === 'detached' },
    unborn: headHash === null,
    pending,
    width: PAD_X * 2 + Math.max(order.length - (pending ? 0 : 1), 0) * COL_WIDTH,
    height: PAD_TOP * 2 + (laneCount - 1) * LANE_HEIGHT,
    laneCount,
  }
}
