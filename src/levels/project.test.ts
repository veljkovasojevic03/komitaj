import { describe, expect, it } from 'vitest'
import { t } from '../i18n'
import { doStep, gitSubcommand, goalMet, meanwhileAfter, startWorld, targetStates } from './goal'
import { projectOptimal, projectStars, STAGES, stageLevel } from './project'

describe.each(STAGES.map((stage, i) => [i + 1, stage.id, i] as const))(
  'project stage %i (%s)',
  (_, id, index) => {
    const level = stageLevel(index)

    it('is not solved at the start, and its solution solves it', () => {
      let world = startWorld(level)
      const targets = targetStates(level)
      expect(goalMet(level.goal, world.player, targets, new Set())).toBe(false)
      let fired: number[] = []
      const used = new Set<string>()
      for (const step of level.solution) {
        const result = doStep(world.player, step)
        expect(result.ok, JSON.stringify(step)).toBe(true)
        world = { ...world, player: result.state }
        const sub = gitSubcommand(step)
        if (sub) used.add(sub)
        if (result.trigger) ({ world, fired } = meanwhileAfter(level, world, fired, result.trigger))
      }
      expect(fired.length).toBe(level.meanwhile?.length ?? 0)
      expect(goalMet(level.goal, world.player, targets, used)).toBe(true)
    })

    it('has all of its texts', () => {
      for (const field of ['title', 'task', 'hint1', 'hint2', 'why'] as const) {
        expect(t(`project.stages.${id}.${field}`)).not.toMatch(/^project\./)
      }
    })
  },
)

describe('project', () => {
  it('starts each stage where the one before it ends', () => {
    for (let i = 1; i < STAGES.length; i++) {
      const before = targetStates(stageLevel(i - 1))[0]
      const start = startWorld(stageLevel(i)).player
      // The colleague may work in between, but the player's repository is the same.
      expect(start.git?.branches).toEqual(before.git?.branches)
    }
  })

  it('gives stars for the whole project', () => {
    const optimal = projectOptimal()
    const exact = STAGES.map(() => ({ moves: 0, hints: 0 }))
    exact[0].moves = optimal
    expect(projectStars(exact)).toBe(3)
    exact[0].moves = optimal + 5
    expect(projectStars(exact)).toBe(2)
    exact[0].moves = optimal + 6
    expect(projectStars(exact)).toBe(1)
    exact[0].moves = optimal
    exact[3].hints = 2
    expect(projectStars(exact)).toBe(2)
  })
})
