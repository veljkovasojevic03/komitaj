import { describe, it } from 'vitest'
import { compareWithGit, gitAvailable } from './harness'
import { scenarios } from './scenarios'
import { historyScenarios } from './scenarios-history'

describe.skipIf(!gitAvailable())('engine matches real git', () => {
  for (const [name, commands] of Object.entries({ ...scenarios, ...historyScenarios })) {
    it(name, () => compareWithGit(commands))
  }
})
