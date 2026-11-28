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
  type Hash,
  type Identity,
  type RepoState,
} from '../engine'
import type { GoalSpec, Level, SetupStep } from './types'

export type GoalAspect =
  'repo' | 'graph' | 'branches' | 'head' | 'index' | 'worktree' | 'used' | 'resolved'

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

  of(state: RepoState): Map<Hash, number> {
    const git = state.git!
    const memo = new Map<Hash, number>()
    const visit = (hash: Hash): number => {
      const known = memo.get(hash)
      if (known !== undefined) return known
      const commit = getCommit(git, hash)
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
    const head = headCommit(git)
    for (const hash of [...Object.values(git.branches), ...(head ? [head] : [])]) visit(hash)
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
  if (!target.git) return out
  if (!player.git) return ['repo', ...out]

  const shapes = new Shapes(goal.snapshots ?? false)
  const mine = shapes.of(player)
  const theirs = shapes.of(target)
  const all = (ids: Map<Hash, number>) => [...ids.values()].sort((a, b) => a - b).join(',')
  if ((goal.graph || goal.snapshots) && all(mine) !== all(theirs)) out.push('graph')

  const refs = (state: RepoState, ids: Map<Hash, number>) =>
    sortedJson(
      Object.fromEntries(Object.entries(state.git!.branches).map(([b, h]) => [b, ids.get(h)])),
    )
  if (goal.branches && refs(player, mine) !== refs(target, theirs)) out.push('branches')
  if (goal.head && headKey(player, mine) !== headKey(target, theirs)) out.push('head')
  if (goal.index && sortedJson(player.git.index) !== sortedJson(target.git.index)) {
    out.push('index')
  }
  if (goal.resolved && !isResolved(player)) out.push('resolved')
  return out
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

export function startWorld(level: Level): World {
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

export function targetState(level: Level): RepoState {
  return playCommands(startState(level), level.solution)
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
