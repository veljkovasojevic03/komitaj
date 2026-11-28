# Komitaj

**A free browser game that teaches Git from zero, in Serbian and English.** You type real git commands into a
terminal, and the repository is drawn as a city transit map: branches are coloured lines, commits
are stations, merges are interchanges, and HEAD is the red "Vi ste ovde" (you are here) marker.

**Play:** https://veljkovasojevic03.github.io/komitaj/ (no install, no account; progress stays in your browser)

![A branch, a commit on it and a merge, typed in the sandbox](docs/images/demo.gif)

## What is in it

- **21 levels** with a small story (a website for the "Kifla" bakery), each with a concept intro, a
  real-life analogy, a task, three-step hints, stars, and a closing "on your computer" section that
  shows the same commands in a real terminal: `init`, `add`/`status`, `commit`/`log`, branches,
  fast-forward and three-way merges, a merge conflict solved in the built-in editor, `revert`,
  detached HEAD, `reset --soft` and `--hard`, and `rebase`; then teamwork: `clone`, `push`,
  `fetch`, `pull`, a rejected push, `push -u`, pull requests with review, a pull request
  conflict and a fork.
- **The Depo**, the game's stand-in for GitHub, beside the files: the server's history and files,
  pull requests, reviews, the Merge button and forks. A scripted colleague pushes, reviews and
  merges while you play.
- **A final project**: one work day at the bakery in 10 stages that use everything together, each
  with its task, hints and a "why now" line; progress is kept per stage.
- **A sandbox** with no goal, starting from an empty folder, a finished bakery repository or a
  project on the Depo.
- **Terminal output that matches real git** (English, as you will see it later), with a Serbian
  explanation under every command, Tab completion and "did you mean" suggestions.
- **Commit hashes identical to real git**: the engine builds real SHA-1 object ids.
- **Serbian and English**, switched in the settings at any time (the first visit follows the
  browser's language).
- Light and dark themes, optional sound, keyboard-only play, reduced-motion support.

| Level                                             | Merge conflict in the editor (dark theme)                   |
| ------------------------------------------------- | ----------------------------------------------------------- |
| ![A level in progress](docs/images/level.png)     | ![A conflict being resolved](docs/images/conflict-dark.png) |
| **Level solved**                                  | **Level list**                                              |
| ![The level complete panel](docs/images/done.png) | ![All levels as stops on one line](docs/images/levels.png)  |

## Run locally

Requires Node 24+ and, for the git comparison tests, git on your PATH.

```sh
npm install
npm run dev            # http://localhost:5173/komitaj/
npm test               # unit tests (Vitest)
npm run e2e            # end-to-end tests in Chromium (Playwright, against the production build)
npm run e2e:browsers   # the same in Chromium, Firefox, WebKit and Edge
npm run git-compare    # every engine scenario replayed against the real git CLI
npm run build          # type check + production build into dist/
```

Run `npx playwright install chromium` once before the first e2e run (add `firefox webkit` for
`e2e:browsers`).

## How it works

```
src/engine/   pure TypeScript git simulator: no React, DOM or Node imports (enforced by ESLint)
src/levels/   one data file per level, the registry, and the goal matcher
src/ui/       React screens: transit-map graph (SVG + Motion), terminal, editor, settings
src/i18n/     typed dictionary (Serbian); every UI and level text goes through t('key')
tests/        Playwright e2e and the real-git comparison harness
```

**Engine.** `run(state, input)` takes a command string and an immutable repository state (objects,
refs, HEAD, index, working tree, merge state) and returns the new state, git's output lines, an exit
code, semantic events (`commitCreated`, `branchMoved`, `mergeConflict`, ...) and an explanation code.
The UI animates the map from the events and turns the code into Serbian text, so the engine stays
free of UI and language. It covers `init`, `add`, `status`, `commit`, `log`, `branch`, `switch`,
`checkout`, `diff`, `merge` (fast-forward, three-way, line-based conflicts with real markers,
`--abort`), `revert`, `reset`, `rebase` (without conflicts) and `rm`, plus `touch`, `echo`, `cat`,
`ls`, `rm`, `help` and `clear`.

**Real-git comparison.** `npm run git-compare` replays every scenario in
`tests/git-compare/scenarios*.ts` in a temporary folder with the real git CLI (isolated config,
fixed identity and dates) and compares stdout, stderr, exit codes, branches, HEAD, the index
(including conflict stages), `ORIG_HEAD`, `MERGE_HEAD` and the working tree after every step.
Intentional differences are listed in [docs/engine-vs-git.md](docs/engine-vs-git.md).

**Goal matching.** A level's target is its start state with the solution applied. The matcher never
compares commit hashes (players write their own messages); it gives every commit a canonical id from
the shape of its history and compares the commit graph, branches and HEAD, and, when a level asks
for it, snapshots, the index, the working tree, commands used, or a resolved conflict.

**UI.** React 19 with a small Zustand store, a custom SVG transit-map layout (time left to right,
one lane per branch), Motion for the animations (with `LazyMotion`, about 143 kB gzipped in total),
and no router library: hash routes work on GitHub Pages as they are. Design tokens and rules live in
[DESIGN.md](DESIGN.md).

## Adding a level

1. **Data file.** Create `src/levels/NN-my-level.ts`:

   ```ts
   import type { Level } from './types'

   export const revert: Level = {
     id: 'revert', // also the URL: #/nivo/revert
     setup: {
       worktree: { 'index.html': '<h1>Pekara Kifla</h1>\n' },
       // Real commands run through the engine; each must succeed.
       commands: ['git init', 'git add .', 'git commit -m "Prva verzija sajta"' /* ... */],
     },
     // Which parts of the player's repo must match the target (see src/levels/types.ts):
     // graph, snapshots, branches, head, index, worktree, used, resolved.
     goal: { graph: true, snapshots: true, branches: true, head: true, used: ['revert'] },
     // Solves the level; shown by hint 3 and played by the tests.
     solution: ['git revert HEAD~1'],
     // optimalMoves / twoStarMoves default to the git commands in `solution` / optimal + 2.
   }
   ```

2. **Register it** in `src/levels/index.ts` (the array order is the recommended order).
3. **Write its texts** in `src/i18n/sr.ts` under `levels.<id>`: `title`, `summary`, `story`,
   `concept`, `analogy`, `task`, `hint1`, `hint2`, `learned` (one point per line), `real` and
   `realCode`. Text in `` `backticks` `` renders as code. A missing field is a type error.
   Translate them in `src/i18n/en.ts` too (`realCode: real('<id>')` reuses the git output).
4. **Check the "on your computer" output** (`realCode`) against real git.
5. **Run the tests.** Nothing to add: `src/levels/levels.test.ts` checks that every level is
   unsolved at the start, solved by its solution with three stars, and has all its texts, and
   `tests/e2e/levels.spec.ts` plays every solution in the browser.

If the level needs a new engine command or edge case, add a git-compare scenario for it.

## License

[MIT](LICENSE)
