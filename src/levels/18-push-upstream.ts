import { clonedSite, depoSetup } from './depo'
import type { Level } from './types'

export const pushUpstream: Level = {
  id: 'push-upstream',
  setup: depoSetup(clonedSite),
  goal: {
    server: true,
    graph: true,
    branches: true,
    head: true,
    remoteBranches: true,
    upstreams: true,
  },
  solution: [
    'git switch -c akcija',
    'echo "Dva bureka za 400" > akcija.txt',
    'git add akcija.txt',
    'git commit -m "Akcija"',
    'git push -u origin akcija',
  ],
}
