import type { Ctx } from '../context'
import { shortHash, sortedNames } from '../objects'
import { headCommit, isAncestor, isValidBranchName, resolveRevision } from '../repo'
import type { Hash } from '../types'

/**
 * Validate and create a branch. Returns the commit it points to, or null after
 * reporting an error. Shared by `branch`, `switch -c` and `checkout -b`.
 */
export function createBranch(ctx: Ctx, name: string, startPoint?: string): Hash | null {
  const repo = ctx.repo
  if (!isValidBranchName(name)) {
    ctx.fail(
      128,
      'branchInvalidName',
      [
        `fatal: '${name}' is not a valid branch name`,
        "hint: See 'git help check-ref-format'",
        'hint: Disable this message with "git config set advice.refSyntax false"',
      ],
      { branch: name },
    )
    return null
  }
  if (name in repo.branches) {
    ctx.fail(128, 'branchExists', [`fatal: a branch named '${name}' already exists`], {
      branch: name,
    })
    return null
  }
  const conflict = Object.keys(repo.branches).find(
    (b) => b.startsWith(`${name}/`) || name.startsWith(`${b}/`),
  )
  if (conflict) {
    const [existing, wanted] = [`refs/heads/${conflict}`, `refs/heads/${name}`]
    ctx.fail(
      128,
      'branchInvalidName',
      [`fatal: cannot lock ref '${wanted}': '${existing}' exists; cannot create '${wanted}'`],
      { branch: name },
    )
    return null
  }

  const start = startPoint ?? 'HEAD'
  const hash = resolveRevision(repo, start)
  if (!hash) {
    const shown = startPoint ?? (repo.head.kind === 'branch' ? repo.head.name : 'HEAD')
    ctx.fail(128, startPoint ? 'branchNotFound' : 'branchNoCommits', [
      `fatal: not a valid object name: '${shown}'`,
    ])
    return null
  }
  repo.branches[name] = hash
  ctx.emit({ type: 'branchCreated', name, hash })
  ctx.explain('branchCreated', { branch: name })
  return hash
}

function deleteBranches(ctx: Ctx, names: string[], force: boolean): void {
  const repo = ctx.repo
  if (names.length === 0) {
    ctx.fail(128, 'unsupported', ['fatal: branch name required'], { command: 'git branch -d' })
    return
  }
  for (const name of names) {
    const hash = repo.branches[name]
    if (hash === undefined) {
      ctx.fail(1, 'branchNotFound', [`error: branch '${name}' not found`], { branch: name })
      continue
    }
    if (repo.head.kind === 'branch' && repo.head.name === name) {
      ctx.fail(
        1,
        'branchDeleteCurrent',
        [`error: cannot delete branch '${name}' used by worktree at '${ctx.state.path}'`],
        { branch: name },
      )
      continue
    }
    const head = headCommit(repo)
    if (!force && !(head && isAncestor(repo, hash, head))) {
      ctx.fail(
        1,
        'branchNotMerged',
        [
          `error: the branch '${name}' is not fully merged`,
          `hint: If you are sure you want to delete it, run 'git branch -D ${name}'`,
          'hint: Disable this message with "git config set advice.forceDeleteBranch false"',
        ],
        { branch: name },
      )
      continue
    }
    delete repo.branches[name]
    ctx.out(`Deleted branch ${name} (was ${shortHash(hash)}).`)
    ctx.emit({ type: 'branchDeleted', name, hash })
    if (ctx.exitCode === 0) ctx.explain('branchDeleted', { branch: name })
  }
}

export function gitBranch(ctx: Ctx, args: string[]): void {
  const repo = ctx.repo
  const flags = args.filter((a) => a.startsWith('-'))
  const rest = args.filter((a) => !a.startsWith('-'))

  if (flags.includes('-d') || flags.includes('--delete') || flags.includes('-D')) {
    const force = flags.includes('-D') || flags.includes('--force') || flags.includes('-f')
    deleteBranches(ctx, rest, force)
    return
  }
  if (flags.includes('--show-current')) {
    if (repo.head.kind === 'branch') ctx.out(repo.head.name)
    return
  }
  if (flags.length) {
    ctx.fail(129, 'unsupported', [`error: unknown option '${flags[0]}'`], {
      command: `git branch ${flags[0]}`,
    })
    return
  }
  if (rest.length === 0) {
    const lines: string[] = []
    if (repo.head.kind === 'detached')
      lines.push(
        `* (HEAD detached ${repo.head.hash === repo.detachedAt ? 'at' : 'from'} ${shortHash(repo.detachedAt ?? repo.head.hash)})`,
      )
    for (const name of sortedNames(Object.keys(repo.branches))) {
      const current = repo.head.kind === 'branch' && repo.head.name === name
      lines.push(`${current ? '*' : ' '} ${name}`)
    }
    ctx.out(...lines)
    return
  }
  if (rest.length > 2) {
    ctx.fail(128, 'unsupported', ['fatal: too many arguments'], { command: 'git branch' })
    return
  }
  createBranch(ctx, rest[0], rest[1])
}
