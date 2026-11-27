import { expect, test } from '@playwright/test'

test('placeholder page renders', async ({ page }) => {
  await page.goto('./')
  await expect(page).toHaveTitle('Komitaj')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Komitaj')
})
