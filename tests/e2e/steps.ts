// Play level steps in the browser: commands go to the terminal, Depo actions
// are clicked on the Depo site ("Proširi").

import { expect, type Page } from '@playwright/test'
import { repoName } from '../../src/engine'
import type { Step } from '../../src/levels/types'

/** The heading of a finished level, project stage or project. */
const solvedHeading = (page: Page) =>
  page.getByRole('heading', { name: /^(Nivo rešen!|Etapa rešena!|Radni dan je gotov!)$/ })

const repoLabel = (url: string) => `${repoName(url).owner}/${repoName(url).name}`

/** Open the Depo dialog on the repository at `url`; returns the dialog. */
export async function openDepo(page: Page, url: string) {
  await page.getByRole('tab', { name: 'Depo' }).click()
  await page.getByRole('tabpanel').getByRole('button', { name: 'Proširi' }).click()
  const dialog = page.getByRole('dialog', { name: /\// })
  await expect(dialog).toBeVisible()
  const picker = dialog.getByLabel('Repozitorijum:')
  if (await picker.count()) await picker.selectOption({ label: repoLabel(url) })
  return dialog
}

/** The pull request list of the open Depo dialog. */
async function pullList(dialog: ReturnType<Page['getByRole']>) {
  await dialog.getByRole('tab', { name: /^Pull request-ovi/ }).click()
  const back = dialog.getByRole('button', { name: 'Svi pull request-ovi' })
  if (await back.count()) await back.click()
}

export async function playStep(page: Page, step: Step) {
  if (typeof step === 'string') {
    const input = page.getByLabel('Komanda')
    await input.fill(step)
    await input.press('Enter')
    return
  }
  switch (step.type) {
    case 'fork': {
      const dialog = await openDepo(page, step.url)
      await dialog.getByRole('button', { name: 'Fork' }).click()
      break
    }
    case 'openPull': {
      const dialog = await openDepo(page, step.from ?? step.url)
      await pullList(dialog)
      await dialog.getByRole('button', { name: 'Novi pull request' }).click()
      const head =
        step.from && step.from !== step.url
          ? `${repoName(step.from).owner}:${step.head}`
          : step.head
      await dialog.getByLabel('Iz grane').selectOption({ label: head })
      await dialog.getByLabel('U granu').selectOption({ label: step.base })
      await dialog.getByLabel('Naslov').fill(step.title)
      await dialog.getByRole('button', { name: 'Napravi pull request' }).click()
      // The pull request opens, unless the colleague merges it at once and the level is solved.
      await expect(
        dialog
          .getByRole('heading', { name: new RegExp(`^#[0-9]+ ${step.title}`) })
          .or(solvedHeading(page)),
      ).toBeVisible()
      break
    }
    case 'mergePull': {
      const dialog = await openDepo(page, step.url)
      await pullList(dialog)
      await dialog.getByRole('button', { name: new RegExp(`^#${step.number} `) }).click()
      await dialog.getByRole('button', { name: 'Merge pull request' }).click()
      break
    }
    case 'review':
      throw new Error('the player does not review in the levels')
  }
  // A step that finishes the level replaces the side column, Depo dialog included.
  if (await solvedHeading(page).count()) return
  await page.keyboard.press('Escape')
}

export async function playSteps(page: Page, steps: readonly Step[]) {
  for (const step of steps) await playStep(page, step)
}
