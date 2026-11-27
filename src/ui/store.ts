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
import { explanationText } from './explain'

export interface TerminalEntry {
  id: number
  prompt: string
  input: string
  output: OutputLine[]
  note?: string
  exitCode: number
}

export type Layout = 'graph-left' | 'graph-right'

interface GameState {
  repo: RepoState
  entries: TerminalEntry[]
  history: string[]
  /** Events of the last command; `eventSeq` changes with every command. */
  events: EngineEvent[]
  eventSeq: number
  moves: number
  editing: string | null
  layout: Layout
  execute: (input: string) => void
  saveFile: (path: string, content: string) => void
  openEditor: (path: string) => void
  closeEditor: () => void
  restart: () => void
  setLayout: (layout: Layout) => void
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

export const useGame = create<GameState>((set, get) => ({
  repo: createRepo(),
  entries: [],
  history: [],
  events: [],
  eventSeq: 0,
  moves: 0,
  editing: null,
  layout: storedLayout(),

  execute: (input) => {
    const { repo, entries, history, eventSeq, moves } = get()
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
    set({
      repo: result.state,
      entries: cleared ? [] : [...entries, entry],
      history: trimmed && history[history.length - 1] !== trimmed ? [...history, trimmed] : history,
      events: result.events,
      eventSeq: eventSeq + 1,
      moves: moves + (result.isGit ? 1 : 0),
    })
  },

  saveFile: (path, content) => {
    const { repo, eventSeq } = get()
    const result = writeFile(repo, path, content)
    set({ repo: result.state, events: result.events, eventSeq: eventSeq + 1, editing: null })
  },

  openEditor: (path) => set({ editing: path }),
  closeEditor: () => set({ editing: null }),

  restart: () =>
    set({
      repo: createRepo(),
      entries: [],
      events: [],
      eventSeq: get().eventSeq + 1,
      moves: 0,
      editing: null,
    }),

  setLayout: (layout) => {
    try {
      localStorage.setItem(LAYOUT_KEY, layout)
    } catch {
      // Storage may be blocked; the choice still applies for this visit.
    }
    set({ layout })
  },
}))
