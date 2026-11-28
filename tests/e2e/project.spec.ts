import { expect, test } from '@playwright/test'
import { STAGES } from '../../src/levels/project'
import { playSteps } from './steps'

test('the project is played stage by stage, with stars for the whole day', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto('./#/nivoi')
  await page.getByRole('link', { name: /Radni dan u pekari/ }).click()
  await expect(page.getByRole('heading', { name: 'Radni dan u pekari', level: 2 })).toBeVisible()
  await page.getByRole('button', { name: 'Kreni od etape 1' }).click()

  for (const [i, stage] of STAGES.entries()) {
    await expect(page.getByText(`Etapa ${i + 1} od ${STAGES.length}:`)).toBeVisible()
    await expect(page.getByText('Zašto sada:')).toBeVisible()
    await playSteps(page, stage.solution)
    if (i < STAGES.length - 1) {
      await expect(page.getByRole('heading', { name: 'Etapa rešena!' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Sledeća etapa' })).toBeFocused()
      await page.getByRole('button', { name: 'Sledeća etapa' }).click()
    }
  }
  await expect(page.getByRole('heading', { name: 'Radni dan je gotov!' })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Zvezdice: 3 od 3' })).toBeVisible()

  await page.goto('./#/nivoi')
  const card = page.getByRole('listitem').filter({ hasText: 'Radni dan u pekari' })
  await expect(card.getByRole('img', { name: 'Zvezdice: 3 od 3' })).toBeVisible()
})

test('progress is kept per stage, and a restart resets only the current stage', async ({
  page,
}) => {
  await page.goto('./#/projekat')
  await page.getByRole('button', { name: 'Kreni od etape 1' }).click()
  await playSteps(page, STAGES[0].solution)
  await page.getByRole('button', { name: 'Sledeća etapa' }).click()
  await playSteps(page, ['git switch -c torte'])

  // A restart takes the stage back to its start: the clone from stage 1 stays.
  await page.getByRole('button', { name: 'Kreni etapu ispočetka' }).click()
  const map = page.getByRole('img', { name: 'Mapa commit-ova', exact: true })
  await expect(map.locator('.branch-label-remote')).toHaveText(['origin/main'])
  await expect(page.locator('.task .eyebrow')).toContainText('Etapa 2 od')

  // After a reload the project opens at the first unfinished stage.
  await page.reload()
  await expect(page.getByRole('button', { name: 'Kreni od etape 2' })).toBeFocused()
  await expect(page.getByRole('button', { name: /Otvori etapu 1:/ })).toContainText('rešena')
  await expect(page.getByRole('button', { name: /Otvori etapu 3:/ })).toBeDisabled()
})
