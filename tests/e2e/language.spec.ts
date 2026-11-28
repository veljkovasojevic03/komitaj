import { expect, test } from '@playwright/test'

test.describe('with an English browser', () => {
  test.use({ locale: 'en-US' })

  test('the game starts in Serbian; English is chosen by hand and plays a level', async ({
    page,
  }) => {
    await page.goto('./')
    await expect(page.locator('html')).toHaveAttribute('lang', 'sr-Latn')
    await page.getByRole('button', { name: 'Podešavanja' }).click()
    await page.getByRole('radio', { name: 'English' }).check()
    await page.keyboard.press('Escape')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await page.getByRole('link', { name: 'Start with the first level' }).click()
    await page.getByRole('button', { name: 'Start' }).click()
    const input = page.getByLabel('Command', { exact: true })
    await input.fill('git init')
    await input.press('Enter')
    await expect(page.getByRole('heading', { name: 'Level solved!' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'On your computer' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Next level' })).toBeFocused()
  })
})

test('the language changes in the settings at once, keeps the level and is remembered', async ({
  page,
}) => {
  await page.goto('./#/nivo/add')
  await page.getByRole('button', { name: 'Kreni' }).click()
  const input = page.getByLabel('Komanda')
  await input.fill('git status')
  await input.press('Enter')

  await page.getByRole('button', { name: 'Podešavanja' }).click()
  await page.getByRole('radio', { name: 'English' }).check()
  await page.keyboard.press('Escape')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { name: 'What goes into the snapshot' })).toBeVisible()
  // The level is still where it was: one move made, the task in English.
  await expect(page.getByText('Moves: 1 / 2')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Terminal' })).toContainText('On branch main')

  await page.reload()
  await expect(page.getByRole('button', { name: 'Start' })).toBeVisible()
  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('radio', { name: 'Srpski' }).check()
  await expect(page.locator('html')).toHaveAttribute('lang', 'sr-Latn')
})
