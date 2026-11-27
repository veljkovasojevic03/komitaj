# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Serbian-speaking beginners who have never used Git: students, junior developers and self-taught
programmers. They play alone, on a laptop or desktop, usually in short sessions between other
work or study. Their job: understand what Git actually does (snapshots, branches as pointers,
HEAD, the staging area) well enough to use it in real projects and to stop being afraid of it.

## Product Purpose

Komitaj is a free, browser-only game that teaches Git from zero, in Serbian (Latin script). The
player types real git commands into a simulated terminal and watches a commit graph change live.
Success: a player finishes the levels, can predict what a command will do to the graph before
running it, and can repeat the same commands in a real terminal.

## Positioning

The terminal is real git, not a lookalike: the engine computes git's actual object hashes and is
tested against the real git CLI, so output, hashes and repository state match what the player
will see on their own computer. Everything is in Serbian, with a short explanation under every
command's (English) git output.

## Operating Context

- Each level: short concept intro with a real-life analogy, optional mini demo, a task with a
  target graph, then a "what you learned" screen showing the same thing in a real terminal.
- Story: the player works on a made-up website for a local bakery; levels are realistic
  situations from that work (a colleague changed the same file, a release needs undoing, ...).
- Tools on screen: the terminal (history, Tab completion), the commit graph, a task panel, a
  file panel with a mini editor (used to resolve merge conflicts), and a 3-step hint button.
- Sandbox mode: the same engine and UI with no goal.

## Capabilities and Constraints

- No accounts, no backend, no analytics; progress is stored in `localStorage` and the game works
  without it. Hosted free on GitHub Pages.
- Desktop first, tablet usable; phones get a "best on a computer" notice and a basic view.
- UI text in Serbian Latin through an i18n layer (English planned later). Git output stays in
  English, as in real git.
- Simulated commands: init, add, status, commit, log, branch, switch, checkout, diff, merge
  (with conflicts), revert, reset, rebase (no conflicts), rm; shell helpers touch, echo, cat, ls,
  rm, pwd, help, clear.
- Moves count git commands only; stars 1-3 per level; hints cap stars. No undo (players learn
  reset/revert instead).
- Original work: must not copy the look, levels or text of existing Git learning tools.

## Brand Commitments

- Name: Komitaj.
- Voice: a relaxed mentor. Addresses the player as "ti", warm and clear, an occasional light
  joke, never preachy. Mistakes are explained without judgment ("Da li si mislio `git commit`?").
- Public portfolio project of its author: quality of the engine and of the UI is part of the
  point.

## Evidence on Hand

- Working engine with real-git comparison harness (`tests/git-compare/`), documented differences
  in `docs/engine-vs-git.md`.
- No users, testimonials, screenshots or metrics exist yet; do not invent any.

## Product Principles

1. Make the invisible visible: every command's effect on commits, branches, HEAD and the index is
   shown, not described.
2. Real git or nothing: what works in the game works the same on the player's computer.
3. Never punish curiosity: errors teach, the sandbox invites experimenting, every level is open.
4. Short and kind: small steps, short texts, Serbian first.

## Accessibility & Inclusion

Full keyboard play, good contrast in both themes, visible focus states, and `prefers-reduced-motion`
respected (animations are part of teaching, so reduced motion must still show the state change).
Sound is off by default.
