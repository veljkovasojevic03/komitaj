import { expect, test } from '@playwright/test'

test('typing commands updates the terminal and the commit map', async ({ page }) => {
  await page.goto('./#/dev')
  await expect(page).toHaveTitle('Komitaj')

  const input = page.getByLabel('Komanda')
  await expect(input).toBeFocused()
  for (const command of ['git init', 'touch index.html', 'git add .', 'git commit -m "Prvi"']) {
    await input.fill(command)
    await input.press('Enter')
  }

  const terminal = page.getByRole('region', { name: 'Terminal' })
  await expect(terminal).toContainText('[main (root-commit)')
  await expect(terminal).toContainText('Napravljen je commit')

  const map = page.getByRole('img', { name: 'Mapa commit-ova' })
  await expect(map.locator('circle.station')).toHaveCount(1)
  await expect(map).toContainText('main')
})

test('the layout choice is remembered after a reload', async ({ page }) => {
  await page.goto('./#/dev')
  const app = page.locator('.app')
  await expect(app).toHaveAttribute('data-layout', 'graph-left')
  await page.getByRole('button', { name: 'Graf desno' }).click()
  await page.reload()
  await expect(app).toHaveAttribute('data-layout', 'graph-right')
})

test('history recall with the arrow keys', async ({ page }) => {
  await page.goto('./#/dev')
  const input = page.getByLabel('Komanda')
  await input.fill('git status')
  await input.press('Enter')
  await input.press('ArrowUp')
  await expect(input).toHaveValue('git status')
})
