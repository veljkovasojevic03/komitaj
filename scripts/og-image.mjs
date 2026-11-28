// Dev helper: render the social preview (public/og.png, 1200x630) from the
// home page and the Apple touch icon (public/apple-touch-icon.png) from the
// favicon. Usage: node scripts/og-image.mjs [baseUrl]   (needs a running app)
import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'

const [base = 'http://localhost:5173/komitaj/'] = process.argv.slice(2)
const browser = await chromium.launch()

const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  colorScheme: 'light',
  deviceScaleFactor: 1,
})
await page.goto(base)
await page.waitForTimeout(1000)
await page.screenshot({ path: 'public/og.png' })

const svg = readFileSync('public/favicon.svg', 'utf8')
const icon = await browser.newPage({ viewport: { width: 180, height: 180 } })
await icon.setContent(
  // Full-bleed square: iOS rounds the corners itself.
  `<body style="margin:0">${svg.replace('<svg ', '<svg width="180" height="180" ').replace('rx="7"', 'rx="0"')}</body>`,
)
await icon.screenshot({ path: 'public/apple-touch-icon.png' })

await browser.close()
console.log('wrote public/og.png and public/apple-touch-icon.png')
