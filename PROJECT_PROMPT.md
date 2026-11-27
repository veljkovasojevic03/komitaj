# PROJECT_PROMPT — Komitaj

You are starting a brand-new project from an empty folder (`e:\Projekti\gamegit`, Windows 11, PowerShell available).
This document is your complete brief. You know nothing else about the project. Read it fully before doing anything.

**Language:** talk to the user in **Serbian (Latin script)**. Code, comments, commit messages and docs are in English.
The game's UI text is in Serbian (Latin), going through an i18n layer (see Decisions).

**About the user:** they are a developer (has used React, Next.js, Supabase, Vercel, Laravel, Kotlin) but **does not know
Git or GitHub yet**, and is building this partly to learn them. So you must be the source of truth on how real Git behaves, and
verify it with tests, never from memory alone. If you are unsure, say so. Never claim something works unless it was tested.

---

## 1. Project summary

**Komitaj** is a free, browser-only game that teaches Git (and later GitHub) **from zero, in Serbian**.

- The player types real git commands into a simulated terminal. A visual commit/branch graph next to it updates live
  with short, expressive animations (commits pop in, branches slide, merges join lines).
- The game is built from levels. Each level has a short concept explanation, a small story situation, a starting repository state and a target
  state. The game checks the goal automatically. There is a 3-step hint button, a move counter with 1-3 stars, and a restart button.
- There is also a **sandbox mode**: a free repository with no goal, for experimenting.
- **Audience:** Serbian-speaking beginners who have never used Git (students, juniors, self-taught), including the user.
- **Goals:** (1) make Git's invisible model (snapshots, branches as pointers, HEAD, the index) visible and memorable;
  (2) be a polished **portfolio project** (public repo, clean engine, beautiful UI); (3) be a bridge to real Git:
  terminal output looks like real git, and each level ends with "how this looks on your computer".
- **Constraints:** no accounts, no database, no backend. Everything runs in the browser, progress is kept in `localStorage`,
  hosting is free.

**Out of scope for the MVP** (planned later or backlog, do not build early):
- Fake GitHub (remote repos, clone/push/pull/fetch, fork, pull requests, review, Merge button, PR conflict puzzle): first post-MVP phase.
- English translation: second post-MVP phase. The i18n architecture exists from day one, though.
- `rebase` with conflicts (`--continue` / `--abort`), `rebase -i`, `stash`, `cherry-pick`, `tag`: backlog.
- In-app level editor, analytics, accounts, leaderboards, full mobile support, custom domain: backlog.

This is an original game in the "learn git interactively" genre. Do not copy the look, levels or text of existing
tools (e.g. Learn Git Branching, Oh My Git!).

---

## 2. Decisions

### Learning design
- **Teaches from zero.** Each level flows like this:
  1. Concept intro: 3-4 sentences plus a real-life analogy (e.g. a commit is a snapshot, a branch is a sticky note on a snapshot).
  2. Optional mini demo: the game runs a command and the player watches the graph change.
  3. The task.
  4. A short "what you learned" screen and how the same thing looks in a real terminal.
- **Story tone:** a small ongoing story. The player works on a made-up project (pick something friendly, e.g. a
  website for a bakery), and levels are realistic situations ("a colleague changed the same file...").
- **Terminal output** mimics real git (English), and a short **Serbian explanation** appears under or next to it.
- **UI in Latin script.**
- **Content authoring:** you (Claude) write the story, explanations and hints. Every level must be proven solvable by
  an automated test. The user reads levels as a beginner and reports what is unclear.

### MVP levels (~11-12, in this order; final count is up to you, within reason)
1. What is a repository: `git init`
2. Staging: `git add` and `git status`
3. `git commit` (and `git log`)
4. Branches: `git branch`, `git switch` / `git checkout`
5. `git merge` (fast-forward and three-way)
6. Merge conflict: resolved as a puzzle in the in-game file editor, then `git add` + `git commit`
7. `git revert`
8. Checkout of a commit / detached HEAD
9. `git reset` (`--soft`, `--mixed`, `--hard`)
10. `git rebase` (**no conflicts** in MVP levels; harder levels go last)

