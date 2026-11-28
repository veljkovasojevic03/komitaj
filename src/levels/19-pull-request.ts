import { clonedSite, depoSetup, DEPO_URL } from './depo'
import type { Level } from './types'

export const pullRequest: Level = {
  id: 'pull-request',
  // main on the Depo takes changes only through an approved pull request.
  setup: depoSetup(
    [
      ...clonedSite,
      'git switch -c akcija',
      'echo "Dva bureka za 400" > akcija.txt',
      'git add akcija.txt',
      'git commit -m "Akcija"',
      'git push -u origin akcija',
    ],
    [{ url: DEPO_URL, requireReview: true }],
  ),
  meanwhile: [
    {
      after: 'depo:openPull',
      kolega: [
        {
          type: 'review',
          url: DEPO_URL,
          number: 1,
          verdict: 'changes',
          comment: 'levels.pull-request.review1',
        },
      ],
    },
    {
      after: 'push',
      kolega: [
        {
          type: 'review',
          url: DEPO_URL,
          number: 1,
          verdict: 'approve',
          comment: 'levels.pull-request.review2',
        },
      ],
    },
  ],
  goal: {
    server: true,
    pulls: true,
    graph: true,
    branches: true,
    head: true,
    remoteBranches: true,
  },
  solution: [
    { type: 'openPull', url: DEPO_URL, head: 'akcija', base: 'main', title: 'Vikend akcija' },
    'echo "Važi do nedelje" >> akcija.txt',
    'git commit -am "Rok akcije"',
    'git push',
    { type: 'mergePull', url: DEPO_URL, number: 1 },
    'git switch main',
    'git pull',
  ],
}
