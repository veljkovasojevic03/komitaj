import { expect, test, type Page } from '@playwright/test'
import { levels } from '../../src/levels'

/** Press Tab until the element with this accessible name has focus. */
async function tabTo(page: Page, name: string | RegExp, max = 40) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab')
    // Accessible name, roughly: aria-label, else the <label> text, else the element's text.
    // (A string, because the test files compile without the DOM types.)
    const label = String(
      await page.evaluate(`(() => {
        const el = document.activeElement
        if (!el || el === document.body) return ''
        return el.getAttribute('aria-label') ?? el.labels?.[0]?.innerText ?? el.innerText ?? ''
      })()`),
    )
    if (typeof name === 'string' ? label.trim() === name : name.test(label)) return
  }
  throw new Error(`could not reach ${name} with Tab`)
}

async function typeCommand(page: Page, command: string) {
  await expect(page.getByLabel('Komanda')).toBeFocused()
  await page.keyboard.type(command)
  await page.keyboard.press('Enter')
}

test('the whole game can be finished with the keyboard only', async ({ page, browserName }) => {
  // Safari's default Tab skips links (a user setting turns it on), and Playwright's WebKit
  // on Windows offers no key that reaches them. Buttons and inputs work, see the next test.
  test.skip(browserName === 'webkit', 'WebKit Tab skips links by default')
  test.setTimeout(120_000)
  await page.goto('./')
  await tabTo(page, 'Počni od prvog nivoa')
  await page.keyboard.press('Enter')

  for (const [i, level] of levels.entries()) {
    await expect(page).toHaveURL(new RegExp(`#/nivo/${level.id}$`))
    // "Kreni" has focus when the intro opens.
    await expect(page.getByRole('button', { name: 'Kreni' })).toBeFocused()
    await page.keyboard.press('Enter')

    if (level.id === 'conflict') {
      // Resolve the conflict in the editor: open the file chip, rewrite, Ctrl+Enter saves.
      await typeCommand(page, 'git merge luka')
      await tabTo(page, /^Izmeni cene\.txt/)
      await page.keyboard.press('Enter')
      await expect(page.getByRole('textbox', { name: 'Izmena fajla cene.txt' })).toBeFocused()
      await page.keyboard.press('ControlOrMeta+A')
      await page.keyboard.type('kifla 60\nburek 200\n')
      await page.keyboard.press('Control+Enter')
      await typeCommand(page, 'git add cene.txt')
      await typeCommand(page, 'git commit -m "Kifla 60"')
    } else {
      for (const command of level.solution) await typeCommand(page, command)
    }

    await expect(page.getByRole('heading', { name: 'Nivo rešen!' })).toBeVisible()
    if (i < levels.length - 1) {
      await expect(page.getByRole('link', { name: 'Sledeći nivo' })).toBeFocused()
      await page.keyboard.press('Enter')
    }
  }

  await tabTo(page, 'Svi nivoi')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('img', { name: 'Zvezdice: 3 od 3' })).toHaveCount(levels.length)
})

test('settings work from the keyboard, and Escape closes them', async ({ page }) => {
  await page.goto('./#/nivoi')
  await tabTo(page, 'Podešavanja')
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Podešavanja' })
  await expect(dialog).toBeVisible()
  await tabTo(page, 'Kao sistem')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('button', { name: 'Podešavanja' })).toBeFocused()
})

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('levels still play and the map shows every change', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('./#/nivo/merge')
    await page.getByRole('button', { name: 'Kreni' }).click()
    await typeCommand(page, 'git merge akcija')
    await expect(page.getByRole('heading', { name: 'Nivo rešen!' })).toBeVisible()
    const map = page.getByRole('img', { name: 'Mapa commit-ova' })
    await expect(map.locator('rect.station')).toHaveCount(1)
    expect(errors).toEqual([])
  })
})
