import { clonedSite, depoSetup } from './depo'
import type { Level } from './types'

export const fetchLevel: Level = {
  id: 'fetch',
  setup: depoSetup([
    ...clonedSite,
    ...[
      'echo "Radno vreme: 7-20h" > radno-vreme.txt',
      'git add .',
      'git commit -m "Radno vreme"',
      'git push',
    ].map((kolega) => ({ kolega })),
  ]),
  // `git pull` gives the same state; the level is about the two steps.
  goal: { graph: true, branches: true, head: true, remoteBranches: true, used: ['fetch'] },
  solution: ['git fetch', 'git status', 'git merge origin/main'],
}
