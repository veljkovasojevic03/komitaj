import { describe, expect, it } from 'vitest'
import { createRepo, run } from '../engine'
import { t } from '../i18n'
import {
  countsAsMove,
  gitSubcommand,
  goalMet,
  goalMismatches,
  isResolved,
  meanwhileAfter,
  playCommands,
  playLevel,
  solutionMoves,
  starsFor,
  startState,
  startWorld,
  targetState,
  targetStates,
} from './goal'
import { levelById, levels } from './index'
import type { GoalSpec, Level } from './types'

const base = ['git init', 'echo a > a.txt', 'git add .', 'git commit -m A']
const repoAfter = (commands: string[]) => playCommands(createRepo(), commands)
const shape: GoalSpec = { graph: true, branches: true, head: true }

describe('goalMismatches', () => {
  it('ignores commit messages, times and hashes', () => {
    const target = repoAfter([...base, 'echo b > b.txt', 'git add .', 'git commit -m B'])
    const player = repoAfter([
      'echo zzz > other.txt',
      ...base.slice(0, 1),
      'echo x > x.txt',
      'git add .',
      'git commit -m "Something else"',
      'echo y > y.txt',
      'git add y.txt',
      'git commit -m Y',
    ])
    expect(goalMismatches(shape, player, target, new Set())).toEqual([])
  })

  it('needs a repository when the target has one', () => {
    expect(goalMismatches(shape, createRepo(), repoAfter(['git init']), new Set())).toEqual([
      'repo',
    ])
  })

  it('tells a linear history from a branch with the same commit count', () => {
    const target = repoAfter([
      ...base,
      'git switch -c b',
      'echo b > b.txt',
      'git add .',
      'git commit -m B',
    ])
    const onMain = repoAfter([
      ...base,
      'echo b > b.txt',
      'git add .',
      'git commit -m B',
      'git branch b',
    ])
    // Same DAG, but main moved too and HEAD stayed on main.
    expect(goalMismatches(shape, onMain, target, new Set())).toEqual(['branches', 'head'])
  })

  it('compares the number of commits with the same shape', () => {
    const fork = (n: number) => {
      const cmds = [...base]
      for (let i = 0; i < n; i++) {
        cmds.push(
          `git switch -c b${i} main`,
          `echo ${i} > f${i}.txt`,
          'git add .',
          `git commit -m F${i}`,
        )
      }
      return repoAfter(cmds)
    }
    const two = fork(2)
    const oneTwice = repoAfter([
      ...base,
      'git switch -c b0',
      'echo 0 > f0.txt',
      'git add .',
      'git commit -m F0',
      'git branch b1',
    ])
    expect(goalMismatches({ graph: true }, oneTwice, two, new Set())).toEqual(['graph'])
    expect(goalMismatches({ graph: true }, fork(2), two, new Set())).toEqual([])
  })

  it('keeps the parent order of merge commits', () => {
    const setup = [
      ...base,
      'git switch -c side',
      'echo s > s.txt',
      'git add .',
      'git commit -m S',
      // Two commits on side, one on main: the parents have different shapes.
      'echo t > t.txt',
      'git add .',
      'git commit -m T',
      'git switch main',
      'echo m > m.txt',
      'git add .',
      'git commit -m M',
    ]
    const target = repoAfter([...setup, 'git merge side'])
    // Merging main into side gives the same commits but swapped parents and refs.
    const swapped = repoAfter([...setup, 'git switch side', 'git merge main'])
    expect(goalMismatches({ graph: true }, swapped, target, new Set())).toEqual(['graph'])
  })

  it('compares snapshots, the index and the working tree when asked', () => {
    const target = repoAfter([...base, 'echo b > b.txt', 'git add b.txt'])
    const other = repoAfter([...base, 'echo c > b.txt', 'git add b.txt'])
    expect(goalMismatches({ index: true, worktree: true }, other, target, new Set())).toEqual([
      'worktree',
      'index',
    ])
    const changed = repoAfter(['git init', 'echo z > a.txt', 'git add .', 'git commit -m A'])
    expect(goalMismatches({ snapshots: true }, changed, repoAfter(base), new Set())).toEqual([
      'graph',
    ])
  })

  it('compares a detached HEAD by the commit it points at', () => {
    const two = [...base, 'echo b > b.txt', 'git add .', 'git commit -m B']
    const target = repoAfter([...two, 'git checkout HEAD~1'])
    expect(
      goalMismatches({ head: true }, repoAfter([...two, 'git checkout HEAD~1']), target, new Set()),
    ).toEqual([])
    expect(
      goalMismatches({ head: true }, repoAfter([...two, 'git checkout HEAD']), target, new Set()),
    ).toEqual(['head'])
  })

  it('requires the listed git subcommands', () => {
    const state = repoAfter(['git init'])
    expect(goalMismatches({ used: ['status'] }, state, state, new Set(['log']))).toEqual(['used'])
    expect(goalMismatches({ used: ['status'] }, state, state, new Set(['status']))).toEqual([])
  })
})

