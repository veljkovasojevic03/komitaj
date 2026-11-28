import type { Level } from './types'

export const revert: Level = {
  id: 'revert',
  setup: {
    worktree: { 'index.html': '<h1>Pekara Kifla</h1>\n', 'cene.txt': 'kifla 60\n' },
    commands: [
      'git init',
      'git add .',
      'git commit -m "Prva verzija sajta"',
      'echo "Akcija: sve za 1 dinar!" > akcija.txt',
      'git add akcija.txt',
      'git commit -m "Akcija za vikend"',
      'echo "Radno vreme: 7-20h" > radno-vreme.txt',
      'git add radno-vreme.txt',
      'git commit -m "Radno vreme"',
    ],
  },
  // Snapshots: the new commit must really undo the price mistake.
  goal: { graph: true, snapshots: true, branches: true, head: true, used: ['revert'] },
  solution: ['git revert HEAD~1'],
}
