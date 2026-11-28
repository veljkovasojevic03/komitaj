// Goal matching: compares the structure of two repositories, never commit
// hashes (players write their own messages, so their hashes always differ).

import {
  addServerRepo,
  createRepo,
  getCommit,
  headCommit,
  parseCommand,
  run,
  depo,
  type CommandResult,
  type EngineEvent,
  type GitObject,
  type Hash,
  type Identity,
  type RepoState,
} from '../engine'
import type { GoalSpec, Playable, SetupStep, Step } from './types'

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
  | 'pulls'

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
  if (goal.pulls && pullsKey(player) !== pullsKey(target)) out.push('pulls')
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

/** Pull requests on every server repository: who asked to merge what, and whether it is merged. */
function pullsKey(state: RepoState): string {
  return sortedJson(
    Object.fromEntries(
      Object.entries(state.server).map(([url, repo]) => [
        url,
        (repo.pulls ?? []).map((p) => [p.number, p.from, p.head, p.base, p.author, p.state]),
      ]),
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

export interface StepResult {
  state: RepoState
  ok: boolean
  /** What the step counts as for `meanwhile` (`commit`, `depo:openPull`); null when it does not. */
  trigger: string | null
  events: EngineEvent[]
}

/** Do one step: run a terminal command, or a Depo action as the state's identity. */
export function doStep(state: RepoState, step: Step): StepResult {
  if (typeof step === 'string') {
    const result = run(state, step)
    const counted = countsAsMove(result)
    return {
      state: result.state,
      ok: result.exitCode === 0 || counted,
      trigger: counted ? gitSubcommand(step) : null,
      events: result.events,
    }
  }
  const result = depo(state, step)
  return {
    state: result.state,
    ok: result.ok,
    trigger: result.ok ? `depo:${step.type}` : null,
    events: result.events,
  }
}

const describeStep = (step: Step) => (typeof step === 'string' ? step : `depo:${step.type}`)

function playerStep(world: World, step: Step): World {
  const result = doStep(world.player, step)
  if (!result.ok) throw new Error(`level step failed: ${describeStep(step)}`)
  return { ...world, player: result.state }
}

/** The colleague does a step in their own folder, on the server shared with the player. */
function kolegaStep(world: World, step: Step): { world: World; events: EngineEvent[] } {
  const clock = Math.max(world.player.clock, world.kolega.clock)
  const result = doStep({ ...world.kolega, server: world.player.server, clock }, step)
  if (!result.ok) throw new Error(`level step failed: kolega: ${describeStep(step)}`)
  const them = result.state
  return {
    world: { player: { ...world.player, server: them.server, clock: them.clock }, kolega: them },
    events: result.events,
  }
}

/** Run one setup step as the player or the colleague; a failing one is a bug in the level data. */
export function playStep(world: World, step: SetupStep): World {
  if (typeof step === 'object' && 'kolega' in step) return kolegaStep(world, step.kolega).world
  return playerStep(world, step)
}

export function startWorld(level: Pick<Playable, 'setup'>): World {
  const { path, worktree, server = [], commands = [] } = level.setup
  let player = createRepo({ path, worktree })
  for (const repo of server) {
    const { url, ...rules } = typeof repo === 'string' ? { url: repo } : repo
    player = addServerRepo(player, url, rules)
  }
  let world: World = { player, kolega: createRepo({ path: '/home/kolega', identity: KOLEGA }) }
  for (const step of commands) world = playStep(world, step)
  return world
}

export function startState(level: Playable): RepoState {
  return startWorld(level).player
}

/** What the colleague did right after one of the player's steps. */
export interface MeanwhileResult {
  world: World
  /** Indexes of the level's `meanwhile` entries that have run so far. */
  fired: number[]
  /** The colleague's events from the entry that ran now; empty when nothing ran. */
  events: EngineEvent[]
}

/**
 * After a player's step that counts as `trigger`: run the next `meanwhile`
 * entry if it waits for that. Entries run in order, one per step.
 */
export function meanwhileAfter(
  level: Playable,
  world: World,
  fired: readonly number[],
  trigger: string,
): MeanwhileResult {
  const out: MeanwhileResult = { world, fired: [...fired], events: [] }
  const steps = level.meanwhile ?? []
  const next = steps.findIndex((_, i) => !fired.includes(i))
  if (next < 0 || steps[next].after !== trigger) return out
  for (const step of steps[next].kolega) {
    const done = kolegaStep(out.world, step)
    out.world = done.world
    out.events.push(...done.events)
  }
  out.fired.push(next)
  return out
}

/** Play steps as the player, with the colleague's `meanwhile` entries in between. */
export function playLevel(level: Playable, steps: readonly Step[]): World {
  let world = startWorld(level)
  let fired: number[] = []
  for (const step of steps) {
    const result = doStep(world.player, step)
    if (!result.ok) throw new Error(`level step failed: ${describeStep(step)}`)
    world = { ...world, player: result.state }
    if (result.trigger) ({ world, fired } = meanwhileAfter(level, world, fired, result.trigger))
  }
  return world
}

/** Every accepted end state: the solution's first, then the alternatives'. */
export function targetStates(level: Playable): RepoState[] {
  return [level.solution, ...(level.alternatives ?? [])].map((c) => playLevel(level, c).player)
}

export function targetState(level: Playable): RepoState {
  return playLevel(level, level.solution).player
}

/** `git <sub> ...` -> `sub`; anything else (a Depo action too) -> null. */
export function gitSubcommand(input: Step): string | null {
  if (typeof input !== 'string') return null
  const parsed = parseCommand(input.trim())
  if (!parsed.ok) return null
  const [command, sub] = parsed.command.argv
  return command === 'git' && sub ? sub : null
}
export function solutionMoves(level: Playable): number {
  return level.solution.filter((c) => gitSubcommand(c) !== null).length
}

export function optimalMoves(level: Playable): number {
  return level.optimalMoves ?? solutionMoves(level)
}

export const HINT_STAR_CAP = [3, 3, 2, 1] as const

/** Stars for a finished level: by moves, capped by the deepest hint taken. */
export function starsFor(level: Playable, moves: number, hintsTaken: number): 1 | 2 | 3 {
  const optimal = optimalMoves(level)
  const byMoves = moves <= optimal ? 3 : moves <= (level.twoStarMoves ?? optimal + 2) ? 2 : 1
  return Math.min(byMoves, HINT_STAR_CAP[Math.min(hintsTaken, 3)]) as 1 | 2 | 3
}
