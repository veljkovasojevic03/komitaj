import type { Ctx } from '../context'
import { writeBlob } from '../objects'

export function gitAdd(ctx: Ctx, args: string[]): void {
  const repo = ctx.repo
  const worktree = ctx.state.worktree
  const all = args.some((a) => a === '-A' || a === '--all')
  const pathspecs = args.filter((a) => !a.startsWith('-') || a === '-')

  if (pathspecs.length === 0 && !all) {
    ctx.err(
      'Nothing specified, nothing added.',
      "hint: Maybe you wanted to say 'git add .'?",
      'hint: Disable this message with "git config set advice.addEmptyPathspec false"',
    )
    ctx.explain('addNothing')
    return
  }

  const known = new Set([
    ...Object.keys(worktree),
    ...Object.keys(repo.index),
    ...Object.keys(repo.unmerged),
  ])
  const paths = new Set<string>()
  if (all || pathspecs.includes('.')) {
    for (const p of known) paths.add(p)
  }
  for (const spec of pathspecs) {
    if (spec === '.') continue
    if (!known.has(spec)) {
      ctx.fail(128, 'addNoMatch', [`fatal: pathspec '${spec}' did not match any files`], {
        file: spec,
      })
      return
    }
    paths.add(spec)
  }

  const changed: string[] = []
  for (const path of paths) {
    const before = repo.index[path]
    // Adding a conflicted path marks it as resolved.
    const wasUnmerged = path in repo.unmerged
    delete repo.unmerged[path]
    if (path in worktree) repo.index[path] = writeBlob(repo, worktree[path])
    else delete repo.index[path]
    if (repo.index[path] !== before || wasUnmerged) changed.push(path)
  }
  if (changed.length) ctx.emit({ type: 'indexChanged', paths: changed.sort() })
  ctx.explain('addDone', { count: changed.length })
}
