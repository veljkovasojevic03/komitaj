// Level registry, in the recommended order. Each level is one data file here.

import { init } from './01-init'
import { add } from './02-add'
import { commit } from './03-commit'
import { branch } from './04-branch'
import { fastForward } from './05-fast-forward'
import { merge } from './06-merge'
import { conflict } from './07-conflict'
import { revert } from './08-revert'
import { detached } from './09-detached'
import { resetSoft } from './10-reset-soft'
import { resetHard } from './11-reset-hard'
import { rebase } from './12-rebase'
import { clone } from './13-clone'
import { push } from './14-push'
import { fetchLevel } from './15-fetch'
import { pull } from './16-pull'
import { rejected } from './17-rejected'
import { pushUpstream } from './18-push-upstream'
import { pullRequest } from './19-pull-request'
import { prConflict } from './20-pr-conflict'
import { fork } from './21-fork'
import type { Level, LevelId } from './types'

export const levels: readonly Level[] = [
  init,
  add,
  commit,
  branch,
  fastForward,
  merge,
  conflict,
  revert,
  detached,
  resetSoft,
  resetHard,
  rebase,
  clone,
  push,
  fetchLevel,
  pull,
  rejected,
  pushUpstream,
  pullRequest,
  prConflict,
  fork,
]

export function levelById(id: string): Level | undefined {
  return levels.find((l) => l.id === id)
}

export function levelNumber(id: LevelId): number {
  return levels.findIndex((l) => l.id === id) + 1
}

export type { GoalSpec, Level, LevelId } from './types'
