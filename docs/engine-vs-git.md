# Engine vs real git

The engine is checked against the real git CLI by `npm run git-compare` (scenarios in
`tests/git-compare/scenarios.ts`). For every step it compares stdout, stderr, exit code, branches,
HEAD, index and working tree. Object ids are computed exactly like git (SHA-1 of blob/tree/commit
objects), so commit hashes match 1:1.

Reference: git 2.53 (Windows dev machine). The harness runs git with an isolated config:
`init.defaultBranch=main`, `user.name=Ti`, `user.email=ti@example.com`, `log.decorate=short`,
`core.autocrlf=false`, and author/committer dates taken from the engine clock.

## Intentional differences

- **Flat projects.** Files live in one folder; names with `/` are rejected (no subdirectories).
- **Fixed identity and clock.** Author is always `Ti <ti@example.com>`, time zone +0100. The
  clock starts at 2026-01-15 10:00:00 and advances 60 s per commit, so hashes are deterministic.
- **Default branch is `main`**, as with `init.defaultBranch=main` (plain git still defaults to
  `master` with a hint).
- **`git log` shows decorations** (`(HEAD -> main)`), as git does in a terminal (piped output
  would not).
- **Rename detection is exact-content only.** Git also pairs files that are at least 50% similar.
- **`git commit` without `-m`** would open an editor in real git; the engine refuses with an
  explanation code (`commitNeedsMessage`) and no output.
- **Unsupported commands and flags** (e.g. `git merge` before Phase 2, `git log --graph`) print
  nothing from the engine; the UI shows a Serbian explanation instead.
- **Diff hunks** use plain Myers without git's indent heuristic. Output can differ in ambiguous
  cases (none found in the current scenarios).
- **Hint texts** follow git 2.53. Older git versions word some hints differently, so the harness
  may report differences on them.
