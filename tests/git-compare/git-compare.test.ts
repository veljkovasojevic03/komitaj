import { describe, it } from 'vitest'
import { compareWithGit, gitAvailable } from './harness'
import { scenarios } from './scenarios'

describe.skipIf(!gitAvailable())('engine matches real git', () => {
  for (const [name, commands] of Object.entries(scenarios)) {
    it(name, () => compareWithGit(commands))
  }
})
