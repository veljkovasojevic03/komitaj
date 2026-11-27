// Level progress: best stars and moves per level, kept in localStorage. Every
// access is guarded, so the game works (without memory) when storage is blocked.

import { create } from 'zustand'

export interface LevelResult {
  stars: 1 | 2 | 3
  moves: number
}

export type Progress = Record<string, LevelResult>

const KEY = 'komitaj.progress'

function isResult(value: unknown): value is LevelResult {
  const r = value as LevelResult
  return (
    typeof r === 'object' &&
    r !== null &&
    [1, 2, 3].includes(r.stars) &&
    typeof r.moves === 'number'
  )
}

function load(): Progress {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    if (typeof data !== 'object' || data === null) return {}
    return Object.fromEntries(Object.entries(data).filter(([, r]) => isResult(r)))
  } catch {
    return {}
  }
}

function save(progress: Progress): boolean {
  try {
    if (Object.keys(progress).length) localStorage.setItem(KEY, JSON.stringify(progress))
    else localStorage.removeItem(KEY)
    return true
  } catch {
    return false
  }
}

function storageWorks(): boolean {
  try {
    const probe = `${KEY}.probe`
    localStorage.setItem(probe, '1')
    localStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

/** Keep the better result: more stars, then fewer moves. */
export function better(a: LevelResult | undefined, b: LevelResult): LevelResult {
  if (!a) return b
  if (a.stars !== b.stars) return a.stars > b.stars ? a : b
  return a.moves <= b.moves ? a : b
}

interface ProgressState {
  progress: Progress
  /** False when the browser blocks storage; progress then lasts one visit. */
  persistent: boolean
  record: (id: string, result: LevelResult) => void
  reset: () => void
}

export const useProgress = create<ProgressState>((set, get) => ({
  progress: load(),
  persistent: storageWorks(),
  record: (id, result) => {
    const progress = { ...get().progress, [id]: better(get().progress[id], result) }
    set({ progress, persistent: save(progress) })
  },
  reset: () => set({ progress: {}, persistent: save({}) }),
}))
