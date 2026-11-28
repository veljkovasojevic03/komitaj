import { describe, it } from 'vitest'
import { compareWithGit, gitAvailable } from './harness'
import { historyScenarios } from './scenarios-history'

describe.skipIf(!gitAvailable())('engine matches real git: history', () => {
  for (const [name, commands] of Object.entries(historyScenarios)) {
    it(name, () => compareWithGit(commands))
  }
})
