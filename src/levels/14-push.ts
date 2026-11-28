import { clonedSite, depoSetup } from './depo'
import type { Level } from './types'

export const push: Level = {
  id: 'push',
  setup: depoSetup(clonedSite),
  goal: { server: true, graph: true, branches: true, remoteBranches: true },
  solution: [
    'echo "burek 250" >> cene.txt',
    'git add cene.txt',
    'git commit -m "Burek na cenovniku"',
    'git push',
  ],
}
