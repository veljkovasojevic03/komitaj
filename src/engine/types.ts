// Core data model. Everything is plain, JSON-serializable data so states can be
// cloned, stored and compared freely.

export type Hash = string

export interface BlobObject {
  type: 'blob'
  content: string
}

/** Flat tree: file name -> blob hash. Komitaj repos have no subdirectories. */
export interface TreeObject {
  type: 'tree'
  entries: Record<string, Hash>
}

export interface CommitObject {
  type: 'commit'
  tree: Hash
  parents: Hash[]
  message: string
  /** Who wrote the change; a rebase keeps it, like the author time. */
  author: Identity
  committer: Identity
  /** Unix seconds. They differ for rebased commits (author time is kept). */
  authorTime: number
  committerTime: number
}

export type GitObject = BlobObject | TreeObject | CommitObject

export type Head = { kind: 'branch'; name: string } | { kind: 'detached'; hash: Hash }

export interface Identity {
  name: string
  email: string
  /** Timezone offset in minutes, e.g. 60 for +0100. */
  tzOffset: number
}

export interface RepoState {
  /** Absolute path of the project folder, shown in git messages. */
  path: string
  identity: Identity
  /** Timestamp the next commit will get; advances by `clockStep` per commit. */
  clock: number
  clockStep: number
  /** Working tree: file name -> content. */
  worktree: Record<string, string>
  /** Null until `git init`. */
  git: GitRepo | null
  /**
   * The fake hosting server ("Depo"): bare repositories by URL. Everyone in a
   * level shares it; `runAs` copies it between the player and a colleague.
   */
  server: Record<string, ServerRepo>
  /** `git config --global` values (only the keys the engine understands). */
  config: Record<string, string>
}

/** Anything that holds git objects: a repository or a server repository. */
export interface ObjectStore {
  objects: Record<Hash, GitObject>
}

/** A bare repository on the server: objects and branches, no working tree. */
export interface ServerRepo {
  objects: Record<Hash, GitObject>
  branches: Record<string, Hash>
  /** Branch the server's HEAD names (what `git clone` checks out). */
  head: string
  /** Logins allowed to push (see `login`); everyone when missing. */
  writers?: string[]
  /** A pull request needs an approving review before it can be merged. */
  requireReview?: boolean
  /** URL of the repository this one is a fork of. */
  forkOf?: string
  /** Pull requests into this repository, numbered from 1. */
  pulls?: PullRequest[]
}

/** A request to merge `head` (in `from`, a fork, or this repo) into `base`. */
export interface PullRequest {
  number: number
  title: string
  /** URL of the repository the head branch lives in. */
  from: string
  head: string
  base: string
  /** Login of the author. */
  author: string
  state: 'open' | 'merged'
  reviews: Review[]
  /** The merge commit, once merged. */
  merged?: Hash
}

export interface Review {
  /** Login of the reviewer. */
  author: string
  verdict: 'approve' | 'changes'
  /** What the reviewer wrote; levels give an i18n key the UI translates. */
  comment: string
}

/** branch.<name>.remote and branch.<name>.merge (as a branch name). */
export interface Upstream {
  remote: string
  branch: string
}

export interface GitRepo {
  objects: Record<Hash, GitObject>
  branches: Record<string, Hash>
  head: Head
  /** Staging area: file name -> blob hash (resolved entries only). */
  index: Record<string, Hash>
  /** Conflicted paths during a merge: index stages 1 (base), 2 (ours), 3 (theirs). */
  unmerged: Record<string, UnmergedEntry>
  /** Set while a conflicted merge waits for `git commit` or `git merge --abort`. */
  merge: MergeState | null
  /** Previous HEAD, written by merge, reset and rebase. */
  origHead: Hash | null
  /** Commit HEAD was detached at (for "HEAD detached at/from"). */
  detachedAt: Hash | null
  /** Remote-tracking branch HEAD was detached at by name (`origin/x`), shown instead of the hash. */
  detachedRef: string | null
  /** Remote name -> URL (remote.<name>.url, standard fetch refspec). */
  remotes: Record<string, string>
  /** Remote-tracking branches by short name, e.g. `origin/main`. */
  remoteBranches: Record<string, Hash>
  /** refs/remotes/<remote>/HEAD: remote name -> branch name it points to. */
  remoteHeads: Record<string, string>
  /** Upstream (tracking) configuration per local branch. */
  upstreams: Record<string, Upstream>
  /** Repository-local `git config` values. */
  config: Record<string, string>
}

export interface UnmergedEntry {
  base?: Hash
  ours?: Hash
  theirs?: Hash
}

export interface MergeState {
  /** MERGE_HEAD: the commit being merged in. */
  head: Hash
  /** MERGE_MSG without the commented conflict list. */
  message: string
  /** Paths the merge changed; `--abort` restores these from HEAD. */
  touched: string[]
}

export interface OutputLine {
  stream: 'stdout' | 'stderr'
  text: string
}

