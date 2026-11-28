# CLAUDE.md — Komitaj

Komitaj is a free, browser-only game that teaches Git (later GitHub) from zero, in Serbian (and English). The player types
real git commands into a simulated terminal; a commit graph animates live. Levels have story, intro, task,
3-step hints, stars; plus a sandbox. No backend: static SPA on GitHub Pages, progress in `localStorage`.
Full brief: `PROJECT_PROMPT.md` (local only, git-ignored). Talk to the user in Serbian (Latin); code/comments/commits/docs in English.
The user is learning Git: verify git behavior with tests or real git, never from memory alone.

## Current phase

**MVP complete (Phases 1-7 done and pushed). Phase 8 (fake GitHub) done and pushed. Phase 9
(English) done and pushed:** `src/i18n/en.ts` translates every key (typed
as `Dictionary`; `i18n.test.ts` checks that each text keeps the Serbian one's `{placeholders}`
and `` `code` `` spans). Language in Settings ("Srpski | English"), kept in `komitaj.lang`;
Serbian is always the default (many Serbian players keep the browser in English, so the
browser's language is not used); English only when chosen. `applyLanguage` sets `<html lang>` and the description; `App`
subscribes so every screen re-renders at once, keeping the game state (terminal notes
already printed stay in their language). The game world stays Serbian in both languages
(bakery names, file names, commit messages in setups, the login `ti`); English texts gloss
them where it helps ("torte (cakes)"). Real git output (`realCode`) is shared from sr.ts.
`tests/e2e/language.spec.ts` covers English (an English browser still starts in Serbian).

Phase 8 parts, for reference:

1. Done: engine remotes (clone, remote, fetch, push, pull, config pull.\*), `origin/*`, tracking,
   rejected push; `tests/git-compare/scenarios-remote.ts` against real bare repos. Colleague:
   `runAs` in the engine, `{ kolega: '...' }` setup steps and `setup.server` in levels. `git pull`
   on divergent branches behaves like git 2.53 (fails without `--no-rebase`/`--rebase`/config;
   Git for Windows sets `pull.rebase false` system-wide, so there a plain pull merges).
2. Done: `origin/*` labels on the map (dashed outline); `src/ui/depo/` (Depo tab next to Files,
   compact view + "Proširi" dialog; own transit look, never GitHub's branding, and it says
   "Depo je naš GitHub u igri"); sandbox start "Projekta na Depou"; Tab completion for remotes.
3. Done: levels 13-18 (clone, push, fetch, pull, rejected, push-upstream) on `src/levels/depo.ts`;
   goal aspects `server`, `remoteBranches`, `upstreams`; `meanwhile` (colleague steps after the
   player's first `git <x>`, shown as a "U međuvremenu" terminal note); `alternatives` (other
   accepted solutions); remote commands in the reference.
4. Done: `src/engine/depo.ts` (site actions, not git: pull requests, reviews, Merge button
   with a merge commit, forks; `writers` and `requireReview` on server repos, a 403 push for
   non-writers); levels 19-21 (pull-request, pr-conflict, fork). Level steps may be Depo actions
   (`Step = string | DepoAction`; `meanwhile` triggers `depo:<type>`, entries run in order),
   goal aspect `pulls`; Depo dialog tabs "Kod | Pull request-ovi", repo picker, Fork;
   `tests/e2e/steps.ts` clicks Depo steps, the keyboard test does them with keys.
5. Done: the final project "Radni dan u pekari" (`src/levels/project.ts`, `#/projekat`,
   `src/ui/project/`): 10 stages (clone, branch, commit, push + PR, review fix, colleague changes
   main → conflict, Merge, pull, revert a bug, delete branches). A stage is a `Playable` (a level
   without its own texts) that starts from the project setup plus the earlier stages' solutions,
   so "Kreni etapu ispočetka" resets only that stage. Texts in `project.stages.<id>` (title,
   task, hint1, hint2, why). Progress per stage in `komitaj.project` (latest moves and hints);
   stars for the whole project (`projectStars`). Always open, the terminus of the level list.

Push after each part, with the user's yes each time. Work one phase at a time; wait for user
confirmation before starting the next.

## Stack

Vite 8 + React 19 + TypeScript 6.0 (not 7: typescript-eslint supports `<6.1`), Motion 14 (`motion/react`),
Zustand 5, custom SVG graph, custom terminal component, Vitest 5, Playwright (Chromium in CI; Firefox,
WebKit and Edge locally), ESLint 10 (flat
config) + Prettier. Node 24 (`.nvmrc`). i18n: own typed dictionary (`src/i18n`, Serbian + English), no library.

## Structure

```
src/engine/   pure TS git simulator (no React/DOM/Node imports; enforced by ESLint)
src/levels/   one data file per level (NN-id.ts) + registry (index.ts) + goal.ts (matcher, stars)
src/ui/       React components and styles (graph/ layout + SVG map, terminal/, files/, depo/ (the Depo site), level/,
              screens/ home + level select, project/ the final project, store.ts game state,
              progress.ts + projectProgress.ts, route.ts hash routes,
              theme.css tokens, app.css + screens.css, explain.ts maps engine codes to texts)
src/i18n/     sr.ts (source of truth for keys), en.ts, t() / format() / setLanguage()
scripts/      dev scripts against a running app: screenshot.mjs (review shots), readme-media.mjs
              (docs/images + demo GIF, needs ffmpeg), og-image.mjs (public/og.png, touch icon)
PRODUCT.md, DESIGN.md, .impeccable/  product context, design system, design direction contract
tests/e2e/    Playwright tests (run against the production build)
tests/git-compare/  real-git harness + scenarios (vitest.git-compare.config.ts)
docs/engine-vs-git.md  intentional differences from real git (keep up to date)
```

Unit tests sit next to the code as `*.test.ts`.

## Commands

| Command                           | What                                                             |
| --------------------------------- | ---------------------------------------------------------------- |
| `npm run dev`                     | dev server (http://localhost:5173/komitaj/)                      |
| `npm test`                        | Vitest unit tests                                                |
| `npm run e2e`                     | Playwright e2e (builds, then serves via `vite preview` on :4173) |
| `npm run e2e:browsers`            | the same in Chromium, Firefox, WebKit and Edge                   |
| `npm run build`                   | typecheck + production build to `dist/`                          |
| `npm run lint` / `npm run format` | ESLint / Prettier                                                |
| `npm run git-compare`             | engine vs real git CLI on every scenario (needs git on PATH)     |

## Conventions

- Engine purity: `run(state, input)` returns new state + output lines + semantic events + exit code +
  explanation code (UI maps codes to Serbian text; the engine has no i18n). Input state is never mutated.
- Every new engine command or edge case gets a git-compare scenario; differences go in `docs/engine-vs-git.md`.
- Engine commands: init, add, status, commit, log, branch, switch, checkout, diff, merge, revert, reset,
  rebase (no conflicts), rm, clone, remote, fetch, push, pull, config (pull.rebase, pull.ff only);
  shell: touch, echo, cat, ls, rm, pwd, help, clear. The fake server is `RepoState.server`
  (bare repos by URL, `https://depo.komitaj/...`), shared with the colleague via `runAs`.
- Edit source files with the Edit tool, not shell one-liners (backticks in bash once ran a real git command).
- Commit messages containing double quotes: write them to a file and use `git commit -F <file>`
  (PowerShell 5.1 splits quoted text inside here-strings passed to native commands).
- All user-visible text goes through `t('key')`; never hard-code UI strings in components. A new
  key goes into both sr.ts and en.ts (the types and `i18n.test.ts` fail otherwise).
- Texts addressing the player are gender-neutral: no past-tense forms like "si mislio"/"prešao si";
  use present tense, passive or impersonal forms ("Sada si na grani", "Možda je trebalo git ...").
- Levels are data files (`src/levels/types.ts`): id, setup (worktree + engine commands), goal aspects,
  solution commands, optional `optimalMoves`/`twoStarMoves`, `meanwhile` (colleague steps during
  play) and `alternatives` (more accepted solutions). The target state = setup + solution (with the
  `meanwhile` steps), so every goal is reachable. Texts live in `sr.ts` under `levels.<id>` (title, summary, story, concept,
  analogy, task, hint1, hint2, learned, real, realCode); `` `code` `` in texts renders as code.
- Every level is covered automatically: `src/levels/levels.test.ts` and `tests/e2e/levels.spec.ts`
  iterate the registry. Check "Na tvom računaru" outputs against real git.
- Conventional Commits, small logical commits. Phase reports: done, how to check, test results, doubts.
- Commit locally as you go, but `git push` only at the end of a phase, after asking the user and getting a yes.

## Key decisions

- Goal check compares structure (DAG topology, branches, HEAD, optionally files/index), never hashes.
- Hashes are real git SHA-1 object ids (fixed identity `Ti <ti@example.com>`, clock +60 s per commit),
  so they match real git exactly; UI shows 7-hex short form. Moves count successful git commands, plus a
  merge that stops on a conflict (typos cost nothing). Goal aspect `resolved`: no merge in progress and
  no conflict markers in files or the last commit. 3★ at ≤ optimal, 2★ at ≤ optimal+2. Hints: step 2 caps at 2★, step 3 at 1★;
  hints survive a restart.
- Routes (hash): `#/` home, `#/nivoi` level list, `#/nivo/<id>` level, `#/projekat` final
  project, `#/peskovnik` sandbox (`#/dev` is an alias). Progress: `komitaj.progress` in
  localStorage (best stars, then fewest moves), `komitaj.project` for the project's stages.
- Settings (`src/ui/settings.ts`, gear in the top bar): language, theme system/light/dark, map
  side, sound (off by default; Web Audio tones in `sound.ts`), progress reset. Keys
  `komitaj.lang|theme|layout|sound`.
- Terminal: Tab completes commands, git subcommands, flags, branches and files, but only when the
  prompt has text (an empty prompt lets Tab move focus on). Phones (≤600px) get a dismissible notice
  and a single scrolling column.
- Accessibility: `tests/e2e/keyboard.spec.ts` plays the whole game with the keyboard only; keep it
  green. Text pairs pass 4.5:1, marks and focus 3:1 (the orange lane line is the one exception).
- Terminal output mimics real git (English) with an explanation in the UI language; UI Serbian
  Latin by default, English as the second language.
- Graph horizontal, left → right, colored lanes. Dark/light themes (system + toggle). Animations ≲0.5 s,
  respect `prefers-reduced-motion`. Sound off by default. Desktop first.
- Visual world: city transit map; DESIGN.md is the source of truth for tokens and rules (branches =
  coloured lines, commits = stations, HEAD = "Vi ste ovde"). Fonts Overpass + Overpass Mono (self-hosted).
  Read DESIGN.md before any UI work.
- Layout: the player chooses graph left or right (default left, remembered in localStorage); the
  switch moves into the settings panel in Phase 6.
- Hosting: GitHub Pages via `.github/workflows/ci.yml` (lint, format, typecheck, unit, git-compare, e2e, then deploy on
  `main`). Vite `base: '/komitaj/'`. Repo: github.com/veljkovasojevic03/komitaj (public, MIT).
  A failing check skips the deploy, so the live site stays old: check CI after every push.
- CI builds git 2.53.0 (cached) for git-compare: the engine mimics that version, and the
  runner's own git is newer and prints other hints. Moving to a newer git means updating the
  engine, the version in ci.yml and the docs together. On Linux the harness's server folder is
  `srv:` (with a colon), so missing repositories fail as for an address, like on Windows.
- Not in the game yet: rebase conflicts, stash, cherry-pick, tags.
