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
  goalMismatches,
  starsFor,
  startState,
  targetState,
} from '../levels/goal'
import { explanationText } from './explain'
import { useProgress, type LevelResult } from './progress'

export interface TerminalEntry {
  id: number
  prompt: string
  input: string
  output: OutputLine[]
  note?: string
  exitCode: number
}

export type Layout = 'graph-left' | 'graph-right'

export interface LevelSession {
  level: Level
  target: RepoState
  phase: 'intro' | 'play' | 'done'
  /** Hint steps revealed (0-3); kept on restart so hints still cap the stars. */
  hints: number
  result: LevelResult | null
}

interface GameState {
  /** The state a restart returns to. */
  start: RepoState
  repo: RepoState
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
  layout: Layout
  session: LevelSession | null
  execute: (input: string) => void
  saveFile: (path: string, content: string) => void
  openEditor: (path: string) => void
  closeEditor: () => void
  restart: () => void
  setLayout: (layout: Layout) => void
  openPlayground: () => void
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

const LAYOUT_KEY = 'komitaj.layout'

/** The player's layout choice, remembered per browser; graph-left by default. */
function storedLayout(): Layout {
  try {
    return localStorage.getItem(LAYOUT_KEY) === 'graph-right' ? 'graph-right' : 'graph-left'
  } catch {
    return 'graph-left'
  }
}

/** A fresh terminal and move count on `start`. */
function fresh(start: RepoState, eventSeq: number) {
  return {
    start,
    repo: start,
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
    if (goalMismatches(session.level.goal, repo, session.target, new Set(used)).length) return
    const result: LevelResult = { stars: starsFor(session.level, moves, session.hints), moves }
    useProgress.getState().record(session.level.id, result)
    set({ session: { ...session, phase: 'done', result }, editing: null })
  }

  return {
    ...fresh(createRepo(), 0),
    history: [],
    layout: storedLayout(),
    session: null,

    execute: (input) => {
      const { repo, entries, history, eventSeq, moves, used } = get()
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
      set({
        repo: result.state,
        entries: cleared ? [] : [...entries, entry],
        history:
          trimmed && history[history.length - 1] !== trimmed ? [...history, trimmed] : history,
        events: result.events,
        eventSeq: eventSeq + 1,
        moves: moves + (counted ? 1 : 0),
        used: sub && !used.includes(sub) ? [...used, sub] : used,
      })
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

    setLayout: (layout) => {
      try {
        localStorage.setItem(LAYOUT_KEY, layout)
      } catch {
        // Storage may be blocked; the choice still applies for this visit.
      }
      set({ layout })
    },

    openPlayground: () => set({ ...fresh(createRepo(), get().eventSeq), session: null }),

    openLevel: (level) =>
      set({
        ...fresh(startState(level), get().eventSeq),
        session: { level, target: targetState(level), phase: 'intro', hints: 0, result: null },
      }),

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
