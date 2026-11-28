# Engine vs real git

The engine is checked against the real git CLI by `npm run git-compare` (scenarios in
`tests/git-compare/scenarios*.ts`). For every step it compares stdout, stderr, exit code,
branches, HEAD, index (including conflict stages 1-3), `ORIG_HEAD`, `MERGE_HEAD` and the working
tree. Object ids are computed exactly like git (SHA-1 of blob/tree/commit objects), so commit
hashes match 1:1, also after merges, reverts and rebases.

Reference: git 2.53 locally; CI runs the same scenarios on GitHub's Ubuntu runner. The harness runs
git with an isolated config: `init.defaultBranch=main`, `user.name=Ti`, `user.email=ti@example.com`,
`log.decorate=short`, `core.autocrlf=false`, `GIT_EDITOR=true` (prepared messages are accepted as
if saved in an editor), and author/committer dates taken from the engine clock. Progress output
written with `\r` is compared as a terminal shows it (only the text after the last `\r`).

## Intentional differences

- **Flat projects.** Files live in one folder; names with `/` are rejected (no subdirectories).
- **Fixed identity and clock.** Author is always `Ti <ti@example.com>`, time zone +0100. The
  clock starts at 2026-01-15 10:00:00 and advances 60 s per command that creates commits, so
  hashes are deterministic. Rebased commits keep their author time, like git.
- **Default branch is `main`**, as with `init.defaultBranch=main`.
- **`git log` shows decorations** (`(HEAD -> main)`), as git does in a terminal.
- **Rename detection is exact-content only.** Git also pairs files that are at least 50% similar.
- **No editor.** `git commit` without `-m` refuses with an explanation code
  (`commitNeedsMessage`), except while concluding a merge, where it uses the prepared merge
  message (like saving the editor unchanged). `git revert` always uses its default message.
- **Conflicts are simulated for `git merge` only.** A `rebase` or `revert` that would conflict
  stops with an explanation code (`rebaseConflictUnsupported`, `revertConflictUnsupported`) and
  leaves the repository exactly as it was. Real git would stop half-way with conflict markers.
  `git rebase --continue/--abort/--skip` therefore always report "no rebase in progress".
- **`git diff` during a conflict** shows nothing for conflicted files. Real git prints a
  combined diff (`diff --cc`).
- **Rebase drops merge commits** (git's default) and skips commits whose exact change already
  exists upstream (a simplified patch-id: same paths with the same before/after content).
- **No partial commits.** `git commit <paths>` reports unmatched pathspecs exactly like git (the
  usual cause is an unquoted message, `-m Prva verzija`), but committing only some files is not
  simulated.
- **`git merge` without a branch** fails like git without an upstream ("No remote for the current
  branch."), since Komitaj repos have no remotes yet.
- **Unsupported commands and flags** (e.g. `git stash`, `git log --graph`) print nothing from the
  engine; the UI shows a Serbian explanation instead.
- **Diff hunks** use plain Myers without git's indent heuristic. Output can differ in ambiguous
  cases (none found in the current scenarios).
- **Hint texts** follow git 2.53. Older git versions word some hints differently.
