import { clonedSite, depoSetup } from './depo'
import type { Level } from './types'

export const pull: Level = {
  id: 'pull',
  setup: depoSetup([
    ...clonedSite,
    ...[
      'echo "Dnevni meni: burek" > meni.txt',
      'git add .',
      'git commit -m "Dnevni meni"',
      'echo "pogača 80" >> cene.txt',
      'git add .',
      'git commit -m "Pogača"',
      'git push',
    ].map((kolega) => ({ kolega })),
  ]),
  goal: { graph: true, branches: true, head: true, remoteBranches: true, used: ['pull'] },
  solution: ['git pull'],
}
