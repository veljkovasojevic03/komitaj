// Read-side helpers over the repository: refs, revisions, ancestry and status.

import {
  blobHash,
  compareNames,
  getCommit,
  getTreeEntries,
  shortHash,
  sortedNames,
} from './objects'
import type { GitRepo, Hash, ObjectStore, RepoState, UnmergedEntry } from './types'

export function headCommit(repo: GitRepo): Hash | null {
  return repo.head.kind === 'detached' ? repo.head.hash : (repo.branches[repo.head.name] ?? null)
}

export function currentBranch(repo: GitRepo): string | null {
  return repo.head.kind === 'branch' ? repo.head.name : null
}

export function commitEntries(repo: GitRepo, hash: Hash | null): Record<string, Hash> {
  return hash ? getTreeEntries(repo, getCommit(repo, hash).tree) : {}
}

/** Resolve a revision: HEAD, branch, (short) hash, with `~n` / `^n` suffixes. */
export function resolveRevision(repo: GitRepo, rev: string): Hash | null {
  const match = /^(.*?)((?:[~^]\d*)*)$/.exec(rev)
  if (!match || match[1] === '') return null
  let hash = resolveBase(repo, match[1])
  for (const [, op, digits] of match[2].matchAll(/([~^])(\d*)/g)) {
    if (!hash) return null
    const n = digits === '' ? 1 : Number(digits)
    if (op === '~') {
      for (let i = 0; i < n && hash; i++) hash = getCommit(repo, hash).parents[0] ?? null
    } else if (n > 0) {
      hash = getCommit(repo, hash).parents[n - 1] ?? null
    }
  }
  return hash
}

function resolveBase(repo: GitRepo, name: string): Hash | null {
  if (name === 'HEAD' || name === '@') return headCommit(repo)
  if (name === 'ORIG_HEAD') return repo.origHead
  if (name === 'MERGE_HEAD') return repo.merge?.head ?? null
  const ref = resolveRef(repo, name)
  if (ref) return ref
  if (/^[0-9a-f]{4,40}$/.test(name)) {
    const found = Object.keys(repo.objects).filter(
      (h) => h.startsWith(name) && repo.objects[h].type === 'commit',
    )
    if (found.length === 1) return found[0]
  }
  return null
}

/**
 * A ref name as git's DWIM rules read it: `main`, `heads/main`, `refs/heads/main`,
 * `origin/main`, `remotes/origin/main`, `refs/remotes/origin/main`, or `origin`
 * (its HEAD). Local branches win over remote-tracking ones, as in git.
 */
