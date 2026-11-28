import type { Ctx } from '../context'
import type { GitRepo } from '../types'

export const DEFAULT_BRANCH = 'main'

export function emptyRepo(branch = DEFAULT_BRANCH): GitRepo {
  return {
    objects: {},
    branches: {},
    head: { kind: 'branch', name: branch },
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

export function gitInit(ctx: Ctx, args: string[]): void {
  const quiet = args.includes('-q') || args.includes('--quiet')
  const dir = `${ctx.state.path}/.git/`
  if (ctx.state.git) {
    if (!quiet) ctx.out(`Reinitialized existing Git repository in ${dir}`)
    ctx.explain('initAgain')
    return
  }
  ctx.state.git = emptyRepo()
  if (!quiet) ctx.out(`Initialized empty Git repository in ${dir}`)
  ctx.emit({ type: 'repoInitialized', branch: DEFAULT_BRANCH })
  ctx.explain('initDone', { branch: DEFAULT_BRANCH })
}
