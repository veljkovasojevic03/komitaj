import type { Level } from './types'

export const commit: Level = {
  id: 'commit',
  setup: {
    worktree: { 'index.html': '<h1>Pekara Kifla</h1>\n', 'cene.txt': 'kifla 50\n' },
    commands: ['git init', 'git add .'],
  },
  // Topology only: the player may word the price change differently.
  goal: { graph: true, branches: true, head: true, used: ['log'] },
  solution: [
    'git commit -m "Prva verzija sajta"',
    'echo "kifla 60" > cene.txt',
    'git add cene.txt',
    'git commit -m "Kifla 60 dinara"',
    'git log',
  ],
}