Split concepts into extra levels where it helps beginners (e.g. two merge levels).

### Game mechanics
- **Hints:** progressive, 3 steps: (1) concept nudge, (2) which command, (3) exact solution. Taking hints caps the stars
  (suggested: step 2 caps at 2 stars, step 3 at 1 star; tunable).
- **Moves and stars:** count git commands only (shell helpers and editor edits don't count). 3 stars if at or under the level's
  `optimalMoves`, then fewer (thresholds are per-level data with sensible defaults).
- **Goal check:** compare **structure, not hashes**, because players write their own commit messages. Compare the commit DAG
  reachable from refs (topology), branch names and positions, HEAD (attached/detached), and optionally working tree / index
  / file contents when the level says so. Each level declares which aspects matter.
- **Level target display:** a small target graph in a corner plus a text description of the task. Click to enlarge.
- **Progress:** recommended order, but every level is visible and can be skipped. Progress lives in `localStorage` (wrapped in
  try/catch, and the game works without it). There is a "reset progress" button.
- **Restart level** button. There is no undo (real Git has none; the player learns reset/revert instead).
- **Sandbox mode** in the MVP: the same engine and UI with no goal.

### Simulated environment
- **Real files:** the simulator models files and their contents. Each commit stores a snapshot, and there is an index (staging area)
  and a working tree. `status`, `diff`, real three-way merges and conflict markers all work. Text files only, small.
- **Editing files:** a mini editor that opens when you click a file in the file panel, plus basic shell commands in the terminal:
  `touch`, `echo "text" > file`, `echo "text" >> file`, `cat`, `ls`, `rm`, plus `help` and `clear`.
- **Deterministic short hashes** (e.g. 7 hex chars derived from content + a counter) so hints and tests are stable.
- **Terminal UX:** command history (↑/↓), Tab completion (commands, branch names, file names), smart errors in Serbian
  ("Da li si mislio `git commit`?" plus an explanation of what went wrong).
- Unsupported commands or flags give a friendly Serbian message saying they are not part of the game (yet).

### Design
- **Layout:** two columns, the graph and the terminal (with task panel and file panel). Whether the graph is on the left or the right is
  **decided with the user on a real mockup** in the design phase.
- **Graph:** horizontal, time flows left → right, branches are colored lanes.
- **Themes:** dark + light, following the system setting, with a toggle.
- **Animations:** expressive but short (≲0.5 s). Commits pop in with a spring, branch labels slide, merge lines draw in.
  Must respect `prefers-reduced-motion`.
- **Sound:** small effects (commit, level complete), **off by default**, toggled in settings.
- **Devices:** desktop first, tablet usable. On phones, show a "best on a computer" notice plus a basic view.
- **Accessibility:** full keyboard use, good contrast in both themes, visible focus states, reduced motion.
- **Look:** clean, modern, original, not generic "AI template". Use design skills/guidance if available in your
  environment.
- **Name:** "Komitaj". Check that the GitHub repo name is free. Domain: free `<user>.github.io/komitaj` for now.

### Tech stack (verify current versions and docs before installing; don't assume)
- **Vite + React + TypeScript** (static SPA, no server). Why: the user knows React, and Next.js SSR/routing adds nothing here.
- **Motion** (the React animation library formerly known as Framer Motion) for animations.
- **Graph rendering:** custom SVG components, with layout computed by our own code.
- **Terminal:** custom React component (not xterm.js), for full styling control, Tab completion and inline explanations.
- **State:** your choice of a small store (e.g. Zustand) or React state. Keep it simple and explain the choice.
- **i18n:** all UI and level text goes through typed translation keys from day one (Serbian only for now).
  Pick a lightweight approach (a typed dictionary or a small library) and justify it.
- **Testing:** Vitest (engine unit tests), a **real-git comparison harness**, and Playwright (an e2e test that solves every level).
- **Lint/format:** ESLint + Prettier.

### Architecture principles
- **The engine is a pure TypeScript module** (`src/engine/`) with zero React/DOM imports. Input is a command string plus
  the repo state. Output is the new state plus terminal output plus a list of **semantic events** (`commitCreated`, `branchMoved`,
  `headDetached`, `mergeConflict`, ...) that the UI uses to drive animations.
- Levels are **data files** (one TS file per level): id, i18n keys for story/intro/task/hints/outro, initial state (built
  with a small builder DSL or a sequence of setup commands), goal spec (which aspects to compare), `optimalMoves`,
  solution command list (used by hint 3 and by tests).
- **Correctness harness:** a dev-only Node script/test that runs the same command scenarios in a temporary directory with the
  **real git CLI** (fixed author/committer name, email and dates via env vars), then normalizes and compares commit topology,
  branch pointers, HEAD, file contents and status with the engine. Requires git installed on the dev machine.
  Document any intentional differences.

### Hosting, repo and git workflow
- **Hosting:** GitHub Pages, deployed by a GitHub Actions workflow on push to `main`. Set Vite's `base` correctly for
  the `/komitaj/` path. Verify current GitHub Pages limits and terms in the official docs.
- **Repo:** public, **MIT license**, with a good README (what it is, GIF/screenshot, how to run, how levels are defined).
- **No analytics** in the MVP.
- **Claude does the git work** on this project (commits, branches if useful, pushes). Use small, logical commits with
  Conventional Commit messages. **In every phase report, list the git commands you ran, with one sentence each on why.** The user
  is learning Git from this.
- In Phase 0, check whether git and the GitHub CLI (`gh`) are installed and whether the user has a GitHub account and is
  logged in. If not, guide them step by step in Serbian, since they have never done this.

---

## 3. Phase 0 instructions: project memory files

In Phase 0, create:
- **`CLAUDE.md`**, short and concrete: project summary (3-5 lines), stack, folder structure, commands (dev, build, test,
  e2e, git-compare, lint), conventions (engine purity, i18n keys only, level file format, tests required per level),
  key decisions (a compact version of section 2), and **current phase**.
- **`AGENTS.md`**: a few lines saying the project instructions live in `CLAUDE.md`, and to read it first.

Keep `CLAUDE.md` short. Whenever a decision changes during any phase, update `CLAUDE.md` immediately, and **remove outdated
information** instead of only appending.

---

## 4. Phased plan

### Phase 0: Setup and deploy pipeline
- Check tools (Node LTS, git, gh) and the GitHub account; guide the user if anything is missing.
- Scaffold Vite + React + TS; add ESLint, Prettier, Vitest, Playwright; set up the folder structure
  (`src/engine`, `src/levels`, `src/ui`, `src/i18n`, `scripts/`, `tests/`).
- Add `CLAUDE.md`, `AGENTS.md`, `LICENSE` (MIT) and a stub `README.md`.
- Create the public GitHub repo `komitaj` (check the name), push, and add a GitHub Actions workflow that builds, runs tests and
  deploys to GitHub Pages.
- **Done when:** the placeholder page is live at the Pages URL, CI is green, and `npm run dev`, `npm test` and `npm run build` work locally.

### Phase 1: Engine core
- Data model: blobs/trees (simplified), commits, refs, HEAD, index, working tree; deterministic hashes.
- Command parser (quoting, flags) and the shell helpers (`touch`, `echo >`/`>>`, `cat`, `ls`, `rm`, `help`, `clear`).
- Git commands: `init`, `add` (files, `.`), `status`, `commit -m`, `log` (incl. `--oneline`), `branch` (list/create/delete),
  `switch` / `switch -c`, `checkout <branch>` / `checkout -b`, `diff` (working tree vs index, basic).
- Semantic event output for each command.
- Unit tests plus the **real-git comparison harness** with initial scenarios.
- **Done when:** all listed commands pass unit tests, and the comparison harness matches real git on the scenarios (or documented
  differences exist).

### Phase 2: Engine advanced
- `merge` (fast-forward, three-way, line-based conflicts with real conflict markers, `merge --abort`), resolving
  conflicts by editing plus `add` plus `commit`.
- `checkout <commit>` (detached HEAD with git-like warning), `revert`, `reset --soft/--mixed/--hard`.
- `rebase <branch>` without conflicts. If a conflict would occur, stop with a clear Serbian message that this isn't supported
  yet, and leave the state unchanged.
- More harness scenarios for all of the above.
- **Done when:** unit tests and the harness pass for every MVP command.

### Phase 3: Design system, app shell and graph
- Design tokens (colors per branch lane, typography, spacing), dark/light themes with system detection and a toggle.
- Two **layout mockups** (graph left vs right) with real components. **The user picks one.**
- Graph renderer: lane layout algorithm, commit nodes, branch/HEAD labels, merge lines. Animations are driven by engine events,
  and reduced motion is respected.
- A terminal component (input, output, history ↑/↓) wired to the engine, plus a file panel and the mini editor.
- A temporary dev page where you can type commands and watch the graph animate.
- **Done when:** the user can type commands in the browser and see the graph animate correctly, both themes look good,
  and the user has approved the layout.

### Phase 4: Level system and first levels
- Level file format, i18n keys, goal matcher (structural comparison), move counter, stars, 3-step hints, restart level.
- Screens: home, level select (all visible, recommended order), level intro, level play, level complete
  ("what you learned" plus the real terminal equivalent).
- Progress in `localStorage` with a safe fallback, and a reset-progress button.
- Story setup, then levels 1-5 (init, add/status, commit/log, branches, merge).
- Playwright e2e test that solves each level via its solution commands; unit tests for the goal matcher.
- **Done when:** levels 1-5 are playable end to end on the deployed site, e2e passes, and the user has read the texts and given
  feedback (applied).

### Phase 5: Remaining MVP levels
- Merge conflict level(s) with conflict resolution in the editor (clear highlighting of conflict markers).
- Levels: revert, detached HEAD, reset, rebase (no conflicts).
- e2e solve tests for every level.
- **Done when:** all MVP levels are playable on the deployed site, all tests pass, and the user's text feedback is applied.

### Phase 6: Sandbox, terminal polish, sound, accessibility
- Sandbox mode.
- Tab completion, smart Serbian errors ("Da li si mislio ...?"), friendly messages for unsupported commands.
- Sound effects (off by default), settings panel (theme, sound, reset progress).
- Phone notice plus basic view, and tablet check.
- Accessibility pass (keyboard-only playthrough, contrast, focus, reduced motion).
- **Done when:** the user can finish the whole game with the keyboard only, sandbox works, and settings persist.

### Phase 7: Launch polish
- README with GIF/screenshots, architecture overview and level-authoring guide; meta/OG tags; favicon.
- Performance check (bundle size, animation smoothness) and cross-browser check (Chrome, Firefox, Edge, Safari if
  possible).
- Final QA playthrough by the user.
- **Done when:** the deployed site is something the user is happy to put in their portfolio.

### Post-MVP Phase 8: Fake GitHub
Full flow: a fake GitHub repo page, `clone`, `remote`, `push`, `pull`, `fetch`, `origin/*` branches in the graph, fork, opening a
pull request, a review comment, the Merge button, and a PR merge conflict as a puzzle. New levels for each. Plan the details with the user
at the start of this phase.

### Post-MVP Phase 9: English
Translate all UI and level texts, add a language switch (SR/EN) that persists.

### Backlog (not planned)
Rebase with conflicts and `rebase -i`, stash, cherry-pick, tags, level editor, privacy-friendly analytics, custom domain.

---

## 5. Execution rules
- Work on **one phase at a time**. Don't start the next phase on your own.
- At the start of a phase, briefly state the plan for it (in Serbian). Ask only when something is genuinely unclear.
- At the end of each phase, report in Serbian:
  1. what was done;
  2. **how the user can check it** (exact commands and/or URL and what to look for);
  3. test results (real output; if something fails or was skipped, say so);
  4. **git commands you ran and why** (one sentence each);
  5. anything you are unsure about.
- Then **update `CLAUDE.md`** (current phase, changed decisions, removed outdated info) and **wait for the user's
  confirmation** before the next phase.
- Whenever a decision changes during a phase, update `CLAUDE.md` right away. Keep it short.
- Check current docs/versions/limits instead of assuming (Vite, Motion, GitHub Pages/Actions, Playwright).
