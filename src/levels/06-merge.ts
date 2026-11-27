import type { Level } from './types'

export const merge: Level = {
  id: 'merge',
  setup: {
    worktree: { 'index.html': '<h1>Pekara Kifla</h1>\n', 'cene.txt': 'kifla 60\n' },
    commands: [
      'git init',
      'git add .',
      'git commit -m "Prva verzija sajta"',
      'git switch -c akcija',
      'echo "Vikend: 10% popusta na sve" > akcija.txt',
      'git add akcija.txt',
      'git commit -m "Najava vikend akcije"',
      'git switch main',
      'echo "Radno vreme: 7-20h" > radno-vreme.txt',
      'git add radno-vreme.txt',
      'git commit -m "Radno vreme"',
    ],
  },
  goal: { graph: true, branches: true, head: true },
  solution: ['git merge akcija'],
}
