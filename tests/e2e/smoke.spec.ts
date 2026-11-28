import { expect, test, type Page } from '@playwright/test'

async function type(page: Page, commands: readonly string[]) {
  const input = page.getByLabel('Komanda')
  for (const command of commands) {
    await input.fill(command)
    await input.press('Enter')
  }
}

test('typing commands in the sandbox updates the terminal and the map', async ({ page }) => {
  await page.goto('./#/peskovnik')
  await expect(page).toHaveTitle('Komitaj')

  const input = page.getByLabel('Komanda')
  await expect(input).toBeFocused()
  await type(page, ['git init', 'touch index.html', 'git add .', 'git commit -m "Prvi"'])

  const terminal = page.getByRole('region', { name: 'Terminal' })
  await expect(terminal).toContainText('[main (root-commit)')
  await expect(terminal).toContainText('Napravljen je commit')

  const map = page.getByRole('img', { name: 'Mapa commit-ova' })
  await expect(map.locator('circle.station')).toHaveCount(1)
  await expect(map).toContainText('main')
})

test('the sandbox can start from the bakery site, and #/dev still leads there', async ({
  page,
}) => {
  await page.goto('./#/dev')
  await page.getByRole('radio', { name: 'Sajta pekare' }).check()
  const map = page.getByRole('img', { name: 'Mapa commit-ova' })
  await expect(map).toContainText('akcija')
  await expect(map.locator('rect.station')).toHaveCount(1)
})

test('settings are remembered after a reload', async ({ page }) => {
  await page.goto('./#/peskovnik')
  await page.getByRole('button', { name: 'Podešavanja' }).click()
  const dialog = page.getByRole('dialog', { name: 'Podešavanja' })
  await dialog.getByRole('radio', { name: 'Tamna' }).check()
  await dialog.getByRole('radio', { name: 'Desno' }).check()
  await dialog.getByLabel('Zvučni efekti').check()
  await page.keyboard.press('Escape')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('.app')).toHaveAttribute('data-layout', 'graph-right')
  await page.getByRole('button', { name: 'Podešavanja' }).click()
  await expect(dialog.getByLabel('Zvučni efekti')).toBeChecked()
  await expect(dialog.getByLabel('Tamna')).toBeChecked()

  await dialog.getByRole('radio', { name: 'Kao sistem' }).check()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme')
})

test('history recall and Tab completion', async ({ page }) => {
  await page.goto('./#/peskovnik')
  const input = page.getByLabel('Komanda')
  await type(page, ['git init', 'git status'])
  await input.press('ArrowUp')
  await expect(input).toHaveValue('git status')

  await input.fill('git sw')
  await input.press('Tab')
  await expect(input).toHaveValue('git switch ')
  await input.fill('git re')
  await input.press('Tab')
  await expect(page.locator('.completions')).toContainText('revert')
  // On an empty prompt Tab moves focus on, so the terminal never traps it.
  await input.fill('')
  await input.press('Tab')
  await expect(input).not.toBeFocused()
})
