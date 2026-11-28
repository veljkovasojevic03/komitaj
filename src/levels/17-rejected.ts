import { clonedSite, depoSetup } from './depo'
import type { Level } from './types'

const work = ['echo "pogača 80" >> cene.txt', 'git add cene.txt', 'git commit -m "Pogača"']

export const rejected: Level = {
  id: 'rejected',
  setup: depoSetup(clonedSite),
  // While the player commits, the colleague pushes, so the player's push is rejected.
  meanwhile: [
    {
      after: 'commit',
      kolega: [
        'echo "Dnevni meni: burek" > meni.txt',
        'git add .',
        'git commit -m "Dnevni meni"',
        'git push',
      ],
    },
  ],
  goal: { server: true, graph: true, branches: true, head: true, remoteBranches: true },
  solution: [...work, 'git pull --no-rebase', 'git push'],
  alternatives: [[...work, 'git pull --rebase', 'git push']],
}
