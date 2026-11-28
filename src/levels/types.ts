// Level data format. A level is plain data: its texts live in the i18n
// dictionary under `levels.<id>`, its states are built by running real
// commands through the engine.

import type { DepoAction, ServerRepo } from '../engine'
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
  /** Pull requests on the Depo: branches, author and whether they are merged. */
  pulls?: boolean
}

/** One thing the player (or the colleague) does: a terminal command or an action on the Depo. */
export type Step = string | DepoAction

/** A setup step: one of the player's, or one the colleague does in their own folder. */
export type SetupStep = Step | { kolega: Step }

/**
 * Colleague steps that run once, while the level is played: right after the
 * player's first successful `git <after>` (for example a push while the player
 * works), or a Depo action as `depo:<type>` (e.g. `depo:openPull`). The entries
 * run in order: one waits until the ones before it have run.
 */
export interface Meanwhile {
  after: string
  kolega: Step[]
}

/** An empty repository on the Depo, by URL, with its rules. */
export type ServerSetup = string | ({ url: string } & Pick<ServerRepo, 'writers' | 'requireReview'>)

/** Anything played like a level: a level, or one stage of the project. */
export interface Playable {
  /** The level id, or `<project>/<stage>` for a project stage. */
  id: string
  /** The repository before the level starts. */
  setup: {
    /** Folder the player starts in (default `/home/ti/pekara`); `/home/ti` for a clone. */
    path?: string
    worktree?: Record<string, string>
    /** Empty repositories created on the server (Depo) first. */
    server?: ServerSetup[]
    /** Run through the engine in order; each must succeed. */
    commands?: SetupStep[]
  }
  /** What the colleague does during the level; part of the target too. */
  meanwhile?: Meanwhile[]
  goal: GoalSpec
  /** Steps that solve the level; shown by hint 3 and used by the tests. */
  solution: Step[]
  /** Other ways to solve it (e.g. pull with merge or rebase); each gives an accepted target. */
  alternatives?: Step[][]
  /** Git commands for 3 stars (defaults to the git commands in `solution`). */
  optimalMoves?: number
  /** Git commands for 2 stars (defaults to optimal + 2). */
  twoStarMoves?: number
}

/** A level of the game: a Playable with its own texts under `levels.<id>`. */
export interface Level extends Playable {
  id: LevelId
}
