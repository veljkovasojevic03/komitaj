import type { Ctx } from '../context'
import { compareNames, formatTimezone, getCommit, shortHash } from '../objects'
import { headCommit, remoteHeadTarget, resolveRevision } from '../repo'
import type { GitRepo, Hash } from '../types'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** git's default date format, e.g. "Thu Jan 15 10:00:00 2026 +0100". */
export function formatDate(timestamp: number, tzOffset: number): string {
  const d = new Date((timestamp + tzOffset * 60) * 1000)
  const time = [d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
  return `${DAYS[d.getUTCDay()]} ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()} ${time} ${d.getUTCFullYear()} ${formatTimezone(tzOffset)}`
}

/**
 * Ref names pointing at `hash`, formatted like `(HEAD -> main, origin/main)`.
 * git lists refs in reverse order of their full names (refs/remotes/... before
 * refs/heads/...), with HEAD and its branch first.
 */
export function decoration(repo: GitRepo, hash: Hash): string {
  const attached = repo.head.kind === 'branch' ? repo.head.name : null
  const refs: [string, string][] = [
    ...Object.keys(repo.branches)
      .filter((b) => repo.branches[b] === hash && b !== attached)
      .map((b): [string, string] => [`refs/heads/${b}`, b]),
    ...Object.keys(repo.remoteBranches)
      .filter((r) => repo.remoteBranches[r] === hash)
      .map((r): [string, string] => [`refs/remotes/${r}`, r]),
    ...Object.keys(repo.remoteHeads)
      .filter((r) => {
        const target = remoteHeadTarget(repo, r)
        return target !== null && repo.remoteBranches[target] === hash
      })
      .map((r): [string, string] => [`refs/remotes/${r}/HEAD`, `${r}/HEAD`]),
  ]
  const names = refs.sort(([a], [b]) => compareNames(b, a)).map(([, short]) => short)
  if (headCommit(repo) === hash) names.unshift(attached ? `HEAD -> ${attached}` : 'HEAD')
  return names.length ? ` (${names.join(', ')})` : ''
}

/** Tips `--all` starts from: HEAD, branches and remote-tracking branches. */
export function allTips(repo: GitRepo): Hash[] {
  const head = headCommit(repo)
  return [
    ...(head ? [head] : []),
    ...Object.values(repo.branches),
    ...Object.values(repo.remoteBranches),
  ]
}

/** Commits reachable from `starts`, newest first (by commit time, then discovery). */
export function walkCommits(repo: GitRepo, starts: Hash[]): Hash[] {
  const seen = new Set<Hash>()
  const queue = [...new Set(starts)]
  const result: Hash[] = []
  while (queue.length) {
    queue.sort((a, b) => getCommit(repo, b).committerTime - getCommit(repo, a).committerTime)
    const hash = queue.shift()!
    if (seen.has(hash)) continue
    seen.add(hash)
    result.push(hash)
    for (const p of getCommit(repo, hash).parents) if (!seen.has(p)) queue.push(p)
  }
  return result
}

function formatFull(repo: GitRepo, hash: Hash): string[] {
  const c = getCommit(repo, hash)
  const who = c.author
  const lines = [`commit ${hash}${decoration(repo, hash)}`]
  if (c.parents.length > 1) lines.push(`Merge: ${c.parents.map(shortHash).join(' ')}`)
  lines.push(
    `Author: ${who.name} <${who.email}>`,
    `Date:   ${formatDate(c.authorTime, who.tzOffset)}`,
    '',
    ...c.message
      .replace(/\n$/, '')
      .split('\n')
      .map((l) => `    ${l}`),
  )
  return lines
}

export function gitLog(ctx: Ctx, args: string[]): void {
  const repo = ctx.repo
  let oneline = false
  let all = false
  let limit = Infinity
  const revs: string[] = []
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--oneline') oneline = true
    else if (arg === '--all') all = true
    else if (arg === '-n' && i + 1 < args.length) limit = Number(args[++i])
    else if (/^-n?\d+$/.test(arg)) limit = Number(arg.replace(/^-n?/, ''))
    else if (arg.startsWith('--max-count=')) limit = Number(arg.slice(12))
    else if (!arg.startsWith('-')) revs.push(arg)
    else {
      ctx.fail(128, 'unsupported', [`fatal: unrecognized argument: ${arg}`], {
        command: `git log ${arg}`,
      })
      return
    }
  }

  const starts: Hash[] = []
  for (const rev of revs) {
    const hash = resolveRevision(repo, rev)
    if (hash) {
      starts.push(hash)
      continue
    }
    if (rev in ctx.state.worktree || rev in repo.index) {
      // Limiting the log to files is not part of the game.
      ctx.fail(1, 'unsupported', [], { command: `git log ${rev}` })
      return
    }
    ctx.fail(
      128,
      'badRevision',
      [
        `fatal: ambiguous argument '${rev}': unknown revision or path not in the working tree.`,
        "Use '--' to separate paths from revisions, like this:",
        "'git <command> [<revision>...] -- [<file>...]'",
      ],
      { ref: rev },
    )
    return
  }
  const head = headCommit(repo)
  if (all) starts.push(...allTips(repo))
  else if (!revs.length && head) starts.push(head)
  if (starts.length === 0) {
    const branch = repo.head.kind === 'branch' ? repo.head.name : 'HEAD'
    ctx.fail(128, 'noCommitsYet', [
      `fatal: your current branch '${branch}' does not have any commits yet`,
    ])
    return
  }

  const commits = walkCommits(repo, starts).slice(0, limit)
  if (oneline) {
    for (const h of commits) {
      const subject = getCommit(repo, h).message.split('\n')[0]
      ctx.out(`${shortHash(h)}${decoration(repo, h)} ${subject}`)
    }
    return
  }
  commits.forEach((h, i) => {
    if (i > 0) ctx.out('')
    ctx.out(...formatFull(repo, h))
  })
}
