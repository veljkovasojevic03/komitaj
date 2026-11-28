// The final project: one work day at the bakery in stages. Each stage is
// played like a level; it starts from the tidy end of the stages before it
// (the project setup plus their solutions), so a stage can be restarted alone.

import type { Dictionary } from '../i18n'
import { DEPO_URL, depoSetup, publishSite } from './depo'
import { gitSubcommand, optimalMoves } from './goal'
import type { GoalSpec, Meanwhile, Playable, SetupStep, Step } from './types'

export type StageId = keyof Dictionary['project']['stages']

export interface Stage {
  id: StageId
  /** What happens between the stages (usually the colleague's work), before this one starts. */
  before?: SetupStep[]
  meanwhile?: Meanwhile[]
  goal: GoalSpec
  solution: Step[]
  alternatives?: Step[][]
}

export const PROJECT_ID = 'radni-dan'

const kolega = (commands: string[]): SetupStep[] => commands.map((c) => ({ kolega: c }))

/** Final prices in cene.txt once the colleague's pie and the player's cake are both in. */
const mergedPrices = [
  'echo "kifla 60" > cene.txt',
  'echo "pita 300" >> cene.txt',
  'echo "torta 1500" >> cene.txt',
]

const setup = depoSetup(publishSite, [{ url: DEPO_URL, requireReview: true }])

export const STAGES: readonly Stage[] = [
  {
    id: 'jutro',
    goal: { graph: true, branches: true, head: true, remoteBranches: true },
    solution: [`git clone ${DEPO_URL}`],
  },
  {
    id: 'grana',
    goal: { graph: true, branches: true, head: true },
    solution: [
      'git switch -c torte',
      'echo "Torte po porudžbini" > torte.txt',
      'git add torte.txt',
      'git commit -m "Torte po porudžbini"',
    ],
  },
  {
    id: 'cena',
    goal: { graph: true, branches: true, head: true },
    solution: ['echo "torta 1500" >> cene.txt', 'git commit -am "Cena torte"'],
  },
  {
    id: 'predlog',
    meanwhile: [
      {
        after: 'depo:openPull',
        kolega: [
          {
            type: 'review',
            url: DEPO_URL,
            number: 1,
            verdict: 'changes',
            comment: 'project.stages.predlog.review',
          },
        ],
      },
    ],
    goal: { server: true, pulls: true, upstreams: true },
    solution: [
      'git push -u origin torte',
      { type: 'openPull', url: DEPO_URL, head: 'torte', base: 'main', title: 'Torte' },
    ],
  },
  {
    id: 'ispravka',
    meanwhile: [
      {
        after: 'push',
        kolega: [
          {
            type: 'review',
            url: DEPO_URL,
            number: 1,
            verdict: 'approve',
            comment: 'project.stages.ispravka.review',
          },
        ],
      },
    ],
    goal: { server: true, graph: true, branches: true },
    solution: ['echo "Rok: dva dana" >> torte.txt', 'git commit -am "Rok za torte"', 'git push'],
  },
  {
    id: 'konflikt',
    // The colleague adds the pie straight to main, on the line after the bread roll.
    before: kolega(['echo "pita 300" >> cene.txt', 'git commit -am "Pita"', 'git push']),
    goal: { server: true, resolved: true },
    solution: [
      'git fetch',
      'git merge origin/main',
      ...mergedPrices,
      'git add cene.txt',
      'git commit -m "Spojen main: pita i torta"',
      'git push',
    ],
  },
  {
    id: 'spajanje',
    goal: { server: true, pulls: true },
    solution: [{ type: 'mergePull', url: DEPO_URL, number: 1 }],
  },
  {
    id: 'osvezi',
    goal: { graph: true, branches: true, head: true, remoteBranches: true },
    solution: ['git switch main', 'git pull'],
  },
  {
    id: 'greska',
    // A typo goes live: the colleague pushes "kifla 600".
    before: kolega([
      'git pull',
      'echo "kifla 600" > cene.txt',
      'echo "pita 300" >> cene.txt',
      'echo "torta 1500" >> cene.txt',
      'git commit -am "Nove cene"',
      'git push',
    ]),
    goal: { server: true, graph: true, branches: true, head: true },
    solution: ['git pull', 'git revert HEAD', 'git push'],
  },
  {
    id: 'ciscenje',
    goal: { server: true, branches: true, remoteBranches: true },
    solution: ['git branch -d torte', 'git push origin --delete torte'],
  },
]

/** What a step counts as for `meanwhile`, assuming it succeeds (solutions always do). */
function trigger(step: Step): string | null {
  return typeof step === 'string' ? gitSubcommand(step) : `depo:${step.type}`
}

/** A finished stage as setup steps: what happened before it, its solution and the colleague's replies. */
function playedOut(stage: Stage): SetupStep[] {
  const out: SetupStep[] = [...(stage.before ?? [])]
  const waiting = [...(stage.meanwhile ?? [])]
  for (const step of stage.solution) {
    out.push(step)
    if (waiting.length && waiting[0].after === trigger(step)) {
      out.push(...waiting.shift()!.kolega.map((k) => ({ kolega: k })))
    }
  }
  return out
}

/** Stage `index` as a playable level: it starts where the stages before it end. */
export function stageLevel(index: number): Playable {
  const stage = STAGES[index]
  return {
    id: `${PROJECT_ID}/${stage.id}`,
    setup: {
      ...setup,
      commands: [
        ...setup.commands,
        ...STAGES.slice(0, index).flatMap(playedOut),
        ...(stage.before ?? []),
      ],
    },
    meanwhile: stage.meanwhile,
    goal: stage.goal,
    solution: stage.solution,
    alternatives: stage.alternatives,
  }
}

/** Git commands for 3 stars over the whole project. */
export function projectOptimal(): number {
  return STAGES.reduce((sum, _, i) => sum + optimalMoves(stageLevel(i)), 0)
}

export interface StageResult {
  moves: number
  hints: number
}

/**
 * Stars for the whole project: by all moves (2 stars up to five over the optimum),
 * capped by the deepest hint taken in any stage, like a level.
 */
export function projectStars(results: readonly StageResult[]): 1 | 2 | 3 {
  const optimal = projectOptimal()
  const moves = results.reduce((sum, r) => sum + r.moves, 0)
  const hints = Math.max(0, ...results.map((r) => r.hints))
  const byMoves = moves <= optimal ? 3 : moves <= optimal + 5 ? 2 : 1
  const cap = hints >= 3 ? 1 : hints === 2 ? 2 : 3
  return Math.min(byMoves, cap) as 1 | 2 | 3
}
