import { expect, test, type Page } from '@playwright/test'
import { openDepo } from './steps'

const URL = 'https://depo.komitaj/kifla/pekara.git'

async function type(page: Page, commands: readonly string[]) {
  const input = page.getByLabel('Komanda')
  for (const command of commands) {
    await input.fill(command)
    await input.press('Enter')
  }
}

test('clone, commit and push: the map and the Depo update together', async ({ page }) => {
  await page.goto('./#/peskovnik')
  await page.getByRole('radio', { name: 'Projekta na Depou' }).check()
  await expect(page.getByText('Preuzmi ga sa Depoa')).toBeVisible()

  // The Depo tab shows the colleague's site before the player has cloned it.
  await page.getByRole('tab', { name: 'Depo' }).click()
  const panel = page.getByRole('tabpanel')
  await expect(panel).toContainText('Depo je naš GitHub u igri.')
  await expect(panel).toContainText('Cene (Kolega)')

  await type(page, [`git clone ${URL}`])
  const map = page.getByRole('img', { name: 'Mapa commit-ova', exact: true })
  await expect(map.locator('.branch-label-remote')).toHaveText(['origin/main', 'origin/meni'])

  await page.getByRole('tab', { name: 'Fajlovi' }).click()
  await type(page, ['echo "7-20h" > vreme.txt', 'git add .', 'git commit -m "Radno vreme"'])
  const terminal = page.getByRole('region', { name: 'Terminal' })
  await type(page, ['git status'])
  await expect(terminal).toContainText("Your branch is ahead of 'origin/main' by 1 commit.")

  // A push switches to the Depo tab, which now lists the new commit.
  await type(page, ['git push'])
  await expect(terminal).toContainText('main -> main')
  await expect(page.getByRole('tab', { name: 'Depo' })).toHaveAttribute('aria-selected', 'true')
  await expect(panel).toContainText('Radno vreme (Ti)')

  // "Proširi" shows the files; Esc closes it.
  await panel.getByRole('button', { name: 'Proširi' }).click()
  const dialog = page.getByRole('dialog', { name: /pekara/ })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'vreme.txt' }).click()
  await expect(dialog).toContainText('7-20h')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test('the colleague pushes during a level, so the first push is rejected', async ({ page }) => {
  await page.goto('./#/nivo/rejected')
  await page.getByRole('button', { name: 'Kreni' }).click()
  await type(page, ['echo "pogača 80" >> cene.txt', 'git commit -am "Pogača"'])
  const terminal = page.getByRole('region', { name: 'Terminal' })
  await expect(terminal).toContainText(
    'U međuvremenu: Kolega šalje svoje commit-ove na Depo (main)',
  )
  await expect(page.getByRole('tab', { name: 'Depo' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('tabpanel')).toContainText('Dnevni meni (Kolega)')

  await type(page, ['git push'])
  await expect(terminal).toContainText('! [rejected]        main -> main (fetch first)')
  // The rebase way is accepted as well as the merge in the solution.
  await type(page, ['git pull --rebase', 'git push'])
  await expect(page.getByRole('heading', { name: 'Nivo rešen!' })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Zvezdice: 3 od 3' })).toBeVisible()
})

test('the Files and Depo tabs work with the arrow keys', async ({ page }) => {
  await page.goto('./#/peskovnik')
  await page.getByRole('radio', { name: 'Projekta na Depou' }).check()
  const files = page.getByRole('tab', { name: 'Fajlovi' })
  await files.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Depo' })).toBeFocused()
  await expect(page.getByRole('tab', { name: 'Depo' })).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('ArrowLeft')
  await expect(files).toHaveAttribute('aria-selected', 'true')
})

test('a pull request with a conflict cannot be merged until the branch is fixed', async ({
  page,
}) => {
  await page.goto('./#/nivo/pr-conflict')
  await page.getByRole('button', { name: 'Kreni' }).click()
  const dialog = await openDepo(page, 'https://depo.komitaj/kifla/pekara.git')
  await dialog.getByRole('tab', { name: /^Pull request-ovi/ }).click()
  await dialog.getByRole('button', { name: /^#1 / }).click()
  await expect(dialog).toContainText('Grana cene ima konflikt sa main')
  await expect(dialog.getByRole('button', { name: 'Merge pull request' })).toBeDisabled()
})

test('a push to the colleague repository is denied, and the Depo offers a fork', async ({
  page,
}) => {
  await page.goto('./#/nivo/fork')
  await page.getByRole('button', { name: 'Kreni' }).click()
  await type(page, ['git push -u origin pogaca'])
  const terminal = page.getByRole('region', { name: 'Terminal' })
  await expect(terminal).toContainText('remote: Permission to kolega/recepti.git denied to ti.')
  await expect(terminal).toContainText('Napravi svoju kopiju (Fork na Depou)')
  const dialog = await openDepo(page, 'https://depo.komitaj/kolega/recepti.git')
  await dialog.getByRole('button', { name: 'Fork' }).click()
  await expect(dialog.getByRole('heading', { name: 'ti / recepti' })).toBeVisible()
  await expect(dialog).toContainText('Kopija (fork) repozitorijuma')
})
