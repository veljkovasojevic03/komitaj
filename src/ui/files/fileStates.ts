import { computeStatus, type RepoState } from '../../engine'

export type FileState = 'untracked' | 'modified' | 'staged' | 'conflict' | 'deleted' | 'clean'

/** What each file means to git right now, for the chips under the terminal. */
export function fileStates(repo: RepoState): { path: string; state: FileState }[] {
  const names = new Set(Object.keys(repo.worktree))
  if (!repo.git) return [...names].sort().map((path) => ({ path, state: 'untracked' }))
  const status = computeStatus(repo, repo.git)
  const states = new Map<string, FileState>()
  for (const c of status.staged) if (c.status !== 'D') states.set(c.path, 'staged')
  for (const c of status.unstaged) states.set(c.path, c.status === 'D' ? 'deleted' : 'modified')
  for (const p of status.untracked) states.set(p, 'untracked')
  for (const u of status.unmerged) states.set(u.path, 'conflict')
  for (const c of status.staged) if (c.status === 'D') states.set(c.path, 'deleted')
  for (const [path] of states) names.add(path)
  return [...names].sort().map((path) => ({ path, state: states.get(path) ?? 'clean' }))
}
