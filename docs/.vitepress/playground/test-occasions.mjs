import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { exampleCode } from './examples.ts'
import {
  calendarOrder, daysUntil, exampleYear, localeOrder,
  parsePlaygroundQuery, playgroundSearch, recommendations, shareState,
} from './occasions.ts'

const { events } = JSON.parse(readFileSync(new URL('./generated/occasions.json', import.meta.url)))
const byId = Object.fromEntries(events.map(event => [event.id, event]))

const catalog = new URL('./occasions/', import.meta.url)
const ids = readdirSync(catalog).filter(name => name.endsWith('.json'))
  .flatMap(name => JSON.parse(readFileSync(new URL(name, catalog))).map(event => event.id))
assert.deepEqual(events.map(event => event.id).sort(), ids.sort())
assert.equal(byId.women, undefined)
assert.equal(byId['dey-18'], undefined)
assert.equal(byId['january-2026-memorial'].endDay, 19)
assert.deepEqual(
  events.filter(event => event.memorial).map(event => event.id).sort(),
  ['january-2026-memorial', 'mahsa-amini', 'ps752', 'sanchi-sinking'],
)

const annual = { id: 'annual', dates: { 2027: { iso: '2027-01-01' } }, windows: [{ start: '2027-01-01', end: '2027-01-01' }] }
const other = { id: 'other', dates: { 2027: { iso: '2027-01-03' } }, windows: [{ start: '2027-01-03', end: '2027-01-03' }] }
const third = { id: 'third', dates: { 2027: { iso: '2027-01-04' } }, windows: [{ start: '2027-01-04', end: '2027-01-04' }] }
const memorial = {
  id: 'memorial', memorial: true, year: 1998,
  dates: { 1998: { iso: '1998-01-01' } },
  windows: [{ start: '1998-01-01', end: '1998-01-01' }, { start: '2027-01-01', end: '2027-01-01' }],
}
const range = {
  id: 'range',
  dates: { 2027: { iso: '2027-10-04', end: '2027-10-10' } },
  windows: [{ start: '2027-10-04', end: '2027-10-10' }],
}
const quiet = {
  id: 'quiet', quiet: true, monthly: true,
  months: { 1448: { 1: { iso: '2026-07-01' } } },
}
const picks = (list, day) => recommendations(list, day).map(pick => pick.event.id)

assert.deepEqual(picks([annual], '2027-01-01'), ['annual'])
assert.deepEqual(picks([annual, memorial, other], '2027-01-01'), ['memorial', 'annual', 'other'])
assert.deepEqual(picks([range], '2027-10-07'), ['range'])
assert.equal(daysUntil(range, '2027-10-04'), 0)
assert.equal(daysUntil(range, '2027-10-10'), 0)
assert.equal(daysUntil(range, '2027-10-11'), Infinity)
assert.deepEqual(picks([annual, other, third], '2026-12-31'), ['annual', 'other', 'third'])
assert.equal(exampleYear(memorial, '2027-01-01'), '1998')
assert.deepEqual(localeOrder('en'), ['en', 'fa'])
assert.deepEqual(localeOrder('fa'), ['fa', 'en'])
assert.deepEqual(localeOrder('ar'), ['ar', 'en'])
assert.deepEqual(calendarOrder('hijri'), ['hijri', 'gregorian', 'jalali'])
assert.deepEqual(picks([quiet, annual], '2026-12-20'), ['annual'])
assert.ok(picks([quiet], '2026-06-20').includes('quiet'))

const space = byId['space-week']
assert.equal(daysUntil(space, space.dates['2026'].iso), 0)
assert.equal(daysUntil(space, space.dates['2026'].end), 0)
assert.ok(daysUntil(space, '2026-10-03') > 0)

const january = byId['january-2026-memorial']
assert.equal(daysUntil(january, '2026-01-08'), 0)
assert.equal(daysUntil(january, '2026-01-09'), 0)
assert.equal(daysUntil(january, '2027-01-08'), 0)
assert.equal(exampleYear(january, '2027-01-08'), '1404')
assert.equal(january.dates['1404'].iso, '2026-01-08')
assert.equal(january.dates['1404'].end, '2026-01-09')

const php = byId.php
assert.equal(php.dates['1995'].iso, '1995-06-08')
assert.equal(exampleYear(php, '2027-06-08'), '1995')
assert.equal(daysUntil(php, '2027-06-08'), 0)
assert.ok(php.windows.some(window => window.start === '2027-06-08'))

assert.equal(byId['programmers-day'].dates['2024'].iso, '2024-09-12')
assert.equal(byId['programmers-day'].dates['2025'].iso, '2025-09-13')
assert.equal(byId['middle-day'].dates['2024'].iso, '2024-07-01')
assert.equal(byId['middle-day'].dates['2025'].iso, '2025-07-02')
assert.equal(byId['philosophy-day'].dates['2026'].iso, '2026-11-19')
assert.equal(byId['philosophy-day'].dates['2024'].iso, '2024-11-21')
assert.equal(byId.sysadmin.dates['2026'].iso, '2026-07-31')
assert.equal(byId['gregorian-leap-day'].dates['2024'].iso, '2024-02-29')
assert.equal(byId['gregorian-leap-day'].dates['2025'], undefined)
assert.equal(byId['gregorian-leap-day'].dates['1900'], undefined)
assert.ok(byId['jalali-leap-day'].dates['1403'])
assert.equal(byId['jalali-leap-day'].dates['1404'], undefined)
assert.equal(new Date(byId['chaharshanbe-suri'].dates['1404'].iso).getUTCDay(), 2)
assert.equal(byId['nowruz'].dates['1404'].iso, '2025-03-21')
assert.equal(byId['nowruz'].dates['1405'].iso, '2026-03-21')