/** Semantic events that drive UI animations. */
export type EngineEvent =
  | { type: 'repoInitialized'; branch: string }
  | { type: 'commitCreated'; hash: Hash; parents: Hash[]; branch: string | null }
  | { type: 'branchCreated'; name: string; hash: Hash }
  | { type: 'branchDeleted'; name: string; hash: Hash }
  | { type: 'branchMoved'; name: string; from: Hash; to: Hash }
  | { type: 'headAttached'; branch: string }
  | { type: 'headDetached'; hash: Hash }
  | { type: 'headMoved'; from: Hash | null; to: Hash }
  | { type: 'mergeConflict'; paths: string[] }
  | { type: 'mergeAborted' }
  | { type: 'commitsRewritten'; mapping: Record<Hash, Hash> }
  | { type: 'indexChanged'; paths: string[] }
  | { type: 'worktreeChanged'; paths: string[] }
  | { type: 'clearTerminal' }
  | { type: 'cloned'; url: string; path: string }
  /** A remote-tracking branch (`origin/main`) was created, moved or deleted. */
  | { type: 'remoteBranchMoved'; name: string; from: Hash | null; to: Hash | null }
  /** A branch on the server was created, moved or deleted by a push or a merged pull request. */
  | { type: 'serverBranchMoved'; url: string; branch: string; from: Hash | null; to: Hash | null }
  /** Something happened to a pull request on the Depo. */
  | { type: 'pullChanged'; url: string; number: number; change: 'opened' | 'reviewed' | 'merged' }
  /** A repository was forked on the Depo. */
  | { type: 'forked'; url: string; fork: string }

/**
 * Codes the UI maps to Serbian explanations (the engine has no i18n).
 * `params` fill placeholders in the translated text.
 */
export interface Explanation {
  code: ExplanationCode
  params?: Record<string, string | number>
}

export type ExplanationCode =
  | 'notARepo'
  | 'initDone'
  | 'initAgain'
  | 'addDone'
  | 'addNothing'
  | 'addNoMatch'
  | 'commitDone'
  | 'commitNothing'
  | 'commitEmptyMessage'
  | 'commitNeedsMessage'
  | 'noCommitsYet'
  | 'branchCreated'
  | 'branchExists'
  | 'branchInvalidName'
  | 'branchNoCommits'
  | 'branchDeleted'
  | 'branchNotMerged'
  | 'branchDeleteCurrent'
  | 'branchNotFound'
  | 'switched'
  | 'switchedNew'
  | 'alreadyOnBranch'
  | 'switchInvalidRef'
  | 'switchLocalChanges'
  | 'switchUntrackedOverwritten'
  | 'checkoutNoMatch'
  | 'unknownCommand'
  | 'unknownCommandSuggest'
  | 'shellNoFolders'
  | 'shellNoEditor'
  | 'unknownGitCommand'
  | 'unknownGitCommandNoSuggest'
  | 'commitUnquoted'
  | 'mergeNeedsBranch'
  | 'unsupported'
  | 'shellNoSuchFile'
  | 'shellInvalidName'
  | 'parseError'
  | 'help'
  | 'mergeAlreadyUpToDate'
  | 'mergeFastForward'
  | 'mergeDone'
  | 'mergeConflict'
  | 'mergeNotPossible'
  | 'mergeNothingToMerge'
  | 'mergeLocalChanges'
  | 'mergeNoAbort'
  | 'mergeAborted'
  | 'mergeConcluded'
  | 'commitUnmerged'
  | 'detached'
  | 'detachedLeavingCommits'
  | 'switchNeedsDetach'
  | 'revertDone'
  | 'revertMerge'
  | 'revertConflictUnsupported'
  | 'revertLocalChanges'
  | 'resetSoft'
  | 'resetMixed'
  | 'resetHard'
  | 'resetPaths'
  | 'resetBadRevision'
  | 'resetSoftInMerge'
  | 'rebaseDone'
  | 'rebaseUpToDate'
  | 'rebaseFastForward'
  | 'rebaseBadUpstream'
  | 'rebaseDirty'
  | 'rebaseConflictUnsupported'
  | 'badRevision'
  | 'cloneDone'
  | 'cloneEmpty'
  | 'cloneNoRepo'
  | 'cloneDestExists'
  | 'cloneInsideRepo'
  | 'cloneNeedsUrl'
  | 'remoteList'
  | 'remoteAdded'
  | 'remoteExists'
  | 'remoteRemoved'
  | 'remoteNotFound'
  | 'remoteNoRepo'
  | 'noRemote'
  | 'fetchDone'
  | 'fetchUpToDate'
  | 'pushDone'
  | 'pushUpToDate'
  | 'pushDenied'
  | 'pushRejectedFetchFirst'
  | 'pushRejectedNonFastForward'
  | 'pushNoUpstream'
  | 'pushNoSuchRef'
  | 'pushDeleted'
  | 'pushDeleteMissing'
  | 'pushDetached'
  | 'pushUpstreamMismatch'
  | 'pullFastForward'
  | 'pullMerged'
  | 'pullConflict'
  | 'pullRebased'
  | 'pullUpToDate'
  | 'pullDivergent'
  | 'pullNotFastForward'
  | 'pullNoUpstream'
  | 'pullRebaseDirty'
  | 'pullNoRemoteRef'
  | 'pullUnmerged'
  | 'trackingSetUp'
  | 'upstreamUnset'
  | 'configSet'
  | 'configValue'
  | 'configUnset'
  | 'configUnsupported'

export interface CommandResult {
  state: RepoState
  output: OutputLine[]
  events: EngineEvent[]
  exitCode: number
  /** True when the input was a `git ...` command (these count as moves). */
  isGit: boolean
  explanation?: Explanation
}
