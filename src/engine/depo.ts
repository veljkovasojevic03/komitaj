// The Depo, the game's GitHub: pull requests, reviews, the Merge button and
// forks on the server repositories in `RepoState.server`. These are site
// actions, not git commands, so they have their own entry point (`depo`).

import { copyObjects, getCommit, getTreeEntries, writeCommit, writeTree } from './objects'
import { isAncestor, mergeBase } from './repo'
import { isCleanMerge, mergeTrees } from './treemerge'
import type {
  EngineEvent,
  Hash,
  Identity,
  PullRequest,
  RepoState,
  Review,
  ServerRepo,
} from './types'

/** The Depo user name of an identity: `Ti` -> `ti`. */
export function login(identity: Identity): string {
  return identity.name.toLowerCase()
}

/** `https://depo.komitaj/kifla/pekara.git` -> owner `kifla`, name `pekara`. */
export function repoName(url: string): { owner: string; name: string } {
  const parts = url
    .replace(/\.git$/, '')
    .split('/')
    .filter(Boolean)
  return { owner: parts[parts.length - 2] ?? '', name: parts[parts.length - 1] ?? url }
}

/** The URL a fork of `url` gets for `owner`. */
export function forkUrl(url: string, owner: string): string {
  const { name } = repoName(url)
  return url.replace(/[^/]+\/[^/]+$/, `${owner}/${name}.git`)
}

export type DepoAction =
  | { type: 'openPull'; url: string; head: string; base: string; title: string; from?: string }
  | { type: 'review'; url: string; number: number; verdict: Review['verdict']; comment: string }
  | { type: 'mergePull'; url: string; number: number }
  | { type: 'fork'; url: string }

/** Why the Depo refused an action (the UI explains it in Serbian). */
export type DepoError =
  | 'noRepo'
  | 'noBranch'
  | 'nothingToCompare'
  | 'alreadyOpen'
  | 'noPull'
  | 'notOpen'
  | 'conflict'
  | 'needsReview'
  | 'notAllowed'
  | 'ownRepo'
  | 'forkExists'

export interface DepoResult {
  state: RepoState
  ok: boolean
  error?: DepoError
  events: EngineEvent[]
}

/** What the Merge button of an open pull request can do. */
export type PullStatus = 'mergeable' | 'conflict' | 'needsReview' | 'changesRequested' | 'merged'

/** Each reviewer's latest verdict counts (a later approval replaces a request for changes). */
function verdicts(pr: PullRequest): Review['verdict'][] {
  const latest = new Map<string, Review['verdict']>()
  for (const review of pr.reviews) latest.set(review.author, review.verdict)
  return [...latest.values()]
}

/** The base repository with the head branch's objects, as a merge would see them. */
function combined(server: Record<string, ServerRepo>, base: ServerRepo, pr: PullRequest) {
  const from = server[pr.from]
  const objects = { ...base.objects }
  const head = from?.branches[pr.head]
  if (head) copyObjects(from.objects, objects, [head])
  return { objects, head, baseTip: base.branches[pr.base] }
}

/** Tree of a clean merge of the pull request, or null on a conflict. */
function mergedTree(server: Record<string, ServerRepo>, base: ServerRepo, pr: PullRequest) {
  const store = combined(server, base, pr)
  const { head, baseTip } = store
  if (!head || !baseTip) return null
  const root = mergeBase(store, baseTip, head)
  const entries = (hash: Hash | null) =>
    hash ? getTreeEntries(store, getCommit(store, hash).tree) : {}
  const result = mergeTrees(store, entries(root), entries(baseTip), entries(head), {
    ours: pr.base,
    theirs: pr.head,
  })
  return isCleanMerge(result) ? { store, head, baseTip, entries: result.entries } : null
}

export function pullStatus(state: RepoState, url: string, pr: PullRequest): PullStatus {
  if (pr.state === 'merged') return 'merged'
  const base = state.server[url]
  if (!mergedTree(state.server, base, pr)) return 'conflict'
  const given = verdicts(pr)
  if (given.includes('changes')) return 'changesRequested'
  if (base.requireReview && !given.includes('approve')) return 'needsReview'
  return 'mergeable'
}

