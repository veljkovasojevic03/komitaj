import { forkUrl } from '../engine'
import { depoSetup } from './depo'
import type { Level } from './types'

const RECEPTI = 'https://depo.komitaj/kolega/recepti.git'
const FORK = forkUrl(RECEPTI, 'ti')

export const fork: Level = {
  id: 'fork',
  // The colleague's own recipe site: anyone may clone it, only the colleague may push.
  setup: depoSetup(
    [
      ...[
        `git clone ${RECEPTI}`,
        'echo "Kifle: brašno, kvasac, mleko" > recepti.txt',
        'git add .',
        'git commit -m "Recepti"',
        'git push',
      ].map((kolega) => ({ kolega })),
      `git clone ${RECEPTI}`,
      'git switch -c pogaca',
      'echo "Pogača: brašno, kvasac, so" > pogaca.txt',
      'git add pogaca.txt',
      'git commit -m "Recept za pogaču"',
    ],
    [{ url: RECEPTI, writers: ['kolega'] }],
  ),
  meanwhile: [
    {
      after: 'depo:openPull',
      kolega: [
        {
          type: 'review',
          url: RECEPTI,
          number: 1,
          verdict: 'approve',
          comment: 'levels.fork.review',
        },
        { type: 'mergePull', url: RECEPTI, number: 1 },
      ],
    },
  ],
  // The remote may get any name, so only the Depo is compared.
  goal: { server: true, pulls: true },
  solution: [
    { type: 'fork', url: RECEPTI },
    `git remote add moj ${FORK}`,
    'git push -u moj pogaca',
    {
      type: 'openPull',
      url: RECEPTI,
      from: FORK,
      head: 'pogaca',
      base: 'main',
      title: 'Recept za pogaču',
    },
  ],
}
