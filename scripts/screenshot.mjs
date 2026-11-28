// Dev helper: play command scenarios in the running app and capture screenshots.
// Usage: node scripts/screenshot.mjs [baseUrl] [outDir]
import { chromium } from '@playwright/test'

const [base = 'http://localhost:5199/komitaj/', out = '.impeccable/review'] = process.argv.slice(2)

const bakery = [
  'git init',
  'echo "Pekara Kifla" > index.html',
  'echo "kifla 50" > cene.txt',
  'git add .',
  'git commit -m "Početna stranica"',
  'echo "7-20h" > radno-vreme.txt',
  'git add radno-vreme.txt',
  'git commit -m "Radno vreme"',
  'git switch -c nove-cene',
  'echo "kifla 60" > cene.txt',
  'git commit -am "Cena kifle 60 din"',
  'echo "burek 250" >> cene.txt',
  'git commit -am "Burek 250 din"',
  'git switch main',
  'echo "<h1>Pekara</h1>" > index.html',
  'git commit -am "Naslov sajta"',
]

const scenarios = {
  merged: [...bakery, 'git merge nove-cene', 'echo "novo" >> index.html'],
  conflict: [
    ...bakery,
    'echo "kifla 55" > cene.txt',
    'git commit -am "Kifla 55"',
    'git merge nove-cene',
  ],
  detached: [
    ...bakery,
    'git reset --hard HEAD~1',
    'git checkout HEAD~1',
    'echo x > x.txt',
    'git add x.txt',
    'git commit -m "Proba"',
  ],
  empty: [],
}

const browser = await chromium.launch()
const errors = []
for (const [name, commands] of Object.entries(scenarios)) {
  for (const scheme of name === 'merged' ? ['light', 'dark'] : ['light']) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      colorScheme: scheme,
    })
    page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`))
    page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
    await page.goto(`${base}#/peskovnik`)
    const input = page.getByLabel('Komanda')
    for (const c of commands) {
      await input.fill(c)
      await input.press('Enter')
    }
    await page.waitForTimeout(900)
    await page.screenshot({ path: `${out}/${name}-${scheme}.png` })
    if (name === 'conflict') {
      await page.getByRole('button', { name: /cene\.txt/ }).click()
      await page.waitForTimeout(300)
      await page.screenshot({ path: `${out}/editor-${scheme}.png` })
    }
    if (name === 'merged' && scheme === 'light') {
      await page.getByRole('button', { name: 'Podešavanja' }).click()
      await page.getByRole('radio', { name: 'Desno' }).check()
      await page.keyboard.press('Escape')
      await page.waitForTimeout(500)
      await page.screenshot({ path: `${out}/graph-right-${scheme}.png` })
    }
    await page.close()
  }
}
await browser.close()
console.log(errors.length ? errors.join('\n') : 'no console errors')
