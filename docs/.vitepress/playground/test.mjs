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
    const first = (await page.locator('html').getAttribute('lang')).split('-')[0]
    const locales = [first, first === 'en' ? 'fa' : 'en']
    const expected = []
    for (const lang of locales) {
      const dates = await page.locator(`.dates span[lang="${lang}"]`).allTextContents()
      assert.ok(dates.length === 3 || dates.length === 6)
      expected.push(dates.map(date => date.trim()).join('\n'))
    }
    const output = await example.locator('.result pre').textContent()
    assert.equal(output.trim(), expected.join('\n\n'))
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
    const live = page.locator('.php-example')
    try {
      await live.first().waitFor({ timeout: 3000 })
    } catch {
      console.log(file, 'documentation only')
      continue
    }
    const count = await live.count()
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
  assert.equal(new URL(page.url()).search, '', 'Automatic selection must keep a clean URL')
  if (await picker.locator('option[value="unix-epoch"]').count()) {
    await picker.selectOption('unix-epoch')
    assert.equal(await years.count(), 0)
    assert.match(page.url(), /[?&]event=unix-epoch(?:&|$)/)
    assert.doesNotMatch(page.url(), /[?&]year=/)
    const epoch = await copiedCode()
    assert.match(epoch, /createFromTimestamp\(\s*timestamp: 0,/)
    assert.match(epoch, /مبدأ زمان یونیکس/)
    await execute()
    await checkDates()
  }
  for (const id of ['new-years-eve', 'programmers-day', 'chaharshanbe-suri', 'space-week']) {
    if (!await picker.locator(`option[value="${id}"]`).count()) continue
    await picker.selectOption(id)
    await years.selectOption({ index: 0 })
    assert.match(page.url(), new RegExp(`[?&]event=${id}&year=`))
    await execute()
    await checkDates()
  }
  await picker.selectOption('hijri-month-end')
  assert.equal(await page.locator('.month-picker').count(), 1)
  await page.locator('.month-picker').selectOption('8')
  assert.match(page.url(), /event=hijri-month-end/)
  assert.match(page.url(), /month=8/)
  await execute()
  await checkDates()
  await page.evaluate(() => {
    navigator.clipboard.writeText = async text => { window.copiedLink = text }
  })
  await page.getByRole('button', { name: 'Copy link', exact: true }).click()
  await page.getByRole('button', { name: 'Link copied', exact: true }).waitFor()
  assert.match(await page.evaluate(() => window.copiedLink), /event=hijri-month-end/)
  await picker.selectOption('nowruz')
  await enter('echo "kept";')
  await page.locator('.nearby button').first().hover()
  assert.equal(await copiedCode(), 'echo "kept";')
  assert.equal(downloads, afterFirstRun, 'Repeated runs should reuse PHP and Boron')
  await page.goto(origin + base + 'playground.html?event=nowruz&year=1406')
  await editor.waitFor()
  assert.equal(await picker.inputValue(), 'nowruz')
  assert.equal(await years.inputValue(), '1406')
  await page.goto(origin + base + 'playground.html?event=missing')
  await editor.waitFor()
  assert.match(await page.locator('.notice').innerText(), /not in this playground/)
  await page.goto(origin + base + 'fa/playground.html?event=january-2026-memorial')
  await editor.waitFor()
  assert.match(await picker.evaluate(el => getComputedStyle(el).fontFamily), /Vazirmatn/)
  assert.equal(await years.count(), 0)
  assert.match(await page.locator('.preview').innerText(), /به یاد کسانی که از ما شجاع‌تر بودند/)
  await execute()
  await checkDates()
  await page.goto(origin + base + 'ar/playground.html?event=php')
  await editor.waitFor()
  assert.equal(await picker.inputValue(), 'php')
  assert.equal(await years.count(), 0)
  await execute()
  await checkDates()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(origin + base + 'playground.html')
  await editor.waitFor()
  assert.ok(await picker.isVisible())
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.evaluate(() => document.documentElement.classList.add('dark'))
  assert.ok(await page.locator('.occasion').isVisible())
  assert.deepEqual(errors, [])
  console.log('Editing, shortcuts, escaped output, syntax errors, limits, stop and reset OK')
} finally {
  await browser.close()
}
