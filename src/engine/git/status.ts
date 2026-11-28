import type { Ctx } from '../context'
import { computeStatus, detachedWhere, headCommit, type Status, type UnmergedCode } from '../repo'
import type { GitRepo } from '../types'
import { trackingLines } from './tracking'

const LABELS = { A: 'new file:', M: 'modified:', D: 'deleted:', R: 'renamed:' } as const

const label = (status: keyof typeof LABELS) => LABELS[status].padEnd(12)

const UNMERGED_LABELS: Record<UnmergedCode, string> = {
  UU: 'both modified:',
  AA: 'both added:',
  DU: 'deleted by us:',
  UD: 'deleted by them:',
  AU: 'added by us:',
  UA: 'added by them:',
  DD: 'both deleted:',
}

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
      : `HEAD detached ${detachedWhere(repo)}`,
  )
  const tracking = repo.head.kind === 'branch' ? trackingLines(repo, repo.head.name) : []
  if (tracking.length) lines.push(...tracking, '')
  if (unborn) lines.push('', forCommit ? 'Initial commit' : 'No commits yet', '')
  if (repo.merge) {
    if (status.unmerged.length) {
      lines.push(
        'You have unmerged paths.',
        '  (fix conflicts and run "git commit")',
        '  (use "git merge --abort" to abort the merge)',
        '',
      )
    } else {
      lines.push(
        'All conflicts fixed but you are still merging.',
        '  (use "git commit" to conclude merge)',
        '',
      )
    }
  }

  if (status.staged.length) {
    lines.push('Changes to be committed:')
    // git leaves out the unstage hint while a merge is in progress.
    if (!repo.merge) {
      lines.push(
        unborn
          ? '  (use "git rm --cached <file>..." to unstage)'
          : '  (use "git restore --staged <file>..." to unstage)',
      )
    }
    for (const c of status.staged) {
      lines.push(`\t${label(c.status)}${c.status === 'R' ? `${c.from} -> ${c.path}` : c.path}`)
    }
    lines.push('')
  }

  if (status.unmerged.length) {
    const anyDeletion = status.unmerged.some((u) => u.code.includes('D'))
    lines.push(
      'Unmerged paths:',
      anyDeletion
        ? '  (use "git add/rm <file>..." as appropriate to mark resolution)'
        : '  (use "git add <file>..." to mark resolution)',
      ...status.unmerged.map((u) => `	${UNMERGED_LABELS[u.code].padEnd(17)}${u.path}`),
      '',
    )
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
    if (status.unstaged.length || status.unmerged.length) {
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
  for (const u of status.unmerged) rows.set(u.path, { x: u.code[0], y: u.code[1] })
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