describe('isResolved', () => {
  const conflict = [
    'git init',
    'echo a > f.txt',
    'git add .',
    'git commit -m A',
    'git switch -c side',
    'echo b > f.txt',
    'git commit -am B',
    'git switch main',
    'echo c > f.txt',
    'git commit -am C',
  ]

  it('needs the merge concluded without conflict markers', () => {
    const merging = run(repoAfter(conflict), 'git merge side')
    expect(countsAsMove(merging)).toBe(true)
    expect(isResolved(merging.state)).toBe(false)
    // Committing the file with its markers still left in is not a resolution.
    const lazy = playCommands(merging.state, ['git add f.txt', 'git commit -m M'])
    expect(isResolved(lazy)).toBe(false)
    const fixed = playCommands(merging.state, [
      'echo bc > f.txt',
      'git add f.txt',
      'git commit -m M',
    ])
    expect(isResolved(fixed)).toBe(true)
  })

  it('does not count failed commands as moves', () => {
    expect(countsAsMove(run(repoAfter(['git init']), 'git comit'))).toBe(false)
    expect(countsAsMove(run(repoAfter(['git init']), 'echo x > y'))).toBe(false)
  })
})

describe('gitSubcommand', () => {
  it('reads the subcommand of git commands only', () => {
    expect(gitSubcommand('  git   status ')).toBe('status')
    expect(gitSubcommand('git commit -m "x y"')).toBe('commit')
    expect(gitSubcommand('echo git status')).toBeNull()
    expect(gitSubcommand('git')).toBeNull()
  })
})

describe('starsFor', () => {
  const level = { solution: ['git a', 'echo x > y', 'git b'] } as unknown as Level
  it('gives stars by moves and caps them by hints', () => {
    expect(solutionMoves(level)).toBe(2)
    expect(starsFor(level, 2, 0)).toBe(3)
    expect(starsFor(level, 4, 0)).toBe(2)
    expect(starsFor(level, 5, 0)).toBe(1)
    expect(starsFor(level, 1, 1)).toBe(3)
    expect(starsFor(level, 1, 2)).toBe(2)
    expect(starsFor(level, 1, 3)).toBe(1)
  })
})

/** Play a level like the game does: count successful git commands, let the colleague work. */
function solve(level: Level, commands = level.solution) {
  let world = startWorld(level)
  let fired: number[] = []
  const used = new Set<string>()
  let moves = 0
  for (const command of commands) {
    const result = run(world.player, command)
    // Every step works; a merge that stops on a conflict is a planned step.
    expect(result.exitCode === 0 || countsAsMove(result), command).toBe(true)
    world = { ...world, player: result.state }
    if (result.isGit) {
      expect(countsAsMove(result), command).toBe(true)
      moves++
      const sub = gitSubcommand(command)!
      used.add(sub)
      ;({ world, fired } = meanwhileAfter(level, world, fired, sub))
    }
  }
  expect(fired.length, 'every meanwhile step ran').toBe(level.meanwhile?.length ?? 0)
  return { state: world.player, used, moves }
}

