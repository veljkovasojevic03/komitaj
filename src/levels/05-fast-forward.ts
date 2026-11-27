import type { Level } from './types'

export const fastForward: Level = {
  id: 'fast-forward',
  setup: {
    worktree: { 'index.html': '<h1>Pekara Kifla</h1>\n', 'cene.txt': 'kifla 50\n' },
    commands: [
      'git init',
      'git add .',
      'git commit -m "Prva verzija sajta"',
      'echo "kifla 60" > cene.txt',
      'git commit -am "Kifla 60 dinara"',
      'git switch -c jelovnik',
      'echo "Jelovnik: kifla, burek, pogača" > jelovnik.html',
      'git add jelovnik.html',
      'git commit -m "Stranica sa jelovnikom"',
    ],
  },
  goal: { graph: true, branches: true, head: true },
  solution: ['git switch main', 'git merge jelovnik'],
}
