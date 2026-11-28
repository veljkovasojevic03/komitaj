// The command reference ("Komande"). Texts live in sr.ts under `ref.<id>`;
// each example is a short setup plus the commands shown, and its output is
// computed by the engine, so it always matches what the game prints.

import type { RepoState } from '../../engine'
import type { Dictionary } from '../../i18n'
import type { LevelId } from '../../levels'
import { clonedSite, depoSetup, DEPO_URL, publishSite } from '../../levels/depo'
import { startWorld } from '../../levels/goal'
import type { SetupStep } from '../../levels/types'

export type RefGroup = keyof Dictionary['ref']['groups']
export type RefId = keyof Dictionary['ref']['entries']

export interface RefEntry {
  id: RefId
  group: RefGroup
  /** Shown as the entry's title (code, not translated). */
  name: string
  example: {
    worktree?: Record<string, string>
    /** Start in `/home/ti` with the Depo (the setup then clones from it). */
    depo?: boolean
    /** Run first and not shown; may include the colleague's steps. */
    setup: SetupStep[]
    /** Run and shown with their output. */
    shown: string[]
  }
  /** The level that teaches it. */
  level?: LevelId
}

const site = { 'index.html': '<h1>Pekara Kifla</h1>\n', 'cene.txt': 'kifla 50\n' }
const firstCommit = ['git init', 'git add .', 'git commit -m "Prva verzija sajta"']
const twoCommits = [
  ...firstCommit,
  'echo "kifla 60" > cene.txt',
  'git commit -am "Kifla 60 dinara"',
]
const diverged = [
  ...firstCommit,
  'git switch -c akcija',
  'echo "Vikend: 10% popusta" > akcija.txt',
  'git add akcija.txt',
  'git commit -m "Najava akcije"',
  'git switch main',
  'echo "Radno vreme: 7-20h" > radno-vreme.txt',
  'git add radno-vreme.txt',
  'git commit -m "Radno vreme"',
]
const conflicting = [
  ...firstCommit,
  'git switch -c luka',
  'echo "kifla 55" > cene.txt',
  'git commit -am "Kifla 55"',
  'git switch main',
  'echo "kifla 60" > cene.txt',
  'git commit -am "Kifla 60"',
]

/** The colleague adds a commit and pushes it to the Depo. */
const kolegaPushes: SetupStep[] = [
  'echo "Radno vreme: 7-20h" > radno-vreme.txt',
  'git add .',
  'git commit -m "Radno vreme"',
  'git push',
].map((kolega) => ({ kolega }))

export const REF_GROUPS: RefGroup[] = [
  'start',
  'save',
  'branches',
  'merge',
  'undo',
  'history',
  'remote',
  'shell',
]

