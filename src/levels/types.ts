// Level data format. A level is plain data: its texts live in the i18n
// dictionary under `levels.<id>`, its states are built by running real
// commands through the engine.

import type { Dictionary } from '../i18n'

export type LevelId = keyof Dictionary['levels']

/**
 * Which parts of the player's repository must match the target. The target is
 * the start state after running `solution`, so the goal is always reachable.
 */
export interface GoalSpec {
  /** Commit DAG reachable from branches and HEAD (topology only). */
  graph?: boolean
  /** Also compare each commit's snapshot (file names and contents). */
  snapshots?: boolean
  /** Branch names and the commits they point to. */
  branches?: boolean
  /** HEAD: which branch it is on, or which commit it is detached at. */
  head?: boolean
  /** Staging area contents. */
  index?: boolean
  /** Working tree file names and contents. */
  worktree?: boolean
  /** Git subcommands the player must have run successfully, e.g. `['status']`. */
  used?: string[]
  /** No merge in progress and no conflict markers left in files or the last commit. */
  resolved?: boolean
  /** Remote-tracking branches (`origin/main`) and the commits they point to. */
  remoteBranches?: boolean
  /** Branches on the server (Depo) and the commits they point to. */
  server?: boolean
  /** Which local branches track which remote branches. */
  upstreams?: boolean
}

/** A setup step: a command for the player, or one the colleague runs in their own folder. */
export type SetupStep = string | { kolega: string }

/**
 * Colleague commands that run once, while the level is played: right after the
 * player's first successful `git <after>` (for example a push while the player works).
 */
export interface Meanwhile {
  after: string
  kolega: string[]
}

export interface Level {
  id: LevelId
  /** The repository before the level starts. */
  setup: {
    /** Folder the player starts in (default `/home/ti/pekara`); `/home/ti` for a clone. */
    path?: string
    worktree?: Record<string, string>
    /** Empty repositories created on the server (Depo) first, by URL. */
    server?: string[]
    /** Run through the engine in order; each must succeed. */
    commands?: SetupStep[]
  }
  /** What the colleague does during the level; part of the target too. */
  meanwhile?: Meanwhile[]
  goal: GoalSpec
  /** Commands that solve the level; shown by hint 3 and used by the tests. */
  solution: string[]
  /** Other ways to solve it (e.g. pull with merge or rebase); each gives an accepted target. */
  alternatives?: string[][]
  /** Git commands for 3 stars (defaults to the git commands in `solution`). */
  optimalMoves?: number
  /** Git commands for 2 stars (defaults to optimal + 2). */
  twoStarMoves?: number
}
