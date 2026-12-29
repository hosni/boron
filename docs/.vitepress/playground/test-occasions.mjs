import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { calendarOrder, exampleCode, exampleYear, localeOrder, recommendations } from './occasions.ts'

const { events } = JSON.parse(readFileSync(new URL('./generated/occasions.json', import.meta.url)))
const regular = { id: 'annual', dates: { 2027: { iso: '2027-01-01' } } }
const memorial = {
  id: 'memorial', memorial: true, year: 1998,
  dates: { 1998: { iso: '1998-01-01' } }, anniversaries: ['1998-01-01', '2027-01-01'],
}
const third = { ...regular, id: 'other' }
const picks = day => recommendations([regular, memorial, third], day).map(pick => pick.event.id)
assert.deepEqual(picks('2027-01-01'), ['memorial', 'annual', 'other'])
assert.deepEqual(picks('2026-12-25'), ['annual', 'other'])
assert.equal(picks('2026-12-24').length, 1)
assert.notDeepEqual(picks('2026-12-23'), picks('2026-12-24'))
assert.deepEqual(recommendations([memorial], '2026-12-31'), [])
assert.equal(exampleYear(memorial, '2027-01-01'), '1998')
assert.deepEqual(calendarOrder('hijri'), ['hijri', 'gregorian', 'jalali'])

// Execute the actual snippets against the playground's locked dependencies.
// Cover every catalog entry, year and locale, even those not currently featured.
const snippets = [`<?php
date_default_timezone_set('UTC');
$loader = require 'vendor/autoload.php';
$loader->addPsr4('Boron\\\\', '../../../src');
use Boron\\Calendar;
use Boron\\Carbon;`]
const expected = []
for (const event of events) {
  if (event.year) {
    assert.deepEqual(Object.keys(event.dates), [String(event.year)])
    assert.equal(event.anniversaries[0], event.dates[event.year].iso)
    assert.equal(exampleYear(event, event.anniversaries.at(-1)), String(event.year))
  }
  for (const [year, date] of Object.entries(event.dates)) {
    if (event.dayOfYear === 256 && event.calendar === 'gregorian') {
      const leap = new Date(Date.UTC(+year, 1, 29)).getUTCMonth() === 1
      assert.equal(date.iso, year + (leap ? '-09-12' : '-09-13'))
    }
    if (event.lastWeekday === 'Wednesday' && event.offsetDays === -1) {
      assert.equal(new Date(date.iso).getUTCDay(), 2)
    }
    for (const lang of ['en', 'fa', 'ar']) {
      const code = exampleCode(event, year, lang)
      if (lang === 'en') assert.ok(code.includes('// ' + event.name.fa))
      assert.match(code, /Carbon::fromCalendar\(\s+calendar: Calendar::/)
      assert.match(code, /\$calendars = \[Calendar::\w+, Calendar::\w+, Calendar::\w+\];\n\nforeach/)
      assert.ok(code.includes("calendarFormat('l j F Y', $calendar, $locale, true)"))
      snippets.push(code.replace(/^use Boron\\(Calendar|Carbon);$/gm, ''))
      for (const locale of localeOrder(lang)) {
        for (const calendar of calendarOrder(event.calendar)) {
          expected.push(date.formatted[calendar][locale])
        }
      }
    }
  }
}
const actual = execFileSync('php', [], {
  cwd: import.meta.dirname, input: snippets.join('\n'), encoding: 'utf8', maxBuffer: 8 * 1024 * 1024,
}).split('\n').filter(Boolean)
assert.equal(actual.length, expected.length)
expected.forEach((line, i) => assert.equal(actual[i], line))
console.log(`Occasion selection and ${snippets.length - 1} localized PHP examples OK`)
