import { expect, test, type Page } from '@playwright/test'
import { repoName } from '../../src/engine'
import { levels } from '../../src/levels'
import type { Step } from '../../src/levels/types'

/** Press Tab (or another key, e.g. Shift+Tab) until the element with this name has focus. */
async function tabTo(page: Page, name: string | RegExp, max = 40, key = 'Tab') {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press(key)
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

/** Name of the focused element, as `tabTo` reads it. */
async function focusedName(page: Page): Promise<string> {
  return String(
    await page.evaluate(`(() => {
      const el = document.activeElement
      if (!el || el === document.body) return ''
      return el.getAttribute('aria-label') ?? el.labels?.[0]?.innerText ?? el.innerText ?? ''
    })()`),
  ).trim()
}

/** In the focused <select>, move with the arrow keys to the option with this text. */
async function chooseWithArrows(page: Page, option: string) {
  const current = async () =>
    String(await page.evaluate(`document.activeElement.selectedOptions[0]?.textContent ?? ''`))
  for (const key of ['ArrowDown', 'ArrowUp']) {
    for (let i = 0; i < 10 && (await current()) !== option; i++) await page.keyboard.press(key)
  }
  expect(await current()).toBe(option)
}

/** A Depo action with the keyboard: the Depo tab, "Proširi", then the site's own controls. */
async function depoStep(page: Page, step: Exclude<Step, string>) {
  await tabTo(page, /^(Fajlovi|Depo)$/)
  if ((await focusedName(page)) === 'Fajlovi') await page.keyboard.press('ArrowRight')
  await tabTo(page, 'Proširi')
  await page.keyboard.press('Enter')
  const label = (url: string) => `${repoName(url).owner}/${repoName(url).name}`
  const repo = step.type === 'openPull' ? (step.from ?? step.url) : step.url
  if (await page.getByRole('dialog').getByLabel('Repozitorijum:').count()) {
    await tabTo(page, /^Repozitorijum:/)
    await chooseWithArrows(page, label(repo))
  }
  if (step.type === 'fork') {
    await tabTo(page, 'Fork')
    await page.keyboard.press('Enter')
  } else {
    await tabTo(page, /^Pull request-ovi/)
    await page.keyboard.press('Enter')
  }
  if (step.type === 'openPull') {
    await tabTo(page, 'Novi pull request')
    await page.keyboard.press('Enter')
    const head =
      step.from && step.from !== step.url ? `${repoName(step.from).owner}:${step.head}` : step.head
    await tabTo(page, /^Iz grane/)
    await chooseWithArrows(page, head)
    await tabTo(page, /^U granu/)
    await chooseWithArrows(page, step.base)
    await tabTo(page, /^Naslov/)
    await page.keyboard.press('ControlOrMeta+A')
    await page.keyboard.type(step.title)
    await page.keyboard.press('Enter')
    // The pull request opens, unless the colleague merges it at once and the level is solved.
    await expect(
      page
        .getByRole('heading', { name: new RegExp(`^#[0-9]+ ${step.title}`) })
        .or(page.getByRole('heading', { name: 'Nivo rešen!' })),
    ).toBeVisible()
  }
  if (step.type === 'mergePull') {
    // The dialog may still show a pull request from before; go back to the list.
    if (await page.getByRole('button', { name: 'Svi pull request-ovi' }).count()) {
      await tabTo(page, 'Svi pull request-ovi')
      await page.keyboard.press('Enter')
    }
    await tabTo(page, new RegExp(`^#${step.number}[\\s]`))
    await page.keyboard.press('Enter')
    await tabTo(page, 'Merge pull request')
    await page.keyboard.press('Enter')
  }
  // A step that finishes the level replaces the side column, Depo dialog included.
  if (await page.getByRole('heading', { name: 'Nivo rešen!' }).count()) return
  await page.keyboard.press('Escape')
  await tabTo(page, 'Komanda')
}

async function playStep(page: Page, step: Step) {
  if (typeof step === 'string') await typeCommand(page, step)
  else await depoStep(page, step)
}

test('the whole game can be finished with the keyboard only', async ({ page, browserName }) => {
  // Safari's default Tab skips links (a user setting turns it on), and Playwright's WebKit
  // on Windows offers no key that reaches them. Buttons and inputs work, see the next test.
  test.skip(browserName === 'webkit', 'WebKit Tab skips links by default')
  test.setTimeout(240_000)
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
      for (const step of level.solution) await playStep(page, step)
    }

    await expect(page.getByRole('heading', { name: 'Nivo rešen!' })).toBeVisible()
    if (i < levels.length - 1) {
      await expect(page.getByRole('link', { name: 'Sledeći nivo' })).toBeFocused()
      await page.keyboard.press('Enter')
    }
  }

  // The last level leads on to the final project; back up from there to "Svi nivoi"
  // (forward, Firefox's Tab leaves the page for the browser's own controls).
  await expect(page.getByRole('link', { name: 'Završni projekat' })).toBeFocused()
  await tabTo(page, 'Svi nivoi', 60, 'Shift+Tab')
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
