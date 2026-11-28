import { clonedSite, depoSetup, DEPO_URL } from './depo'
import type { Level } from './types'

export const prConflict: Level = {
  id: 'pr-conflict',
  setup: depoSetup([
    ...clonedSite,
    'git switch -c cene',
    'echo "kifla 70" > cene.txt',
    'git commit -am "Kifla 70"',
    'git push -u origin cene',
    { type: 'openPull', url: DEPO_URL, head: 'cene', base: 'main', title: 'Nova cena kifle' },
    // Meanwhile the colleague changes the same line on main.
    ...['echo "kifla 65" > cene.txt', 'git commit -am "Kifla 65"', 'git push'].map((kolega) => ({
      kolega,
    })),
  ]),
  // Any resolution counts, as long as no conflict markers are left.
  goal: { server: true, pulls: true, resolved: true },
  solution: [
    'git fetch',
    'git merge origin/main',
    'echo "kifla 70" > cene.txt',
    'git add cene.txt',
    'git commit -m "Spojen main, kifla 70"',
    'git push',
    { type: 'mergePull', url: DEPO_URL, number: 1 },
  ],
}
