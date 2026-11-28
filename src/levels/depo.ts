// Shared start for the remote levels: the colleague publishes the bakery site
// on the Depo (the game's GitHub), and the player usually has it cloned.

import type { ServerSetup, SetupStep } from './types'

export const DEPO_URL = 'https://depo.komitaj/kifla/pekara.git'

/** The colleague's steps: clone the empty Depo repo, two commits on main, push. */
export const publishSite: SetupStep[] = [
  `git clone ${DEPO_URL}`,
  'echo "<h1>Pekara Kifla</h1>" > index.html',
  'git add .',
  'git commit -m "Prva verzija sajta"',
  'echo "kifla 60" > cene.txt',
  'git add .',
  'git commit -m "Cene"',
  'git push',
].map((kolega) => ({ kolega }))

/** The site on the Depo, cloned by the player too (now in `/home/ti/pekara`). */
export const clonedSite: SetupStep[] = [...publishSite, `git clone ${DEPO_URL}`]

/** A level's setup with the Depo: the player starts in `/home/ti`, beside the clone. */
export const depoSetup = (commands: SetupStep[], server: ServerSetup[] = [DEPO_URL]) => ({
  path: '/home/ti',
  server,
  commands,
})