export const REFERENCE: RefEntry[] = [
  {
    id: 'init',
    group: 'start',
    name: 'git init',
    example: { worktree: site, setup: [], shown: ['git init'] },
    level: 'init',
  },
  {
    id: 'status',
    group: 'start',
    name: 'git status',
    example: {
      worktree: site,
      setup: ['git init', 'git add index.html'],
      shown: ['git status', 'git status -s'],
    },
    level: 'add',
  },
  {
    id: 'add',
    group: 'save',
    name: 'git add',
    example: { worktree: site, setup: ['git init'], shown: ['git add .', 'git status -s'] },
    level: 'add',
  },
  {
    id: 'commit',
    group: 'save',
    name: 'git commit',
    example: {
      worktree: site,
      setup: ['git init', 'git add .'],
      shown: ['git commit -m "Prva verzija sajta"'],
    },
    level: 'commit',
  },
  {
    id: 'log',
    group: 'save',
    name: 'git log',
    example: { worktree: site, setup: twoCommits, shown: ['git log --oneline'] },
    level: 'commit',
  },
  {
    id: 'diff',
    group: 'save',
    name: 'git diff',
    example: {
      worktree: site,
      setup: [...firstCommit, 'echo "kifla 60" > cene.txt'],
      shown: ['git diff'],
    },
  },
  {
    id: 'rm',
    group: 'save',
    name: 'git rm',
    example: { worktree: site, setup: firstCommit, shown: ['git rm cene.txt', 'git status -s'] },
  },
  {
    id: 'branch',
    group: 'branches',
    name: 'git branch',
    example: { worktree: site, setup: firstCommit, shown: ['git branch jelovnik', 'git branch'] },
    level: 'branch',
  },
  {
    id: 'switch',
    group: 'branches',
    name: 'git switch',
    example: { worktree: site, setup: firstCommit, shown: ['git switch -c jelovnik'] },
    level: 'branch',
  },
  {
    id: 'checkout',
    group: 'branches',
    name: 'git checkout',
    example: { worktree: site, setup: twoCommits, shown: ['git checkout HEAD~1'] },
    level: 'detached',
  },
  {
    id: 'merge',
    group: 'merge',
    name: 'git merge',
    example: { worktree: site, setup: diverged, shown: ['git merge akcija'] },
    level: 'merge',
  },
  {
    id: 'conflict',
    group: 'merge',
    name: 'Konflikt',
    example: { worktree: site, setup: conflicting, shown: ['git merge luka', 'cat cene.txt'] },
    level: 'conflict',
  },
  {
    id: 'revert',
    group: 'undo',
    name: 'git revert',
    example: { worktree: site, setup: twoCommits, shown: ['git revert HEAD'] },
    level: 'revert',
  },
  {
    id: 'reset',
    group: 'undo',
    name: 'git reset',
    example: {
      worktree: site,
      setup: twoCommits,
      shown: ['git reset --soft HEAD~1', 'git status -s'],
    },
    level: 'reset-soft',
  },
  {
    id: 'rebase',
    group: 'history',
    name: 'git rebase',
    example: {
      worktree: site,
      setup: [...diverged, 'git switch akcija'],
      shown: ['git rebase main', 'git log --oneline'],
    },
    level: 'rebase',
  },
  {
    id: 'clone',
    group: 'remote',
    name: 'git clone',
    example: {
      depo: true,
      setup: publishSite,
      shown: [`git clone ${DEPO_URL}`, 'git log --oneline'],
    },
    level: 'clone',
  },
  {
    id: 'push',
    group: 'remote',
    name: 'git push',
    example: {
      depo: true,
      setup: [...clonedSite, 'echo "burek 250" >> cene.txt', 'git commit -am "Burek"'],
      shown: ['git push', 'git switch -c akcija', 'git push -u origin akcija'],
    },
    level: 'push',
  },
  {
    id: 'fetch',
    group: 'remote',
    name: 'git fetch',
    example: {
      depo: true,
      setup: [...clonedSite, ...kolegaPushes],
      shown: ['git fetch', 'git status'],
    },
    level: 'fetch',
  },
  {
    id: 'pull',
    group: 'remote',
    name: 'git pull',
    example: { depo: true, setup: [...clonedSite, ...kolegaPushes], shown: ['git pull'] },
    level: 'pull',
  },
  {
    id: 'remote',
    group: 'remote',
    name: 'git remote',
    example: { depo: true, setup: clonedSite, shown: ['git remote -v', 'git branch -vv'] },
  },
  {
    id: 'files',
    group: 'shell',
    name: 'touch, echo, cat, ls, rm',
    example: {
      setup: [],
      shown: ['echo "kifla 60" > cene.txt', 'echo "burek 200" >> cene.txt', 'cat cene.txt', 'ls'],
    },
  },
]

/** The repository an example starts from (also the sandbox start for "Probaj"). */
export function exampleStart(entry: RefEntry): RepoState {
  const { worktree, depo, setup } = entry.example
  return startWorld({ setup: depo ? depoSetup(setup) : { worktree, commands: setup } }).player
}
