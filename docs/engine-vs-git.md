# Engine vs real git

The engine is checked against the real git CLI by `npm run git-compare` (scenarios in
`tests/git-compare/scenarios*.ts`). For every step it compares stdout, stderr, exit code,
branches, HEAD, index (including conflict stages 1-3), `ORIG_HEAD`, `MERGE_HEAD`, the working
tree, remotes, remote-tracking refs (including `origin/HEAD`), upstream and `pull.*` config, and
the branches and HEAD of every bare repository on the fake server. Object ids are computed
exactly like git (SHA-1 of blob/tree/commit objects), so commit hashes match 1:1, also after
merges, reverts and rebases.

Reference: git 2.53 locally; CI runs the same scenarios on GitHub's Ubuntu runner. The harness runs
git with an isolated config: `init.defaultBranch=main`, `user.name=Ti`, `user.email=ti@example.com`,
`log.decorate=short`, `core.autocrlf=false`, `GIT_EDITOR=true` (prepared messages are accepted as
if saved in an editor), and author/committer dates taken from the engine clock. Progress output
written with `\r` is compared as a terminal shows it (only the text after the last `\r`).

Remote scenarios (`scenarios-remote.ts`) add directives: `@server kifla/pekara.git` creates an
empty bare repository, `@kolega <command>` runs a command as the colleague (`Kolega
<kolega@example.com>`, own folder `/home/kolega/...`, same server and clock), and `@cd <path>`
starts an actor in another folder. The game's server URL `https://depo.komitaj/` is replaced by a
real folder path for both the engine and git, so the URL that `git pull` writes into merge
messages (and therefore every hash) is the same on both sides.

## Intentional differences

- **Flat projects.** Files live in one folder; names with `/` are rejected (no subdirectories).
- **Fixed identities and clock.** The player is always `Ti <ti@example.com>`, the colleague
  `Kolega <kolega@example.com>`, time zone +0100. The clock starts at 2026-01-15 10:00:00 and
  advances 60 s per command that creates commits; everyone shares it, so hashes are
  deterministic. Rebased commits keep their author and author time, like git.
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
- **`git merge` / `git rebase` without a branch** use the upstream (`origin/main`), like git.
  Without an upstream, `git merge` fails like git ("No remote for the current branch.") and
  `git rebase` reports it as unsupported.
- **Unsupported commands and flags** (e.g. `git stash`, `git log --graph`) print nothing from the
  engine; the UI shows a Serbian explanation instead.
- **Diff hunks** use plain Myers without git's indent heuristic. Output can differ in ambiguous
  cases (none found in the current scenarios).
- **Hint texts** follow git 2.53. Older git versions word some hints differently.

## Remotes (clone, remote, fetch, push, pull)

- **One fake server.** `RepoState.server` holds bare repositories by URL (the game's "Depo").
  Levels and the sandbox create them; there is no network and no authentication. A URL that is
  not on the server fails like a missing local path ("does not appear to be a git repository").
  Real GitHub answers an unknown https URL with "remote: Repository not found." instead.
- **Transfer output is local-style.** Real https pushes and fetches print
  `remote: Enumerating objects...` and progress lines; the engine prints what git prints for a
  local bare repository without a terminal: only the `From`/`To` tables, `Cloning into '...'`
  and `done.`.
- **`git clone` changes the folder.** Komitaj has one project folder at a time, so after
  `git clone <url> [dir]` the player is inside the new folder (real git leaves you in the parent
  and you would `cd` into it). Cloning inside an existing repository is refused with
  `cloneInsideRepo` (git would create a nested repository). `git clone` without a URL prints only
  the first line of git's usage message. No clone options (`-b`, `--depth`, ...).
- **Standard refspecs only.** `remote.<name>.fetch` is always
  `+refs/heads/*:refs/remotes/<name>/*`; `git remote` supports listing, `-v`, `add` and
  `remove`/`rm` (no `rename`, `set-url`,
  `get-url`). A full fetch creates `refs/remotes/<name>/HEAD` when it is missing, as git 2.48+
  does with the default `remote.<name>.followRemoteHEAD=create`; `git fetch` without any remote
  does nothing, like git. No tags, no `FETCH_HEAD` file, no `git fetch --all`.
- **`git push`** follows `push.default=simple`: without refspecs it needs an upstream with the
  same name (`-u` sets it up). Refspecs are local branch names, `HEAD`, `src:dst`, `:dst` and
  `--delete`. No `--force`, `--tags` or pushing commit ids. Rejections distinguish "fetch first"
  (the server tip is unknown locally) from "non-fast-forward", with git 2.53's hints.
- **Write access.** A server repository may list its `writers` (Depo logins: an identity's
  name in lower case). Anyone may clone and fetch; a push from someone else fails with exit
  code 128 and GitHub's https answer (`remote: Permission to <owner>/<name>.git denied to <login>.`
  and `fatal: unable to access '<url>/': The requested URL returned error: 403`). A local bare
  repository has no such check, so this case has no git-compare scenario; the lines follow
  GitHub's documented output.
- **The Depo site is not git.** Pull requests, reviews, the Merge button and forks
  (`src/engine/depo.ts`) are site actions with their own entry point, not commands. Merge
  always makes a merge commit (like GitHub's default "Create a merge commit"), with the message
  `Merge pull request #<n> from <owner>/<branch>`, a blank line and the title; author and
  committer are whoever clicks it (GitHub commits as "GitHub"). It is refused on a conflict and,
  when the repository requires a review, until an approval. A fork copies the objects and
  branches to `https://depo.komitaj/<login>/<name>.git`.
- **`git pull`** is fetch + merge or rebase, like git 2.53: a fast-forward always works, while
  divergent branches need `--no-rebase`, `--rebase`, `--ff-only` or `pull.rebase` / `pull.ff`
  config, and without them fail with git's "Need to specify how to reconcile divergent
  branches" hint. The merge message is `Merge branch '<b>' of <url>` (without `.git`). A pull
  rebase that would conflict is not simulated (same as `git rebase`).
- **`git config`** knows only `pull.rebase` and `pull.ff` (local or `--global`, read, set,
  `--unset`). Other keys report `configUnsupported` without output; real git would store them.
- **Branch tracking** follows `branch.autoSetupMerge=true`: `git switch -c x origin/x`,
  `git branch x origin/x` and `git switch x` for a branch that exists only on one remote set up
  tracking. `git branch -vv`, `-r`, `-a`, `--set-upstream-to`/`-u` and `--unset-upstream` are
  supported; `git branch -d` checks against the upstream like git (with its warnings).
- **`HEAD detached at origin/x`.** Git names the ref a detached HEAD came from (from the reflog);
  the engine remembers this only for remote-tracking branches. Detaching at any other
  revision shows the short hash, as before.
