import type { Level } from './types'

export const add: Level = {
  id: 'add',
  setup: {
    worktree: { 'index.html': '<h1>Pekara Kifla</h1>\n', 'cene.txt': 'kifla 50\n' },
    commands: ['git init'],
  },
  goal: { index: true, used: ['status'] },
  solution: ['git status', 'git add index.html cene.txt'],
}
