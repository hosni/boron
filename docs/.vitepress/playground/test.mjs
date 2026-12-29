// Exercise the static build, including nested hosting paths, without a web server.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const dist = 'docs/.vitepress/dist'
const base = process.env.DOCS_BASE || '/boron/'
const origin = 'https://boron.test'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  let downloads = 0
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || !url.pathname.startsWith(base)) return route.abort()
    const file = url.pathname.slice(base.length)
    if (file.endsWith('.bin')) downloads++
    const path = join(dist, file.endsWith('/') || !file ? file + 'index.html' : file)
    if (!existsSync(path)) return route.abort()
    return route.fulfill({ path })
  })
  const run = page.locator('.run')
  const result = page.locator('.result')
  const editor = page.locator('.cm-content')
  async function enter(code) {
    await editor.click()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(code)
  }
  async function execute() {
    await run.click()
    await page.locator('.run:not(.stop)').waitFor()
    return result.innerText()
  }

  await page.goto(origin + base)
  await page.locator('.VPHero a[href*="playground"]').click()
  await editor.waitFor()
  assert.equal(downloads, 0)

  const pages = readdirSync(dist, { recursive: true }).filter(file =>
    file.endsWith('.md') && readFileSync(join(dist, file), 'utf8').includes('```php run'))
  assert.ok(pages.includes('playground.md'))
  for (const file of pages) {
    const before = downloads
    await page.goto(origin + base + file.replace(/\.md$/, '.html'))
    await editor.waitFor()
    assert.equal(downloads, before, 'Runtime requested before Run')
    const output = await execute()
    assert.equal(await result.locator('pre').count(), 1, file + ': ' + output)
    assert.equal(await result.evaluate(el => el.classList.contains('problem')), false, file + ': ' + output)
    if (file.endsWith('playground.md')) assert.match(output, /1403-01-01\n1445-09-10/)
    console.log(file, 'OK')
  }
  await page.goto(origin + base + 'playground.html')
  await enter('echo "<b>hello</b>";')
  await page.keyboard.press('Control+Enter')
  await result.locator('pre').waitFor()
  assert.equal(await result.locator('pre').textContent(), '<b>hello</b>')
  assert.equal(await result.locator('b').count(), 0)
  const afterFirstRun = downloads
  await enter('echo ;')
  assert.match(await execute(), /syntax error/i)
  await enter("echo str_repeat('x', 70000);")
  assert.match(await execute(), /64 KB/)
  await enter('while (true) {}')
  await run.click()
  await page.locator('.run.stop').click()
  assert.match(await result.innerText(), /Stopped/)
  assert.match(await execute(), /5 seconds/)
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  assert.match(await execute(), /1403-01-01/)
  assert.equal(downloads, afterFirstRun, 'Repeated runs should reuse PHP and Boron')
  assert.deepEqual(errors, [])
  console.log('Editing, shortcuts, escaped output, syntax errors, limits, stop and reset OK')
} finally {
  await browser.close()
}
