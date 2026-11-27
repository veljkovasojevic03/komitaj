import type { Ctx } from '../context'
import { formatTimezone, getCommit, shortHash, sortedNames } from '../objects'
import { headCommit } from '../repo'
import type { GitRepo, Hash, Identity } from '../types'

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

/** Ref names pointing at `hash`, formatted like `(HEAD -> main, feature)`. */
export function decoration(repo: GitRepo, hash: Hash): string {
  const names: string[] = []
  const attached = repo.head.kind === 'branch' ? repo.head.name : null
  if (headCommit(repo) === hash) {
    names.push(attached && repo.branches[attached] === hash ? `HEAD -> ${attached}` : 'HEAD')
  }
  // git lists the other branches in reverse name order.
  for (const name of sortedNames(Object.keys(repo.branches)).reverse()) {
    if (repo.branches[name] === hash && name !== attached) names.push(name)
  }
  return names.length ? ` (${names.join(', ')})` : ''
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

function formatFull(repo: GitRepo, hash: Hash, who: Identity): string[] {
  const c = getCommit(repo, hash)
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
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--oneline') oneline = true
    else if (arg === '--all') all = true
    else if (arg === '-n' && i + 1 < args.length) limit = Number(args[++i])
    else if (/^-n?\d+$/.test(arg)) limit = Number(arg.replace(/^-n?/, ''))
    else if (arg.startsWith('--max-count=')) limit = Number(arg.slice(12))
    else {
      ctx.fail(128, 'unsupported', [`fatal: unrecognized argument: ${arg}`], {
        command: `git log ${arg}`,
      })
      return
    }
  }

  const head = headCommit(repo)
  const starts = all
    ? [...(head ? [head] : []), ...Object.values(repo.branches)]
    : head
      ? [head]
      : []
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
    ctx.out(...formatFull(repo, h, ctx.state.identity))
  })
}