describe.each(levels.map((level) => [level.id, level] as const))('level %s', (_, level) => {
  it('is not solved at the start', () => {
    const start = startState(level)
    expect(goalMet(level.goal, start, targetStates(level), new Set())).toBe(false)
  })

  it('is solved by its solution with 3 stars', () => {
    const { state, used, moves } = solve(level)
    expect(goalMismatches(level.goal, state, targetState(level), used)).toEqual([])
    expect(starsFor(level, moves, 0)).toBe(3)
  })

  it.each((level.alternatives ?? []).map((commands, i) => [i + 1, commands] as const))(
    'is solved by alternative %i too',
    (_, commands) => {
      const { state, used } = solve(level, commands)
      expect(goalMet(level.goal, state, targetStates(level), used)).toBe(true)
      // An alternative is a different end state, not a copy of the solution's.
      expect(goalMismatches(level.goal, state, targetState(level), used)).not.toEqual([])
    },
  )

  it('has all of its texts', () => {
    for (const field of [
      'title',
      'story',
      'concept',
      'analogy',
      'task',
      'hint1',
      'hint2',
    ] as const) {
      expect(t(`levels.${level.id}.${field}`)).not.toMatch(/^levels\./)
    }
  })
})

describe('level registry', () => {
  it('has unique ids', () => {
    expect(new Set(levels.map((l) => l.id)).size).toBe(levels.length)
  })
})

describe('goals with the Depo', () => {
  const level = levelById('push-upstream')!
  const play = (commands: string[]) => playLevel(level, commands).player
  const branch = ['git switch -c akcija', 'touch a', 'git add a', 'git commit -m A']

  it('tells a pushed branch from one that is only local', () => {
    const goal = { server: true, remoteBranches: true, upstreams: true }
    const target = targetState(level)
    expect(goalMismatches(goal, play(branch), target, new Set())).toEqual([
      'server',
      'remoteBranches',
      'upstreams',
    ])
    // Pushed, but without -u: the branch does not track origin/akcija.
    const plain = play([...branch, 'git push origin akcija'])
    expect(goalMismatches(goal, plain, target, new Set())).toEqual(['upstreams'])
    const fixed = playCommands(plain, ['git branch -u origin/akcija'])
    expect(goalMismatches(goal, fixed, target, new Set())).toEqual([])
  })
})

describe('meanwhile', () => {
  const level = levelById('rejected')!

  it('lets the colleague push once, after the first commit', () => {
    let world = startWorld(level)
    const before = world.player.server
    let step = meanwhileAfter(level, world, [], 'status')
    expect(step.fired).toEqual([])
    expect(step.world.player.server).toBe(before)
    step = meanwhileAfter(level, world, [], 'commit')
    expect(step.fired).toEqual([0])
    expect(step.events.some((e) => e.type === 'serverBranchMoved')).toBe(true)
    world = step.world
    expect(meanwhileAfter(level, world, step.fired, 'commit').world).toBe(world)
  })

  it('makes the first push of the level fail', () => {
    const world = playLevel(level, ['echo x >> cene.txt', 'git commit -am X'])
    const push = run(world.player, 'git push')
    expect(push.exitCode).toBe(1)
    expect(push.output.map((l) => l.text)).toContain(
      ' ! [rejected]        main -> main (fetch first)',
    )
  })
})

describe('level setup with a colleague', () => {
  it('runs colleague steps in their own folder on the shared server', () => {
    const url = 'https://depo.komitaj/kifla/pekara.git'
    const level = {
      id: 'init',
      setup: {
        path: '/home/ti',
        server: [url],
        commands: [
          { kolega: `git clone ${url}` },
          { kolega: 'echo a > a.txt' },
          { kolega: 'git add .' },
          { kolega: 'git commit -m A' },
          { kolega: 'git push' },
          `git clone ${url}`,
        ],
      },
      goal: {},
      solution: [],
    } satisfies Level
    const { player, kolega } = startWorld(level)
    expect(player.path).toBe('/home/ti/pekara')
    expect(player.git!.branches.main).toBe(kolega.git!.branches.main)
    expect(player.worktree).toEqual({ 'a.txt': 'a\n' })
  })
})
