// Goal matching: compares the structure of two repositories, never commit
// hashes (players write their own messages, so their hashes always differ).

import {
  addServerRepo,
  createRepo,
  getCommit,
  headCommit,
  parseCommand,
  run,
  runAs,
  type CommandResult,
  type EngineEvent,
  type GitObject,
  type Hash,
  type Identity,
  type RepoState,
} from '../engine'
import type { GoalSpec, Level, SetupStep } from './types'

export type GoalAspect =
  | 'repo'
  | 'graph'
  | 'branches'
  | 'head'
  | 'index'
  | 'worktree'
  | 'used'
  | 'resolved'
  | 'remoteBranches'
  | 'server'
  | 'upstreams'

/**
 * Gives every commit a canonical id from its shape: its parents' ids in order
 * (plus its snapshot when asked). Two commits get the same id when their whole
 * history looks the same. One table is shared by both repos being compared.
 */
class Shapes {
  private ids = new Map<string, number>()
  private snapshots: boolean

  constructor(snapshots: boolean) {
    this.snapshots = snapshots
  }

  /** Ids of the commits reachable from the branches, remote-tracking branches and HEAD. */
  of(state: RepoState): Map<Hash, number> {
    const git = state.git!
    const head = headCommit(git)
    return this.reachable(git.objects, [
      ...Object.values(git.branches),
      ...Object.values(git.remoteBranches),
      ...(head ? [head] : []),
    ])
  }

  /** Ids of the commits reachable from `tips` in a set of objects (a repo or a server repo). */
  reachable(objects: Record<Hash, GitObject>, tips: readonly Hash[]): Map<Hash, number> {
    const memo = new Map<Hash, number>()
    const visit = (hash: Hash): number => {
      const known = memo.get(hash)
      if (known !== undefined) return known
      const commit = objects[hash]
      if (commit?.type !== 'commit') throw new Error(`not a commit: ${hash}`)
      const parents = commit.parents.map(visit).join(',')
      const key = this.snapshots ? `${parents}|${commit.tree}` : parents
      let id = this.ids.get(key)
      if (id === undefined) {
        id = this.ids.size
        this.ids.set(key, id)
      }
      memo.set(hash, id)
      return id
    }
    for (const hash of tips) visit(hash)
    return memo
  }
}

const sortedJson = (record: Record<string, unknown>) =>
  JSON.stringify(Object.entries(record).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))

function headKey(state: RepoState, ids: Map<Hash, number>): string {
  const head = state.git!.head
  return head.kind === 'branch' ? `branch:${head.name}` : `detached:${ids.get(head.hash)}`
}

/** Aspects of `goal` where `player` differs from `target`; empty means solved. */
export function goalMismatches(
  goal: GoalSpec,
  player: RepoState,
  target: RepoState,
  used: ReadonlySet<string>,
): GoalAspect[] {
  const out: GoalAspect[] = []
  if (goal.used?.some((sub) => !used.has(sub))) out.push('used')
  if (goal.worktree && sortedJson(player.worktree) !== sortedJson(target.worktree)) {
    out.push('worktree')
  }
  if (goal.server) {
    const shapes = new Shapes(false)
    if (serverKey(player, shapes) !== serverKey(target, shapes)) out.push('server')
  }
  if (!target.git) return out
  if (!player.git) return ['repo', ...out]

  const shapes = new Shapes(goal.snapshots ?? false)
  const mine = shapes.of(player)
  const theirs = shapes.of(target)
  const all = (ids: Map<Hash, number>) => [...ids.values()].sort((a, b) => a - b).join(',')
  if ((goal.graph || goal.snapshots) && all(mine) !== all(theirs)) out.push('graph')

  const refs = (record: Record<string, Hash>, ids: Map<Hash, number>) =>
    sortedJson(Object.fromEntries(Object.entries(record).map(([b, h]) => [b, ids.get(h)])))
  if (goal.branches && refs(player.git.branches, mine) !== refs(target.git.branches, theirs)) {
    out.push('branches')
  }
  if (
    goal.remoteBranches &&
    refs(player.git.remoteBranches, mine) !== refs(target.git.remoteBranches, theirs)
  ) {
    out.push('remoteBranches')
  }
  if (goal.upstreams && sortedJson(player.git.upstreams) !== sortedJson(target.git.upstreams)) {
    out.push('upstreams')
  }
  if (goal.head && headKey(player, mine) !== headKey(target, theirs)) out.push('head')
  if (goal.index && sortedJson(player.git.index) !== sortedJson(target.git.index)) {
    out.push('index')
  }
  if (goal.resolved && !isResolved(player)) out.push('resolved')
  return out
}

/** The server's repositories by shape: URL, branches and the commits they point to. */
function serverKey(state: RepoState, shapes: Shapes): string {
  return sortedJson(
    Object.fromEntries(
      Object.entries(state.server).map(([url, repo]) => {
        const ids = shapes.reachable(repo.objects, Object.values(repo.branches))
        const branches = Object.entries(repo.branches).map(([b, h]) => [b, ids.get(h)])
        return [url, sortedJson(Object.fromEntries(branches))]
      }),
    ),
  )
}

/** The goal is met when the player matches any of the level's targets. */
export function goalMet(
  goal: GoalSpec,
  player: RepoState,
  targets: readonly RepoState[],
  used: ReadonlySet<string>,
): boolean {
  return targets.some((target) => goalMismatches(goal, player, target, used).length === 0)
}

const MARKER = /^(<{7}|={7}|>{7})( |$)/m

/** No merge in progress and no conflict markers in the files or the last commit. */
export function isResolved(state: RepoState): boolean {
  const git = state.git
  if (!git) return true
  if (git.merge || Object.keys(git.unmerged).length) return false
  const head = headCommit(git)
  const committed = head ? Object.values(commitFiles(state, head)) : []
  return ![...Object.values(state.worktree), ...committed].some((text) => MARKER.test(text))
}

