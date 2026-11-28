// App state for the game screen. Zustand keeps it outside React so the
// terminal, graph and file panel read one source of truth without prop chains.

import { create } from 'zustand'
import {
  createRepo,
  run,
  shortHash,
  writeFile,
  type EngineEvent,
  type OutputLine,
  type RepoState,
} from '../engine'
import type { Level } from '../levels'
import {
  countsAsMove,
  gitSubcommand,
  goalMet,
  meanwhileAfter,
  starsFor,
  startWorld,
  targetStates,
  type World,
} from '../levels/goal'
import { t } from '../i18n'
import { explanationText } from './explain'
import { useProgress, type LevelResult } from './progress'
import { playSound, soundFor } from './sound'

export interface TerminalEntry {
  id: number
  prompt: string
  input: string
  output: OutputLine[]
  note?: string
  exitCode: number
  /** A line about what the colleague just did, not a command of the player. */
  kolega?: boolean
}

export interface LevelSession {
  level: Level
  /** The target shown on the map (the solution's). */
  target: RepoState
  /** Every accepted end state (the solution's and the alternatives'). */
  targets: RepoState[]
  phase: 'intro' | 'play' | 'done'
  /** Hint steps revealed (0-3); kept on restart so hints still cap the stars. */
  hints: number
  result: LevelResult | null
}

interface GameState {
  /** The state a restart returns to. */
  start: World
  repo: RepoState
  /** The colleague's repository; works during a level through `meanwhile`. */
  kolega: RepoState
  /** Indexes of the level's `meanwhile` steps that already ran. */
  fired: number[]
  entries: TerminalEntry[]
  history: string[]
  /** Events of the last command; `eventSeq` changes with every command. */
  events: EngineEvent[]
  eventSeq: number
  /** Successful git commands since the (re)start. */
  moves: number
  /** Git subcommands that succeeded since the (re)start. */
  used: string[]
  editing: string | null
  session: LevelSession | null
  execute: (input: string) => void
  saveFile: (path: string, content: string) => void
  openEditor: (path: string) => void
  closeEditor: () => void
  restart: () => void
  /** Free play without a goal (the sandbox), from an empty folder or a given repo. */
  openSandbox: (start?: RepoState) => void
  openLevel: (level: Level) => void
  beginLevel: () => void
  takeHint: () => void
}

/** Prompt in the style of git's bash prompt: `pekara (main|MERGING) $`. */
export function promptFor(repo: RepoState): string {
  const folder = repo.path.split('/').pop()
  const git = repo.git
  if (!git) return `${folder} $`
  const where = git.head.kind === 'branch' ? git.head.name : `(${shortHash(git.head.hash)}...)`
  return `${folder} (${where}${git.merge ? '|MERGING' : ''}) $`
}

let nextId = 1

/** Free play has no colleague at work; an untouched repo stands in. */
const alone = (player: RepoState): World => ({ player, kolega: createRepo() })

/** The terminal line about what the colleague just did. */
function kolegaEntry(events: readonly EngineEvent[]): TerminalEntry {
  const branches = [
    ...new Set(events.flatMap((e) => (e.type === 'serverBranchMoved' ? [e.branch] : []))),
  ]
  return {
    id: nextId++,
    prompt: '',
    input: '',
    output: [],
    note: branches.length
      ? t('terminal.kolegaPushed', { branches: branches.join(', ') })
      : t('terminal.kolegaWorked'),
    exitCode: 0,
    kolega: true,
  }
}

/** A fresh terminal and move count on `start`. */
function fresh(start: World, eventSeq: number) {
  return {
    start,
    repo: start.player,
    kolega: start.kolega,
    fired: [],
    entries: [],
    events: [],
    eventSeq: eventSeq + 1,
    moves: 0,
    used: [],
    editing: null,
  }
}

export const useGame = create<GameState>((set, get) => {
  /** After any change during play: finish the level once the goal is met. */
  const checkGoal = () => {
    const { session, repo, moves, used } = get()
    if (session?.phase !== 'play') return
    if (!goalMet(session.level.goal, repo, session.targets, new Set(used))) return
    const result: LevelResult = { stars: starsFor(session.level, moves, session.hints), moves }
    useProgress.getState().record(session.level.id, result)
    set({ session: { ...session, phase: 'done', result }, editing: null })
    playSound('done')
  }

  return {
    ...fresh(alone(createRepo()), 0),
    history: [],
    session: null,

    execute: (input) => {
      const { repo, kolega, fired, session, entries, history, eventSeq, moves, used } = get()
      const trimmed = input.trim()
      const result = run(repo, trimmed)
      const cleared = result.events.some((e) => e.type === 'clearTerminal')
      const entry: TerminalEntry = {
        id: nextId++,
        prompt: promptFor(repo),
        input: trimmed,
        output: result.output,
        note: result.explanation ? explanationText(result.explanation) : undefined,
        exitCode: result.exitCode,
      }
      // Moves count successful git commands only: a typo costs no star.
      const counted = countsAsMove(result)
      const sub = counted ? gitSubcommand(trimmed) : null
      let world: World = { player: result.state, kolega }
      let events = result.events
      const added = cleared ? [] : [entry]
      if (session && sub) {
        const meanwhile = meanwhileAfter(session.level, world, fired, sub)
        if (meanwhile.fired.length > fired.length) {
          world = meanwhile.world
          added.push(kolegaEntry(meanwhile.events))
          // A colleague's push updates the Depo panel like the player's own.
          events = [...events, ...meanwhile.events.filter((e) => e.type === 'serverBranchMoved')]
          set({ fired: meanwhile.fired })
        }
      }
      set({
        repo: world.player,
        kolega: world.kolega,
        entries: cleared ? added : [...entries, ...added],
        history:
          trimmed && history[history.length - 1] !== trimmed ? [...history, trimmed] : history,
        events,
        eventSeq: eventSeq + 1,
        moves: moves + (counted ? 1 : 0),
        used: sub && !used.includes(sub) ? [...used, sub] : used,
      })
      const sound = soundFor(result.events)
      if (sound) playSound(sound)
      checkGoal()
    },

    saveFile: (path, content) => {
      const { repo, eventSeq } = get()
      const result = writeFile(repo, path, content)
      set({ repo: result.state, events: result.events, eventSeq: eventSeq + 1, editing: null })
      checkGoal()
    },

    openEditor: (path) => set({ editing: path }),
    closeEditor: () => set({ editing: null }),

    restart: () => {
      const { start, eventSeq, session } = get()
      set({
        ...fresh(start, eventSeq),
        session: session && { ...session, phase: 'play', result: null },
      })
    },

    openSandbox: (start = createRepo()) =>
      set({ ...fresh(alone(start), get().eventSeq), history: [], session: null }),

    openLevel: (level) => {
      const targets = targetStates(level)
      set({
        ...fresh(startWorld(level), get().eventSeq),
        session: { level, target: targets[0], targets, phase: 'intro', hints: 0, result: null },
      })
    },

    beginLevel: () => {
      const { session } = get()
      if (session) set({ session: { ...session, phase: 'play' } })
    },

    takeHint: () => {
      const { session } = get()
      if (session && session.hints < 3) set({ session: { ...session, hints: session.hints + 1 } })
    },
  }
})
