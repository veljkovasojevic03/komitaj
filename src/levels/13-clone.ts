import { DEPO_URL, depoSetup, publishSite } from './depo'
import type { Level } from './types'

export const clone: Level = {
  id: 'clone',
  setup: depoSetup(publishSite),
  goal: { graph: true, branches: true, head: true, remoteBranches: true },
  solution: [`git clone ${DEPO_URL}`],
}