function commitFiles(state: RepoState, hash: Hash): Record<string, string> {
  const git = state.git!
  const tree = git.objects[getCommit(git, hash).tree]
  if (tree?.type !== 'tree') return {}
  return Object.fromEntries(
    Object.entries(tree.entries).map(([path, blob]) => {
      const obj = git.objects[blob]
      return [path, obj?.type === 'blob' ? obj.content : '']
    }),
  )
}

/**
 * A git command counts as a move when it succeeds, or when it is a merge that
 * stops on a conflict (exit code 1, but a real step towards the goal).
 */
export function countsAsMove(result: CommandResult): boolean {
  return (
    result.isGit && (result.exitCode === 0 || result.events.some((e) => e.type === 'mergeConflict'))
  )
}

/** Run commands through the engine; a failing one is a bug in the level data. */
export function playCommands(start: RepoState, commands: readonly string[]): RepoState {
  let state = start
  for (const command of commands) {
    const result = run(state, command)
    if (result.exitCode !== 0 && !countsAsMove(result)) {
      throw new Error(`level command failed (${result.exitCode}): ${command}`)
    }
    state = result.state
  }
  return state
}

/** The colleague: own folder and identity, same server and clock as the player. */
export const KOLEGA: Identity = { name: 'Kolega', email: 'kolega@example.com', tzOffset: 60 }

/** Everyone in a level: the player and the scripted colleague. */
export interface World {
  player: RepoState
  kolega: RepoState
}

/** Run one setup step as the player or the colleague; a failing one is a bug in the level data. */
export function playStep(world: World, step: SetupStep): World {
  if (typeof step === 'string') return { ...world, player: playCommands(world.player, [step]) }
  const { me, other, result } = runAs(world.player, world.kolega, step.kolega)
  if (result.exitCode !== 0 && !countsAsMove(result)) {
    throw new Error(`level command failed (${result.exitCode}): kolega: ${step.kolega}`)
  }
  return { player: me, kolega: other }
}

export function startWorld(level: Pick<Level, 'setup'>): World {
  const { path, worktree, server = [], commands = [] } = level.setup
  let player = createRepo({ path, worktree })
  for (const url of server) player = addServerRepo(player, url)
  let world: World = { player, kolega: createRepo({ path: '/home/kolega', identity: KOLEGA }) }
  for (const step of commands) world = playStep(world, step)
  return world
}

export function startState(level: Level): RepoState {
  return startWorld(level).player
}

/** What the colleague did right after one of the player's commands. */
export interface MeanwhileResult {
  world: World
  /** Indexes of the level's `meanwhile` steps that have run so far. */
  fired: number[]
  /** The colleague's events from the steps that ran now; empty when nothing ran. */
  events: EngineEvent[]
}

/**
 * After the player's successful `git <sub>`: run the colleague's `meanwhile`
 * steps that wait for it and have not run yet.
 */
export function meanwhileAfter(
  level: Level,
  world: World,
  fired: readonly number[],
  sub: string,
): MeanwhileResult {
  const out: MeanwhileResult = { world, fired: [...fired], events: [] }
  for (const [i, step] of (level.meanwhile ?? []).entries()) {
    if (step.after !== sub || fired.includes(i)) continue
    for (const kolega of step.kolega) {
      const { me, other, result } = runAs(out.world.player, out.world.kolega, kolega)
      if (result.exitCode !== 0) {
        throw new Error(`level command failed (${result.exitCode}): kolega: ${kolega}`)
      }
      out.world = { player: me, kolega: other }
      out.events.push(...result.events)
    }
    out.fired.push(i)
  }
  return out
}

/** Play commands as the player, with the colleague's `meanwhile` steps in between. */
export function playLevel(level: Level, commands: readonly string[]): World {
  let world = startWorld(level)
  let fired: number[] = []
  for (const command of commands) {
    const result = run(world.player, command)
    if (result.exitCode !== 0 && !countsAsMove(result)) {
      throw new Error(`level command failed (${result.exitCode}): ${command}`)
    }
    world = { ...world, player: result.state }
    const sub = countsAsMove(result) ? gitSubcommand(command) : null
    if (sub) ({ world, fired } = meanwhileAfter(level, world, fired, sub))
  }
  return world
}

/** Every accepted end state: the solution's first, then the alternatives'. */
export function targetStates(level: Level): RepoState[] {
  return [level.solution, ...(level.alternatives ?? [])].map((c) => playLevel(level, c).player)
}

export function targetState(level: Level): RepoState {
  return playLevel(level, level.solution).player
}

/** `git <sub> ...` -> `sub`; anything else -> null. */
export function gitSubcommand(input: string): string | null {
  const parsed = parseCommand(input.trim())
  if (!parsed.ok) return null
  const [command, sub] = parsed.command.argv
  return command === 'git' && sub ? sub : null
}

export function solutionMoves(level: Level): number {
  return level.solution.filter((c) => gitSubcommand(c) !== null).length
}

export function optimalMoves(level: Level): number {
  return level.optimalMoves ?? solutionMoves(level)
}

export const HINT_STAR_CAP = [3, 3, 2, 1] as const

/** Stars for a finished level: by moves, capped by the deepest hint taken. */
export function starsFor(level: Level, moves: number, hintsTaken: number): 1 | 2 | 3 {
  const optimal = optimalMoves(level)
  const byMoves = moves <= optimal ? 3 : moves <= (level.twoStarMoves ?? optimal + 2) ? 2 : 1
  return Math.min(byMoves, HINT_STAR_CAP[Math.min(hintsTaken, 3)]) as 1 | 2 | 3
}
