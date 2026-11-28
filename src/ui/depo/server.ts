// Read-side helpers for the Depo panel: which server repository the player works
// with, and its history and files in the shapes the map and the panel need.

import {
  repoName,
  type CommitObject,
  type GitRepo,
  type Hash,
  type RepoState,
  type ServerRepo,
} from '../../engine'

export interface DepoRepo {
  url: string
  /** "kifla / pekara" from https://depo.komitaj/kifla/pekara.git */
  owner: string
  name: string
  server: ServerRepo
}

/** The repository `origin` points at, else the first one on the server; null without a server. */
export function depoRepo(state: RepoState): DepoRepo | null {
  return depoRepos(state)[0] ?? null
}

/** Every repository on the server, the one `origin` points at first. */
export function depoRepos(state: RepoState): DepoRepo[] {
  const origin = state.git?.remotes.origin
  const urls = Object.keys(state.server).sort((a, b) => (a === origin ? -1 : b === origin ? 1 : 0))
  return urls.map((url) => ({ url, ...repoName(url), server: state.server[url] }))
}

/** Where a new pull request from `url` goes: the repository it was forked from, else itself. */
export function pullBase(state: RepoState, url: string): string {
  const parent = state.server[url]?.forkOf
  return parent && parent in state.server ? parent : url
}

export interface HeadChoice {
  from: string
  branch: string
}

/** Branches a pull request into `base` can come from: its own and those of its forks. */
export function headChoices(state: RepoState, base: string): HeadChoice[] {
  return Object.entries(state.server)
    .filter(([url, repo]) => url === base || repo.forkOf === base)
    .flatMap(([from, repo]) => sortedBranches(repo).map((branch) => ({ from, branch })))
}

/** The server repository as a GitRepo, so the commit map can draw it. */
export function serverAsRepo(server: ServerRepo): GitRepo {
  return {
    objects: server.objects,
    branches: server.branches,
    head: { kind: 'branch', name: server.head },
    index: {},
    unmerged: {},
    merge: null,
    origHead: null,
    detachedAt: null,
    detachedRef: null,
    remotes: {},
    remoteBranches: {},
    remoteHeads: {},
    upstreams: {},
    config: {},
  }
}

function commit(server: ServerRepo, hash: Hash): CommitObject {
  const obj = server.objects[hash]
  if (obj?.type !== 'commit') throw new Error(`not a commit: ${hash}`)
  return obj
}

/** Files of a branch tip: name -> content. */
export function branchFiles(server: ServerRepo, branch: string): Record<string, string> {
  const tip = server.branches[branch]
  if (!tip) return {}
  const tree = server.objects[commit(server, tip).tree]
  if (tree?.type !== 'tree') return {}
  return Object.fromEntries(
    Object.entries(tree.entries).map(([path, blob]) => {
      const obj = server.objects[blob]
      return [path, obj?.type === 'blob' ? obj.content : '']
    }),
  )
}

export interface DepoCommit {
  hash: Hash
  subject: string
  author: string
}

/** First-parent history of a branch, newest first (what a hosting site lists). */
export function branchHistory(server: ServerRepo, branch: string): DepoCommit[] {
  const out: DepoCommit[] = []
  let hash: Hash | undefined = server.branches[branch]
  while (hash) {
    const c = commit(server, hash)
    out.push({ hash, subject: c.message.split('\n')[0], author: c.author.name })
    hash = c.parents[0]
  }
  return out
}

/** Branches with the default one first, the rest by name. */
export function sortedBranches(server: ServerRepo): string[] {
  return Object.keys(server.branches).sort((a, b) =>
    a === server.head ? -1 : b === server.head ? 1 : a < b ? -1 : 1,
  )
}
