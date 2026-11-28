import { expect, test } from '@playwright/test'

test('the reference page lists commands with examples and can be searched', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: 'Komande: priručnik sa primerima' }).click()
  await expect(page).toHaveURL(/#\/komande$/)
  await expect(page.getByRole('heading', { name: 'git merge' })).toBeVisible()
  // Examples are produced by the engine, so they show real git output.
  const merge = page.locator('#komanda-merge')
  await expect(merge.locator('.ref-example')).toContainText("Merge made by the 'ort' strategy.")

  await page.getByLabel('Traži komandu').fill('poništava')
  await expect(page.getByRole('heading', { name: 'git revert' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'git init' })).toHaveCount(0)
  await page.getByLabel('Traži komandu').fill('zzzz')
  await expect(page.getByText('Nijedna komanda ne odgovara pretrazi.')).toBeVisible()
})

test('the reference opens over a level without losing its state', async ({ page }) => {
  await page.goto('./#/nivo/branch')
  await page.getByRole('button', { name: 'Kreni' }).click()
  const input = page.getByLabel('Komanda')
  await input.fill('git branch jelovnik')
  await input.press('Enter')

  await page.getByRole('button', { name: 'Priručnik komandi' }).click()
  const dialog = page.getByRole('dialog', { name: 'Komande' })
  await expect(dialog.getByRole('heading', { name: 'git switch' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.getByText('Potezi: 1 / 4')).toBeVisible()
})

test('"Probaj u peskovniku" starts the sandbox from the example', async ({ page }) => {
  await page.goto('./#/komande')
  await page.locator('#komanda-merge').getByRole('link', { name: 'Probaj u peskovniku' }).click()
  await expect(page).toHaveURL(/#\/peskovnik\/merge$/)
  await expect(page.getByRole('radio', { name: 'Primera: git merge' })).toBeChecked()
  const input = page.getByLabel('Komanda')
  await input.fill('git merge akcija')
  await input.press('Enter')
  const map = page.getByRole('img', { name: 'Mapa commit-ova' })
  await expect(map.locator('rect.station')).toHaveCount(1)
})
