import type { Level } from './types'

export const rebase: Level = {
  id: 'rebase',
  setup: {
    worktree: { 'index.html': '<h1>Pekara Kifla</h1>\n', 'cene.txt': 'kifla 60\n' },
    commands: [
      'git init',
      'git add .',
      'git commit -m "Prva verzija sajta"',
      'git switch -c galerija',
      'echo "Slike: kifla, burek, pogača" > galerija.html',
      'git add galerija.html',
      'git commit -m "Galerija slika"',
      'git switch main',
      'echo "Radno vreme: 7-20h" > radno-vreme.txt',
      'git add radno-vreme.txt',
      'git commit -m "Radno vreme"',
      'git switch galerija',
    ],
  },
  goal: { graph: true, branches: true, head: true },
  solution: ['git rebase main', 'git switch main', 'git merge galerija'],
}
