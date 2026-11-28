import { describe, it } from 'vitest'
import { compareWithGit, gitAvailable } from './harness'
import { remoteScenarios } from './scenarios-remote'

describe.skipIf(!gitAvailable())('engine matches real git: remotes', () => {
  for (const [name, commands] of Object.entries(remoteScenarios)) {
    it(name, () => compareWithGit(commands))
  }
})
