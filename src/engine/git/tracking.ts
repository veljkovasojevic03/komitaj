// Upstream (tracking) information: what `git status` and `git switch` say about
// a branch compared to its remote-tracking branch, and setting it up.

import type { Ctx } from '../context'
import { aheadBehind, upstreamRef } from '../repo'
import type { GitRepo } from '../types'

const commits = (n: number) => `${n} commit${n === 1 ? '' : 's'}`

/** "Your branch is ahead of 'origin/main' by 1 commit." and friends; empty without upstream. */
export function trackingLines(repo: GitRepo, branch: string): string[] {
  const upstream = upstreamRef(repo, branch)
  const tip = repo.branches[branch]
  if (!upstream || !tip) return []
  const theirs = repo.remoteBranches[upstream]
  if (!theirs) {
    return [
      `Your branch is based on '${upstream}', but the upstream is gone.`,
      '  (use "git branch --unset-upstream" to fixup)',
    ]
  }
  const [ahead, behind] = aheadBehind(repo, tip, theirs)
  if (!ahead && !behind) return [`Your branch is up to date with '${upstream}'.`]
  if (!behind) {
    return [
      `Your branch is ahead of '${upstream}' by ${commits(ahead)}.`,
      '  (use "git push" to publish your local commits)',
    ]
  }
  if (!ahead) {
    return [
      `Your branch is behind '${upstream}' by ${commits(behind)}, and can be fast-forwarded.`,
      '  (use "git pull" to update your local branch)',
    ]
  }
  return [
    `Your branch and '${upstream}' have diverged,`,
    `and have ${ahead} and ${behind} different commits each, respectively.`,
    '  (use "git pull" if you want to integrate the remote branch with yours)',
  ]
}

/** `[origin/main: ahead 1, behind 2]` as in `git branch -vv` (`-v` leaves out the name). */
export function trackingSummary(repo: GitRepo, branch: string, withName: boolean): string {
  const upstream = upstreamRef(repo, branch)
  if (!upstream) return ''
  const theirs = repo.remoteBranches[upstream]
  if (!theirs) return withName ? `[${upstream}: gone] ` : ''
  const [ahead, behind] = aheadBehind(repo, repo.branches[branch], theirs)
  const counts = [ahead ? `ahead ${ahead}` : '', behind ? `behind ${behind}` : '']
    .filter(Boolean)
    .join(', ')
  if (!withName) return counts ? `[${counts}] ` : ''
  return `[${upstream}${counts ? `: ${counts}` : ''}] `
}

/** Record `remote/branch` as the upstream of `local` and say so, like git. */
export function setUpstream(ctx: Ctx, local: string, remote: string, branch: string): void {
  ctx.repo.upstreams[local] = { remote, branch }
  ctx.out(`branch '${local}' set up to track '${remote}/${branch}'.`)
}

/** Split `origin/main` into a configured remote and a branch name. */
export function splitRemoteBranch(
  repo: GitRepo,
  name: string,
): { remote: string; branch: string } | null {
  if (!(name in repo.remoteBranches)) return null
  const remote = Object.keys(repo.remotes)
    .sort((a, b) => b.length - a.length)
    .find((r) => name.startsWith(`${r}/`))
  return remote ? { remote, branch: name.slice(remote.length + 1) } : null
}
