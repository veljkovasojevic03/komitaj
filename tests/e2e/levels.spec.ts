import { expect, test, type Page } from '@playwright/test'
import { levels } from '../../src/levels'

async function type(page: Page, commands: readonly string[]) {
  const input = page.getByLabel('Komanda')
  for (const command of commands) {
    await input.fill(command)
    await input.press('Enter')
  }
}

for (const [i, level] of levels.entries()) {
  test(`level ${i + 1} (${level.id}) is solved by its solution`, async ({ page }) => {
    await page.goto(`./#/nivo/${level.id}`)
    await page.getByRole('button', { name: 'Kreni' }).click()
    await expect(page.getByLabel('Komanda')).toBeFocused()
    await type(page, level.solution)

    await expect(page.getByRole('heading', { name: 'Nivo rešen!' })).toBeVisible()
    await expect(page.getByRole('img', { name: 'Zvezdice: 3 od 3' })).toBeVisible()
  })
}

test('home, level list, progress and its reset', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: 'Počni od prvog nivoa' }).click()
  await page.getByRole('button', { name: 'Kreni' }).click()
  await type(page, levels[0].solution)
  await page.getByRole('link', { name: 'Sledeći nivo' }).click()
  await expect(page).toHaveURL(new RegExp(`#/nivo/${levels[1].id}$`))

  // Progress survives a reload.
  await page.goto('./#/nivoi')
  await page.reload()
  const first = page.getByRole('listitem').filter({ hasText: 'Folder koji pamti' })
  await expect(first.getByRole('img', { name: 'Zvezdice: 3 od 3' })).toBeVisible()

  await page.getByRole('button', { name: 'Obriši napredak' }).click()
  await page.getByRole('button', { name: 'Obriši', exact: true }).click()
  await expect(first).toContainText('Nije rešen')
})

test('hints cap the stars and restart keeps them', async ({ page }) => {
  const level = levels[0]
  await page.goto(`./#/nivo/${level.id}`)
  await page.getByRole('button', { name: 'Kreni' }).click()
  await page.getByRole('button', { name: 'Savet' }).click()
  await page.getByRole('button', { name: 'Sledeći savet' }).click()
  await page.getByRole('button', { name: 'Kreni nivo ispočetka' }).click()
  await type(page, level.solution)
  await expect(page.getByRole('img', { name: 'Zvezdice: 2 od 3' })).toBeVisible()
})

test('the target map opens large and closes with Escape', async ({ page }) => {
  await page.goto(`./#/nivo/branch`)
  await page.getByRole('button', { name: 'Kreni' }).click()
  await page.getByRole('button', { name: 'Uvećaj ciljnu mapu' }).click()
  const dialog = page.getByRole('dialog', { name: 'Ovako treba da izgleda na kraju' })
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('jelovnik')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test('a conflict is resolved in the editor, with highlighted markers', async ({ page }) => {
  await page.goto('./#/nivo/conflict')
  await page.getByRole('button', { name: 'Kreni' }).click()
  await type(page, ['git merge luka'])
  await expect(page.getByRole('status')).toContainText('Merge u toku')

  await page.getByRole('button', { name: /cene\.txt/ }).click()
  await expect(page.locator('.editor-marker')).toHaveCount(3)
  await expect(page.getByText('Markera konflikta još ima: 3.')).toBeVisible()
  const editor = page.getByRole('textbox', { name: 'Izmena fajla cene.txt' })
  await editor.fill('kifla 60\nburek 200\n')
  await expect(page.getByText('Nema više markera.', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Sačuvaj' }).click()

  await type(page, ['git add cene.txt', 'git commit -m "Kifla ostaje 60"'])
  await expect(page.getByRole('heading', { name: 'Nivo rešen!' })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Zvezdice: 3 od 3' })).toBeVisible()
})

test('committing the conflict markers does not solve the level', async ({ page }) => {
  await page.goto('./#/nivo/conflict')
  await page.getByRole('button', { name: 'Kreni' }).click()
  await type(page, ['git merge luka', 'git add cene.txt', 'git commit -m "Lenjo"'])
  await expect(page.getByRole('status')).toHaveCount(0)
  await expect(page.getByText('ostali markeri konflikta')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Nivo rešen!' })).toHaveCount(0)
})