function resolveRef(repo: GitRepo, name: string): Hash | null {
  const local = name.replace(/^(refs\/)?heads\//, '')
  if (local in repo.branches) return repo.branches[local]
  const remote = remoteTrackingName(repo, name)
  return remote ? repo.remoteBranches[remote] : null
}

/** `origin/main`, `remotes/origin/main` or `origin` (via origin/HEAD) -> `origin/main`. */
export function remoteTrackingName(repo: GitRepo, name: string): string | null {
  const short = name.replace(/^(refs\/)?remotes\//, '')
  if (short in repo.remoteBranches) return short
  return remoteHeadTarget(repo, short.replace(/\/HEAD$/, ''))
}

/** `origin` -> `origin/main` when refs/remotes/origin/HEAD points at an existing ref. */
export function remoteHeadTarget(repo: GitRepo, remote: string): string | null {
  const branch = repo.remoteHeads[remote]
  const name = branch === undefined ? null : `${remote}/${branch}`
  return name && name in repo.remoteBranches ? name : null
}

/** Remote-tracking branch an upstream maps to with the standard refspec. */
export function upstreamRef(repo: GitRepo, branch: string): string | null {
  const up = repo.upstreams[branch]
  return up ? `${up.remote}/${up.branch}` : null
}

/** Commits only in `a` and only in `b` (git's ahead/behind counts). */
export function aheadBehind(repo: GitRepo, a: Hash, b: Hash): [number, number] {
  const fromA = ancestors(repo, a)
  const fromB = ancestors(repo, b)
  let ahead = 0
  let behind = 0
  for (const h of fromA) if (!fromB.has(h)) ahead++
  for (const h of fromB) if (!fromA.has(h)) behind++
  return [ahead, behind]
}

/** The remote git uses when none is named: the branch's, else `origin`, else the only one. */
export function defaultRemote(repo: GitRepo): string | null {
  const branch = currentBranch(repo)
  const own = branch ? repo.upstreams[branch]?.remote : undefined
  if (own && own in repo.remotes) return own
  if ('origin' in repo.remotes) return 'origin'
  const names = Object.keys(repo.remotes)
  return names.length === 1 ? names[0] : null
}

/** Effective config value: the repository's, then the global one. */
export function configValue(state: RepoState, key: string): string | undefined {
  return state.git?.config[key] ?? state.config[key]
}

/** "at 1234567", "from 1234567" or "at origin/x", as in "HEAD detached at ...". */
export function detachedWhere(repo: GitRepo): string {
  if (repo.head.kind !== 'detached') return ''
  const named = repo.detachedRef ? (repo.remoteBranches[repo.detachedRef] ?? null) : null
  const at = repo.detachedRef ? named : repo.detachedAt
  const label = repo.detachedRef ?? shortHash(repo.detachedAt ?? repo.head.hash)
  return `${repo.head.hash === at ? 'at' : 'from'} ${label}`
}

/** True if `ancestor` is reachable from `descendant` (or equal to it). */
export function isAncestor(repo: ObjectStore, ancestor: Hash, descendant: Hash): boolean {
  const seen = new Set<Hash>()
  const stack = [descendant]
  while (stack.length) {
    const h = stack.pop()!
    if (h === ancestor) return true
    if (seen.has(h)) continue
    seen.add(h)
    stack.push(...getCommit(repo, h).parents)
  }
  return false
}

function ancestors(repo: ObjectStore, start: Hash): Set<Hash> {
  const seen = new Set<Hash>()
  const stack = [start]
  while (stack.length) {
    const h = stack.pop()!
    if (seen.has(h)) continue
    seen.add(h)
    stack.push(...getCommit(repo, h).parents)
  }
  return seen
}

/** Best common ancestor of two commits (the newest one if there are several). */
export function mergeBase(repo: ObjectStore, a: Hash, b: Hash): Hash | null {
  const fromA = ancestors(repo, a)
  const common = [...ancestors(repo, b)].filter((h) => fromA.has(h))
  const best = common.filter(
    (c) => !common.some((other) => other !== c && isAncestor(repo, c, other)),
  )
  best.sort((x, y) => getCommit(repo, y).committerTime - getCommit(repo, x).committerTime)
  return best[0] ?? null
}

/** Simplified `git check-ref-format --branch`. */
export function isValidBranchName(name: string): boolean {
  if (name === '' || name === 'HEAD' || name === '@' || name.startsWith('-')) return false
  // eslint-disable-next-line no-control-regex -- control characters are invalid in ref names
  if (/[\s~^:?*[\\\x00-\x1f\x7f]/.test(name)) return false
  if (name.includes('..') || name.includes('@{') || name.includes('//')) return false
  if (name.endsWith('/') || name.endsWith('.') || name.endsWith('.lock')) return false
  return name.split('/').every((part) => part !== '' && !part.startsWith('.'))
}

export type StagedChange =
  { status: 'A' | 'M' | 'D'; path: string } | { status: 'R'; path: string; from: string }

/** Unmerged path codes as in `git status -s`: UU, AA, DU (deleted by us), UD, ... */
export type UnmergedCode = 'UU' | 'AA' | 'DU' | 'UD' | 'AU' | 'UA' | 'DD'

export interface Status {
  staged: StagedChange[]
  unmerged: { code: UnmergedCode; path: string }[]
  unstaged: { status: 'M' | 'D'; path: string }[]
  untracked: string[]
}

function unmergedCode(e: UnmergedEntry): UnmergedCode {
  if (!e.base) return e.ours && e.theirs ? 'AA' : e.ours ? 'AU' : 'UA'
  if (e.ours && e.theirs) return 'UU'
  return e.ours ? 'UD' : e.theirs ? 'DU' : 'DD'
}

export function computeStatus(state: RepoState, repo: GitRepo): Status {
  const head = commitEntries(repo, headCommit(repo))
  const index = repo.index
  const worktree = state.worktree

  const added: string[] = []
  const deleted: string[] = []
  const modified: string[] = []
  const unmergedPaths = new Set(Object.keys(repo.unmerged))
  for (const path of sortedNames(new Set([...Object.keys(head), ...Object.keys(index)]))) {
    if (unmergedPaths.has(path)) continue
    if (!(path in head)) added.push(path)
    else if (!(path in index)) deleted.push(path)
    else if (head[path] !== index[path]) modified.push(path)
  }

  // Exact rename detection: a deleted path and an added path with the same blob.
  const renames = new Map<string, string>()
  const usedSources = new Set<string>()
  for (const path of added) {
    const from = deleted.find((d) => !usedSources.has(d) && head[d] === index[path])
    if (from) {
      renames.set(path, from)
      usedSources.add(from)
    }
  }

  const staged: StagedChange[] = []
  for (const path of added) {
    const from = renames.get(path)
    staged.push(from ? { status: 'R', path, from } : { status: 'A', path })
  }
  for (const path of modified) staged.push({ status: 'M', path })
  for (const path of deleted) if (!usedSources.has(path)) staged.push({ status: 'D', path })
  staged.sort((x, y) => compareNames(x.path, y.path))

  const unstaged: Status['unstaged'] = []
  for (const path of sortedNames(Object.keys(index))) {
    if (!(path in worktree)) unstaged.push({ status: 'D', path })
    else if (blobHash(worktree[path]) !== index[path]) unstaged.push({ status: 'M', path })
  }

  const untracked = sortedNames(
    Object.keys(worktree).filter((p) => !(p in index) && !unmergedPaths.has(p)),
  )
  const unmerged = sortedNames(unmergedPaths).map((path) => ({
    path,
    code: unmergedCode(repo.unmerged[path]),
  }))
  return { staged, unmerged, unstaged, untracked }
}

export function isClean(status: Status): boolean {
  return status.staged.length === 0 && status.unstaged.length === 0 && status.unmerged.length === 0
}
