// Level registry, in the recommended order. Each level is one data file here.

import { init } from './01-init'
import { add } from './02-add'
import { commit } from './03-commit'
import { branch } from './04-branch'
import { fastForward } from './05-fast-forward'
import { merge } from './06-merge'
import type { Level, LevelId } from './types'

export const levels: readonly Level[] = [init, add, commit, branch, fastForward, merge]

export function levelById(id: string): Level | undefined {
  return levels.find((l) => l.id === id)
}

export function levelNumber(id: LevelId): number {
  return levels.findIndex((l) => l.id === id) + 1
}

export type { GoalSpec, Level, LevelId } from './types'
