// Mutable working context for one command. `run` clones the state first, so
// commands may mutate `ctx.state` freely; the caller only sees the new copy.

import type {
  EngineEvent,
  Explanation,
  ExplanationCode,
  GitRepo,
  OutputLine,
  RepoState,
} from './types'

export class Ctx {
  output: OutputLine[] = []
  events: EngineEvent[] = []
  exitCode = 0
  explanation?: Explanation
  readonly state: RepoState

  constructor(state: RepoState) {
    this.state = state
  }

  get repo(): GitRepo {
    if (!this.state.git) throw new Error('repository not initialized')
    return this.state.git
  }

  out(...lines: string[]): void {
    for (const text of lines) this.output.push({ stream: 'stdout', text })
  }

  err(...lines: string[]): void {
    for (const text of lines) this.output.push({ stream: 'stderr', text })
  }

  emit(event: EngineEvent): void {
    this.events.push(event)
  }

  explain(code: ExplanationCode, params?: Explanation['params']): void {
    this.explanation = { code, params }
  }

  /** Report a failure: stderr lines, an exit code and an explanation code. */
  fail(exitCode: number, code: ExplanationCode, lines: string[], params?: Explanation['params']) {
    this.err(...lines)
    this.exitCode = exitCode
    this.explain(code, params)
  }
}