/** Commits the pull request would bring into the base branch, newest first. */
export function pullCommits(state: RepoState, url: string, pr: PullRequest): Hash[] {
  const base = state.server[url]
  const store = combined(state.server, base, pr)
  const end = pr.merged ? getCommit(store, pr.merged).parents[0] : store.baseTip
  const out: Hash[] = []
  const seen = new Set<Hash>()
  const stack = pr.merged
    ? [getCommit(store, pr.merged).parents[1]]
    : store.head
      ? [store.head]
      : []
  while (stack.length) {
    const hash = stack.pop()!
    if (seen.has(hash) || (end && isAncestor(store, hash, end))) continue
    seen.add(hash)
    out.push(hash)
    stack.push(...getCommit(store, hash).parents)
  }
  return out.sort((a, b) => getCommit(store, b).committerTime - getCommit(store, a).committerTime)
}

/** Do a Depo action as the state's own identity. Never mutates `state`. */
export function depo(state: RepoState, action: DepoAction): DepoResult {
  const next = structuredClone(state)
  const events: EngineEvent[] = []
  const fail = (error: DepoError): DepoResult => ({ state, ok: false, error, events: [] })
  const me = login(state.identity)
  const repo = next.server[action.url]
  if (!repo) return fail('noRepo')
  const pulls = (repo.pulls ??= [])
  const pull = (n: number) => pulls.find((p) => p.number === n)

  switch (action.type) {
    case 'openPull': {
      const from = action.from ?? action.url
      const head = next.server[from]?.branches[action.head]
      const baseTip = repo.branches[action.base]
      if (!head || !baseTip) return fail('noBranch')
      const store = { objects: { ...repo.objects } }
      copyObjects(next.server[from].objects, store.objects, [head])
      if (isAncestor(store, head, baseTip)) return fail('nothingToCompare')
      const open = pulls.some(
        (p) =>
          p.state === 'open' && p.from === from && p.head === action.head && p.base === action.base,
      )
      if (open) return fail('alreadyOpen')
      const number = pulls.length + 1
      pulls.push({
        number,
        title: action.title,
        from,
        head: action.head,
        base: action.base,
        author: me,
        state: 'open',
        reviews: [],
      })
      events.push({ type: 'pullChanged', url: action.url, number, change: 'opened' })
      break
    }
    case 'review': {
      const pr = pull(action.number)
      if (!pr) return fail('noPull')
      if (pr.state !== 'open') return fail('notOpen')
      pr.reviews.push({ author: me, verdict: action.verdict, comment: action.comment })
      events.push({ type: 'pullChanged', url: action.url, number: pr.number, change: 'reviewed' })
      break
    }
    case 'mergePull': {
      const pr = pull(action.number)
      if (!pr) return fail('noPull')
      if (repo.writers && !repo.writers.includes(me)) return fail('notAllowed')
      const status = pullStatus(state, action.url, pr)
      if (status === 'merged') return fail('notOpen')
      if (status === 'conflict') return fail('conflict')
      if (status !== 'mergeable') return fail('needsReview')
      const merge = mergedTree(next.server, repo, pr)!
      const owner = repoName(pr.from).owner
      const time = next.clock
      next.clock += next.clockStep
      const hash = writeCommit(merge.store, {
        tree: writeTree(merge.store, merge.entries),
        parents: [merge.baseTip, merge.head],
        message: `Merge pull request #${pr.number} from ${owner}/${pr.head}\n\n${pr.title}\n`,
        author: state.identity,
        committer: state.identity,
        authorTime: time,
        committerTime: time,
      })
      copyObjects(merge.store.objects, repo.objects, [hash])
      repo.branches[pr.base] = hash
      pr.state = 'merged'
      pr.merged = hash
      events.push(
        {
          type: 'serverBranchMoved',
          url: action.url,
          branch: pr.base,
          from: merge.baseTip,
          to: hash,
        },
        { type: 'pullChanged', url: action.url, number: pr.number, change: 'merged' },
      )
      break
    }
    case 'fork': {
      if (repoName(action.url).owner === me) return fail('ownRepo')
      const url = forkUrl(action.url, me)
      if (next.server[url]) return fail('forkExists')
      next.server[url] = {
        objects: structuredClone(repo.objects),
        branches: { ...repo.branches },
        head: repo.head,
        writers: [me],
        forkOf: action.url,
        pulls: [],
      }
      events.push({ type: 'forked', url: action.url, fork: url })
      break
    }
  }
  return { state: next, ok: true, events }
}

/** Do a Depo action as someone else who shares the server and the clock with `me`. */
export function depoAs(me: RepoState, other: RepoState, action: DepoAction) {
  const result = depo(
    { ...other, server: me.server, clock: Math.max(me.clock, other.clock) },
    action,
  )
  const them = result.state
  return { me: { ...me, server: them.server, clock: them.clock }, other: them, result }
}
