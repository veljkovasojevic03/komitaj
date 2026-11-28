import type { Level } from './types'

export const conflict: Level = {
  id: 'conflict',
  setup: {
    worktree: { 'index.html': '<h1>Pekara Kifla</h1>\n', 'cene.txt': 'kifla 50\nburek 200\n' },
    commands: [
      'git init',
      'git add .',
      'git commit -m "Prva verzija sajta"',
      'git switch -c luka',
      'echo "kifla 55" > cene.txt',
      'echo "burek 200" >> cene.txt',
      'git commit -am "Kifla 55 dinara"',
      'git switch main',
      'echo "kifla 60" > cene.txt',
      'echo "burek 200" >> cene.txt',
      'git commit -am "Kifla 60 dinara"',
    ],
  },
  // Any resolution counts, as long as no conflict markers are left.
  goal: { graph: true, branches: true, head: true, resolved: true },
  solution: [
    'git merge luka',
    'echo "kifla 60" > cene.txt',
    'echo "burek 200" >> cene.txt',
    'git add cene.txt',
    'git commit -m "Spojene cene, kifla 60"',
  ],
}
