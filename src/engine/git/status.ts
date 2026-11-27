import type { Ctx } from '../context'
import { computeStatus, headCommit, type Status } from '../repo'
import { shortHash } from '../objects'
import type { GitRepo } from '../types'

const LABELS = { A: 'new file:', M: 'modified:', D: 'deleted:', R: 'renamed:' } as const

const label = (status: keyof typeof LABELS) => LABELS[status].padEnd(12)

/**
 * Long-format status lines. `forCommit` switches to the variant `git commit`
 * prints when there is nothing to commit ("Initial commit" instead of "No commits yet").
 */
export function longStatus(repo: GitRepo, status: Status, forCommit = false): string[] {
  const lines: string[] = []
  const unborn = headCommit(repo) === null
  lines.push(
    repo.head.kind === 'branch'
      ? `On branch ${repo.head.name}`
      : `HEAD detached at ${shortHash(repo.head.hash)}`,
  )
  if (unborn) lines.push('', forCommit ? 'Initial commit' : 'No commits yet', '')

  if (status.staged.length) {
    lines.push(
      'Changes to be committed:',
      unborn
        ? '  (use "git rm --cached <file>..." to unstage)'
        : '  (use "git restore --staged <file>..." to unstage)',
    )
    for (const c of status.staged) {
      lines.push(`\t${label(c.status)}${c.status === 'R' ? `${c.from} -> ${c.path}` : c.path}`)
    }
    lines.push('')
  }

  if (status.unstaged.length) {
    const anyDeleted = status.unstaged.some((c) => c.status === 'D')
    lines.push(
      'Changes not staged for commit:',
      anyDeleted
        ? '  (use "git add/rm <file>..." to update what will be committed)'
        : '  (use "git add <file>..." to update what will be committed)',
      '  (use "git restore <file>..." to discard changes in working directory)',
    )
    for (const c of status.unstaged) lines.push(`\t${label(c.status)}${c.path}`)
    lines.push('')
  }

  if (status.untracked.length) {
    lines.push(
      'Untracked files:',
      '  (use "git add <file>..." to include in what will be committed)',
      ...status.untracked.map((p) => `\t${p}`),
      '',
    )
  }

  if (status.staged.length === 0) {
    if (status.unstaged.length) {
      lines.push('no changes added to commit (use "git add" and/or "git commit -a")')
    } else if (status.untracked.length) {
      lines.push('nothing added to commit but untracked files present (use "git add" to track)')
    } else if (unborn) {
      lines.push('nothing to commit (create/copy files and use "git add" to track)')
    } else {
      lines.push('nothing to commit, working tree clean')
    }
  }
  return lines
}

export function shortStatus(status: Status): string[] {
  const rows = new Map<string, { x: string; y: string; from?: string }>()
  for (const c of status.staged) {
    rows.set(c.path, { x: c.status, y: ' ', from: c.status === 'R' ? c.from : undefined })
  }
  for (const c of status.unstaged) {
    const row = rows.get(c.path) ?? { x: ' ', y: ' ' }
    row.y = c.status
    rows.set(c.path, row)
  }
  const tracked = [...rows.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([path, r]) => `${r.x}${r.y} ${r.from ? `${r.from} -> ${path}` : path}`)
  return [...tracked, ...status.untracked.map((p) => `?? ${p}`)]
}

export function gitStatus(ctx: Ctx, args: string[]): void {
  const status = computeStatus(ctx.state, ctx.repo)
  if (args.includes('-s') || args.includes('--short')) {
    ctx.out(...shortStatus(status))
    return
  }
  ctx.out(...longStatus(ctx.repo, status))
}
