// Progress through the final project: the last result of every finished stage,
// kept in localStorage like the level progress (and as carefully guarded).

import { create } from 'zustand'
import { STAGES, type StageId, type StageResult } from '../levels/project'

export type ProjectProgress = Partial<Record<StageId, StageResult>>

const KEY = 'komitaj.project'

function isResult(value: unknown): value is StageResult {
  const r = value as StageResult
  return (
    typeof r === 'object' &&
    r !== null &&
    typeof r.moves === 'number' &&
    typeof r.hints === 'number'
  )
}

function load(): ProjectProgress {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    if (typeof data !== 'object' || data === null) return {}
    const ids = new Set<string>(STAGES.map((s) => s.id))
    return Object.fromEntries(Object.entries(data).filter(([id, r]) => ids.has(id) && isResult(r)))
  } catch {
    return {}
  }
}

function save(progress: ProjectProgress): void {
  try {
    if (Object.keys(progress).length) localStorage.setItem(KEY, JSON.stringify(progress))
    else localStorage.removeItem(KEY)
  } catch {
    // Without storage the progress lasts this visit only.
  }
}

/** The first stage not finished yet; the last one when all are. */
export function nextStage(progress: ProjectProgress): number {
  const index = STAGES.findIndex((s) => !progress[s.id])
  return index < 0 ? STAGES.length - 1 : index
}

/** Results of all stages, or null while some are not finished. */
export function allResults(progress: ProjectProgress): StageResult[] | null {
  const results = STAGES.map((s) => progress[s.id])
  return results.every((r) => r !== undefined) ? (results as StageResult[]) : null
}

interface ProjectState {
  progress: ProjectProgress
  /** A replayed stage keeps its latest result. */
  finish: (id: StageId, result: StageResult) => void
  reset: () => void
}

export const useProjectProgress = create<ProjectState>((set, get) => ({
  progress: load(),
  finish: (id, result) => {
    const progress = { ...get().progress, [id]: result }
    save(progress)
    set({ progress })
  },
  reset: () => {
    save({})
    set({ progress: {} })
  },
}))
