// Exercise the static build, including nested hosting paths, without a web server.
import './test-occasions.mjs'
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
  async function execute(example = page) {
    await example.locator('.run').click()
    await example.locator('.run:not(.stop)').waitFor()
    return example.locator('.result').innerText()
  }

  async function checkDates(example = page) {
    const fits = await example.locator('.cm-scroller').evaluate(el =>
      el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1)
    assert.ok(fits, 'The occasion example should fit without internal scrolling')
    const first = (await page.locator('html').getAttribute('lang')).split('-')[0]
    const locales = [first, first === 'en' ? 'fa' : 'en']
    const expected = []
    for (const lang of locales) {
      const dates = await page.locator(`.dates span[lang="${lang}"]`).allTextContents()
      assert.equal(dates.length, 3)
      expected.push(...dates.map(date => date.trim()))
    }
    const output = await example.locator('.result pre').textContent()
    assert.deepEqual(output.trim().split(/\n+/), expected)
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
    const count = readFileSync(join(dist, file), 'utf8').match(/^```php run/gm).length
    await editor.nth(count - 1).waitFor()
    assert.equal(downloads, before, 'Runtime requested before Run')
    for (const example of await page.locator('.php-example').all()) {
      const output = await execute(example)
      assert.equal(await example.locator('.result:not(.problem) pre').count(), 1, file + ': ' + output)
      if (await example.getAttribute('data-occasion')) await checkDates(example)
    }
    assert.equal(downloads - before, 2, 'Editors must share the runtime and archive')
    console.log(file, 'OK')
  }
  await page.goto(origin + base + 'playground.html')
  await editor.waitFor()
  const picker = page.locator('.event-picker')
  const years = page.locator('.year-picker')
  // CodeMirror only renders visible lines. Capture Copy without writing the system clipboard.
  async function copiedCode() {
    await page.evaluate(() => {
      navigator.clipboard.writeText = async text => { window.copiedSource = text }
    })
    await page.getByRole('button', { name: 'Copy code', exact: true }).click()
    await page.getByRole('button', { name: 'Copied', exact: true }).waitFor()
    return page.evaluate(() => window.copiedSource)
  }
  const initial = await copiedCode()
  await enter('echo "<b>hello</b>";')
  await page.keyboard.press('Control+Enter')
  await result.locator('pre').waitFor()
  assert.equal(await result.locator('pre').textContent(), '<b>hello</b>')
  assert.equal(await result.locator('b').count(), 0)
  const afterFirstRun = downloads
  await enter('echo PHP_VERSION;')
  await execute()
  const version = await result.locator('pre').textContent()
  assert.equal(await page.locator('.runtime').textContent(), `PHP ${version} · WebAssembly`)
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
  assert.equal(await copiedCode(), initial)
  await execute()
  if (await page.locator('.dates').count()) await checkDates()
  if (await picker.locator('option[value="unix-epoch"]').count()) {
    await picker.selectOption('unix-epoch')
    assert.equal(await years.count(), 0)
    const epoch = await copiedCode()
    assert.match(epoch, /year: 1970,/)
    assert.match(epoch, /مبدأ زمان یونیکس/)
    await execute()
    await checkDates()
  }
  for (const id of ['programmers-day', 'chaharshanbe-suri']) {
    if (!await picker.locator(`option[value="${id}"]`).count()) continue
    await picker.selectOption(id)
    await years.selectOption({ index: 0 })
    await execute()
    await checkDates()
  }
  assert.equal(downloads, afterFirstRun, 'Repeated runs should reuse PHP and Boron')
  assert.deepEqual(errors, [])
  console.log('Editing, shortcuts, escaped output, syntax errors, limits, stop and reset OK')
} finally {
  await browser.close()
}
