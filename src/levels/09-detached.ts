import type { Level } from './types'

export const detached: Level = {
  id: 'detached',
  setup: {
    worktree: { 'index.html': 'Pekara Kifla\n', 'cene.txt': 'kifla 60\n' },
    commands: [
      'git init',
      'git add .',
      'git commit -m "Prva verzija sajta"',
      'echo "KIFLA - najbolja pekara u gradu" > index.html',
      'git commit -am "Novi naslov"',
      'echo "Radno vreme: 7-20h" > radno-vreme.txt',
      'git add radno-vreme.txt',
      'git commit -m "Radno vreme"',
    ],
  },
  goal: { graph: true, branches: true, head: true },
  solution: [
    'git checkout HEAD~2',
    'echo "Pekara Kifla, od 1985." > index.html',
    'git commit -am "Stari naslov sa godinom"',
    'git switch -c stari-naslov',
  ],
}
