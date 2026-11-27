import type { Ctx } from '../context'
import { blobHash, sortedNames } from '../objects'
import { commitEntries, headCommit } from '../repo'

export function gitRm(ctx: Ctx, args: string[]): void {
  const repo = ctx.repo
  const cached = args.includes('--cached')
  const force = args.includes('-f') || args.includes('--force')
  const unknown = args.find((a) => a.startsWith('-') && !['--cached', '-f', '--force'].includes(a))
  const paths = args.filter((a) => !a.startsWith('-'))
  if (unknown || paths.length === 0) {
    ctx.fail(129, 'unsupported', [], { command: `git rm ${args.join(' ')}` })
    return
  }

  for (const path of paths) {
    if (!(path in repo.index) && !(path in repo.unmerged)) {
      ctx.fail(128, 'addNoMatch', [`fatal: pathspec '${path}' did not match any files`], {
        file: path,
      })
      return
    }
  }

  // Like git, refuse to lose changes that exist nowhere else.
  const head = commitEntries(repo, headCommit(repo))
  const stagedAndModified: string[] = []
  const staged: string[] = []
  const modified: string[] = []
  for (const path of paths) {
    if (force || path in repo.unmerged) continue
    const indexed = repo.index[path]
    const content = ctx.state.worktree[path]
    const worktreeDiffers = content !== undefined && blobHash(content) !== indexed
    const indexDiffers = indexed !== head[path]
    if (
      indexDiffers &&
      worktreeDiffers &&
      content !== undefined &&
      blobHash(content) !== head[path]
    ) {
      stagedAndModified.push(path)
    } else if (indexDiffers && !cached) staged.push(path)
    else if (worktreeDiffers && !cached) modified.push(path)
  }
  const problems: [string[], string, string][] = [
    [
      stagedAndModified,
      'staged content different from both the\nfile and the HEAD',
      '(use -f to force removal)',
    ],
    [
      staged,
      'changes staged in the index',
      '(use --cached to keep the file, or -f to force removal)',
    ],
    [modified, 'local modifications', '(use --cached to keep the file, or -f to force removal)'],
  ]
  const lines: string[] = []
  for (const [files, what, hint] of problems) {
    if (!files.length) continue
    const plural = files.length > 1
    lines.push(
      ...`error: the following file${plural ? 's have' : ' has'} ${what}:`.split('\n'),
      ...files.map((p) => `    ${p}`),
      hint,
    )
  }
  if (lines.length) {
    ctx.fail(1, 'unsupported', lines, { command: 'git rm' })
    return
  }

  for (const path of sortedNames(paths)) {
    delete repo.index[path]
    delete repo.unmerged[path]
    if (!cached) delete ctx.state.worktree[path]
    ctx.out(`rm '${path}'`)
  }
  ctx.emit({ type: 'indexChanged', paths })
  if (!cached) ctx.emit({ type: 'worktreeChanged', paths })
}
