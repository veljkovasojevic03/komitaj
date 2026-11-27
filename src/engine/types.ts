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
  /** Unix seconds; author and committer time are the same. */
  timestamp: number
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
}

export interface GitRepo {
  objects: Record<Hash, GitObject>
  branches: Record<string, Hash>
  head: Head
  /** Staging area: file name -> blob hash. */
  index: Record<string, Hash>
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
  | { type: 'indexChanged'; paths: string[] }
  | { type: 'worktreeChanged'; paths: string[] }
  | { type: 'clearTerminal' }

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
  | 'unknownGitCommand'
  | 'unsupported'
  | 'shellNoSuchFile'
  | 'shellInvalidName'
  | 'parseError'
  | 'help'

export interface CommandResult {
  state: RepoState
  output: OutputLine[]
  events: EngineEvent[]
  exitCode: number
  /** True when the input was a `git ...` command (these count as moves). */
  isGit: boolean
  explanation?: Explanation
}
