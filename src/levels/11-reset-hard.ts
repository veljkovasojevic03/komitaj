import type { Level } from './types'

export const resetHard: Level = {
  id: 'reset-hard',
  setup: {
    worktree: { 'index.html': '<h1>Pekara Kifla</h1>\n', 'cene.txt': 'kifla 60\n' },
    commands: [
      'git init',
      'git add .',
      'git commit -m "Prva verzija sajta"',
      'echo "body { background: pink; }" > stil.css',
      'git add stil.css',
      'git commit -m "Proba: roze pozadina"',
      'echo "<h1>PEKARA!!!</h1>" > index.html',
    ],
  },
  goal: { graph: true, branches: true, head: true, index: true, worktree: true },
  solution: ['git reset --hard HEAD~1'],
}
