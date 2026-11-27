import type { Ctx } from '../context'

export const DEFAULT_BRANCH = 'main'

export function gitInit(ctx: Ctx, args: string[]): void {
  const quiet = args.includes('-q') || args.includes('--quiet')
  const dir = `${ctx.state.path}/.git/`
  if (ctx.state.git) {
    if (!quiet) ctx.out(`Reinitialized existing Git repository in ${dir}`)
    ctx.explain('initAgain')
    return
  }
  ctx.state.git = {
    objects: {},
    branches: {},
    head: { kind: 'branch', name: DEFAULT_BRANCH },
    index: {},
    unmerged: {},
    merge: null,
    origHead: null,
    detachedAt: null,
  }
  if (!quiet) ctx.out(`Initialized empty Git repository in ${dir}`)
  ctx.emit({ type: 'repoInitialized', branch: DEFAULT_BRANCH })
  ctx.explain('initDone', { branch: DEFAULT_BRANCH })
}
