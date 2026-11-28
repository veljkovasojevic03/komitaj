import type { Level } from './types'

export const resetSoft: Level = {
  id: 'reset-soft',
  setup: {
    worktree: { 'index.html': '<h1>Pekara Kifla</h1>\n', 'cene.txt': 'kifla 60\n' },
    commands: [
      'git init',
      'git add .',
      'git commit -m "Prva verzija sajta"',
      'echo "Telefon: 011 123 456" > kontakt.txt',
      'git add kontakt.txt',
      'git commit -m "Kontakt, deo 1"',
      'echo "Adresa: Glavna 5" >> kontakt.txt',
      'git commit -am "Kontakt, deo 2"',
    ],
  },
  // Snapshots: the one new commit holds exactly what the two old ones did.
  goal: { graph: true, snapshots: true, branches: true, head: true },
  solution: ['git reset --soft HEAD~2', 'git commit -m "Stranica sa kontaktom"'],
}