for (const year of Object.keys(byId['chaharshanbe-suri'].dates)) {
  assert.equal(new Date(byId['chaharshanbe-suri'].dates[year].iso + 'T00:00:00Z').getUTCDay(), 2)
}

const hijri = byId['hijri-month-end']
assert.equal(Object.keys(hijri.months['1447']).length, 12)
for (const month of Object.values(hijri.months['1447'])) {
  assert.ok(month.day === 29 || month.day === 30)
}

assert.equal(parsePlaygroundQuery('', events).event, null)
assert.equal(parsePlaygroundQuery('?event=nowruz', events).event.id, 'nowruz')
assert.equal(parsePlaygroundQuery('?event=nowruz&year=1406', events).year, '1406')
assert.equal(parsePlaygroundQuery('?event=missing', events).invalid, 'event')
assert.equal(parsePlaygroundQuery('?event=nowruz&year=9999', events).invalid, 'year')
assert.equal(parsePlaygroundQuery('?event=gregorian-leap-day&year=2025', events).invalid, 'year')
assert.equal(parsePlaygroundQuery('?event=gregorian-leap-day&year=2024', events).year, '2024')
assert.equal(parsePlaygroundQuery('?event=unix-epoch&year=2026', events).year, undefined)
assert.equal(parsePlaygroundQuery('?event=hijri-month-end&year=1448&month=8', events).month, '8')
assert.equal(parsePlaygroundQuery('?event=hijri-month-end&year=1448&month=13', events).invalid, 'month')
assert.equal(
  playgroundSearch('https://hosni.github.io/boron/fa/playground.html?utm=1#run', { event: 'nowruz', year: '1406' }).href,
  'https://hosni.github.io/boron/fa/playground.html?utm=1&event=nowruz&year=1406#run',
)
assert.deepEqual(shareState(byId['unix-epoch'], '1970'), { event: 'unix-epoch' })
assert.deepEqual(shareState(hijri, '1448', '8'), { event: 'hijri-month-end', year: '1448', month: '8' })

const snippets = [`<?php
date_default_timezone_set('UTC');
$loader = require 'vendor/autoload.php';
$loader->addPsr4('Boron\\\\', '../../../src');
use Boron\\Calendar;
use Boron\\Carbon;`]
const expected = []
for (const event of events) {
  const years = event.year ? [String(event.year)] : event.monthly ? Object.keys(event.months) : Object.keys(event.dates)
  for (const year of years) {
    const months = event.monthly ? Object.keys(event.months[year]) : ['']
    for (const month of months) {
      const preview = event.monthly ? event.months[year][month] : event.dates[year]
      if (event.dayOfYear === 256 && event.calendar === 'gregorian') {
        const leap = new Date(Date.UTC(+year, 1, 29)).getUTCMonth() === 1
        assert.equal(preview.iso, year + (leap ? '-09-12' : '-09-13'))
      }
      if (event.lastWeekday === 'Wednesday' && event.offsetDays === -1) {
        assert.equal(new Date(preview.iso + 'T00:00:00Z').getUTCDay(), 2)
      }
      for (const lang of ['en', 'fa', 'ar']) {
        const code = exampleCode(event, year, lang, month)
        if (lang === 'en') assert.ok(code.includes('// ' + event.name.fa))
        assert.match(code, /use Boron\\Carbon;/)
        snippets.push(`echo "===== ${event.id} ${year} ${month} ${lang} =====\\n";`)
        snippets.push(code.replace(/^use Boron\\(?:Calendar|Carbon);\n/gm, ''))
        const lines = localeOrder(lang).flatMap(locale =>
          calendarOrder(event.calendar).flatMap(calendar => {
            const start = preview.formatted[calendar][locale]
            return preview.endFormatted ? [start, preview.endFormatted[calendar][locale]] : [start]
          }))
        expected.push(lines)
      }
    }
  }
}
const output = execFileSync('php', [], {
  cwd: import.meta.dirname, input: snippets.join('\n'), encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
})
const blocks = output.split(/^===== /m).slice(1)
assert.equal(blocks.length, expected.length)
blocks.forEach((block, i) => {
  const [name, ...lines] = block.trim().split('\n')
  assert.deepEqual(lines.filter(Boolean), expected[i], name)
})

const coverage = execFileSync('php', ['coverage-occasions.php'], {
  cwd: import.meta.dirname, encoding: 'utf8',
})
assert.match(coverage, /Schedule matches Boron/)
assert.match(coverage, /largest gap:/)
console.log(coverage.trim())
console.log(`Occasion selection, URL state and ${expected.length} localized PHP examples OK`)
