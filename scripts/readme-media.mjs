// Dev helper: capture the README screenshots and the demo GIF into docs/images.
// Usage: node scripts/readme-media.mjs [baseUrl]   (needs a running app and ffmpeg on PATH)
import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const [base = 'http://localhost:5173/komitaj/'] = process.argv.slice(2)
const out = 'docs/images'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch()

async function open(scheme = 'light', options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 760 },
    colorScheme: scheme,
    ...options,
  })
  return { context, page: await context.newPage() }
}

async function type(page, commands, delay = 0) {
  const input = page.getByLabel('Komanda')
  for (const command of commands) {
    if (delay) await input.pressSequentially(command, { delay })
    else await input.fill(command)
    await input.press('Enter')
    await page.waitForTimeout(delay ? 700 : 100)
  }
}

async function begin(page, id) {
  await page.goto(`${base}#/nivo/${id}`)
  await page.getByRole('button', { name: 'Kreni' }).click()
}

const shot = async (page, name) => {
  await page.waitForTimeout(900)
  await page.screenshot({ path: `${out}/${name}.png` })
}

// Screenshots
{
  const { context, page } = await open()
  await begin(page, 'merge')
  await shot(page, 'level')
  await type(page, ['git merge akcija'])
  await shot(page, 'done')
  await page.goto(`${base}#/nivoi`)
  await shot(page, 'levels')
  await context.close()
}
{
  const { context, page } = await open('dark')
  await begin(page, 'conflict')
  await type(page, ['git merge luka'])
  await page.getByRole('button', { name: /cene\.txt/ }).click()
  await shot(page, 'conflict-dark')
  await context.close()
}

// Demo GIF: a branch, a commit on it and a merge, typed at a readable pace.
const videoDir = mkdtempSync(join(tmpdir(), 'komitaj-video-'))
{
  const { context, page } = await open('light', {
    recordVideo: { dir: videoDir, size: { width: 1280, height: 760 } },
  })
  await page.goto(`${base}#/peskovnik`)
  await type(page, ['git init', 'echo "Pekara Kifla" > index.html', 'git add .'])
  await type(page, ['git commit -m "Prva verzija"'])
  await page.getByLabel('Komanda').focus()
  await type(
    page,
    [
      'git switch -c jelovnik',
      'echo "kifla, burek" > jelovnik.html',
      'git add .',
      'git commit -m "Jelovnik"',
      'git switch main',
      'echo "7-20h" > radno-vreme.txt',
      'git add .',
      'git commit -m "Radno vreme"',
      'git merge jelovnik',
    ],
    45,
  )
  await page.waitForTimeout(1500)
  await context.close()
}
const video = join(
  videoDir,
  readdirSync(videoDir).find((f) => f.endsWith('.webm')),
)
// Two-pass palette for a sharp, small GIF; the first second (page load) is cut.
execFileSync('ffmpeg', [
  '-y',
  '-loglevel',
  'error',
  '-ss',
  '1.2',
  '-i',
  video,
  '-vf',
  'fps=8,scale=880:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle',
  `${out}/demo.gif`,
])
rmSync(videoDir, { recursive: true, force: true })

await browser.close()
console.log(`wrote ${readdirSync(out).join(', ')} to ${out}`)
