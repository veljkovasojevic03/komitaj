// Tab completion for the terminal: the last word of the input is completed
// from commands, git subcommands, flags, branch names or file names.

import { GIT_SUBCOMMANDS, SHELL_COMMANDS, type RepoState } from '../../engine'

export interface Completion {
  /** The input after completion (unchanged when nothing matches). */
  value: string
  /** All matches when there are several, to show to the player. */
  options: string[]
}

const FLAGS: Record<string, string[]> = {
  commit: ['-m', '-a', '-am'],
  switch: ['-c', '--detach'],
  checkout: ['-b'],
  branch: ['-d', '-D', '-a', '-r', '-vv'],
  push: ['-u', '--delete'],
  pull: ['--rebase', '--no-rebase', '--ff-only'],
  fetch: ['--prune'],
  remote: ['-v'],
  merge: ['--abort', '--no-ff'],
  reset: ['--soft', '--mixed', '--hard'],
  log: ['--oneline'],
  status: ['-s'],
}

const BRANCH_ARGS = [
  'switch',
  'checkout',
  'merge',
  'rebase',
  'branch',
  'reset',
  'revert',
  'log',
  'diff',
]
/** `git push origin <branch>`: a remote name first, then branch names. */
const REMOTE_ARGS = ['push', 'pull', 'fetch']
const FILE_ARGS = ['add', 'rm', 'diff', 'checkout', 'reset']
const SHELL_FILE_ARGS = ['cat', 'rm', 'touch']

function candidates(words: string[], repo: RepoState): string[] {
  const current = words[words.length - 1]
  if (words.length === 1) return ['git', ...SHELL_COMMANDS]
  const [command, sub] = words
  const files = [
    ...new Set([...Object.keys(repo.worktree), ...Object.keys(repo.git?.index ?? {})]),
  ].sort()
  if (command !== 'git') return SHELL_FILE_ARGS.includes(command) ? files : []
  if (words.length === 2) return GIT_SUBCOMMANDS
  if (current.startsWith('-')) return FLAGS[sub] ?? []
  const git = repo.git
  const branches = Object.keys(git?.branches ?? {}).sort()
  if (sub === 'clone') return Object.keys(repo.server).sort()
  if (sub === 'remote') return ['add', 'remove', '-v']
  if (REMOTE_ARGS.includes(sub)) {
    const args = words.slice(2, -1).filter((w) => !w.startsWith('-'))
    return args.length === 0 ? Object.keys(git?.remotes ?? {}).sort() : branches
  }
  const tracking = Object.keys(git?.remoteBranches ?? {}).sort()
  return [
    ...(BRANCH_ARGS.includes(sub) ? [...branches, ...tracking] : []),
    ...(FILE_ARGS.includes(sub) ? files : []),
  ]
}

function commonPrefix(words: string[]): string {
  let prefix = words[0] ?? ''
  for (const w of words) while (!w.startsWith(prefix)) prefix = prefix.slice(0, -1)
  return prefix
}

export function complete(input: string, repo: RepoState): Completion {
  // Inside an open quote (a commit message) there is nothing to complete.
  if ((input.match(/"/g) ?? []).length % 2 === 1) return { value: input, options: [] }
  const words = input.trimStart().split(/\s+/)
  const current = words[words.length - 1]
  const matches = [...new Set(candidates(words, repo))].filter((c) => c.startsWith(current))
  const head = input.slice(0, input.length - current.length)
  if (matches.length === 1) return { value: `${head}${matches[0]} `, options: [] }
  if (matches.length === 0) return { value: input, options: [] }
  return { value: head + commonPrefix(matches), options: matches }
}
