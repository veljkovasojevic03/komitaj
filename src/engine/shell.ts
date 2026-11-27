// Minimal shell helpers for editing files from the terminal. These are not git
// commands and never count as moves.

import type { Ctx } from './context'
import type { ParsedCommand } from './parse'
import { sortedNames } from './objects'

/** Komitaj projects are flat: plain file names only, no folders. */
export function isValidFileName(name: string): boolean {
  return name !== '' && name !== '.' && name !== '..' && name !== '.git' && !/[/\\]/.test(name)
}

function touch(ctx: Ctx, files: string[]): void {
  if (files.length === 0) {
    ctx.fail(1, 'parseError', ['touch: missing file operand'])
    return
  }
  const changed: string[] = []
  for (const file of files) {
    if (!isValidFileName(file)) {
      ctx.fail(
        1,
        'shellInvalidName',
        [`touch: cannot touch '${file}': No such file or directory`],
        {
          file,
        },
      )
      continue
    }
    if (!(file in ctx.state.worktree)) {
      ctx.state.worktree[file] = ''
      changed.push(file)
    }
  }
  if (changed.length) ctx.emit({ type: 'worktreeChanged', paths: changed })
}

function echo(ctx: Ctx, args: string[], redirect: ParsedCommand['redirect']): void {
  const noNewline = args[0] === '-n'
  const text = (noNewline ? args.slice(1) : args).join(' ') + (noNewline ? '' : '\n')
  if (!redirect) {
    ctx.out(...text.replace(/\n$/, '').split('\n'))
    return
  }
  const file = redirect.target
  if (!isValidFileName(file)) {
    ctx.fail(1, 'shellInvalidName', [`bash: ${file}: No such file or directory`], { file })
    return
  }
  const before = ctx.state.worktree[file] ?? ''
  ctx.state.worktree[file] = redirect.append ? before + text : text
  ctx.emit({ type: 'worktreeChanged', paths: [file] })
}

function cat(ctx: Ctx, files: string[]): void {
  for (const file of files) {
    const content = ctx.state.worktree[file]
    if (content === undefined) {
      ctx.fail(1, 'shellNoSuchFile', [`cat: ${file}: No such file or directory`], { file })
      continue
    }
    if (content !== '') ctx.out(...content.replace(/\n$/, '').split('\n'))
  }
}

function rm(ctx: Ctx, args: string[]): void {
  const force = args.includes('-f')
  const files = args.filter((a) => a !== '-f')
  const removed: string[] = []
  for (const file of files) {
    if (!(file in ctx.state.worktree)) {
      if (!force) {
        ctx.fail(1, 'shellNoSuchFile', [`rm: cannot remove '${file}': No such file or directory`], {
          file,
        })
      }
      continue
    }
    delete ctx.state.worktree[file]
    removed.push(file)
  }
  if (removed.length) ctx.emit({ type: 'worktreeChanged', paths: removed })
}

export const SHELL_COMMANDS = ['touch', 'echo', 'cat', 'ls', 'rm', 'pwd', 'help', 'clear'] as const

/** Run a shell helper. Returns false if `argv[0]` is not one of them. */
export function runShell(ctx: Ctx, command: ParsedCommand): boolean {
  const [name, ...args] = command.argv
  if (command.redirect && name !== 'echo') {
    ctx.fail(1, 'unsupported', [], { command: name })
    return true
  }
  switch (name) {
    case 'touch':
      touch(ctx, args)
      return true
    case 'echo':
      echo(ctx, args, command.redirect)
      return true
    case 'cat':
      cat(ctx, args)
      return true
    case 'ls': {
      const names = sortedNames(Object.keys(ctx.state.worktree))
      if (names.length) ctx.out(names.join('  '))
      return true
    }
    case 'rm':
      rm(ctx, args)
      return true
    case 'pwd':
      ctx.out(ctx.state.path)
      return true
    case 'help':
      ctx.explain('help')
      return true
    case 'clear':
      ctx.emit({ type: 'clearTerminal' })
      return true
    default:
      return false
  }
}
