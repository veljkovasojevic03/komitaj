import type { Level } from './types'

export const init: Level = {
  id: 'init',
  setup: { worktree: { 'index.html': '<h1>Pekara Kifla</h1>\n' } },
  goal: { graph: true, branches: true, head: true },
  solution: ['git init'],
}
