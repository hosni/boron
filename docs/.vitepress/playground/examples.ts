import { calendarOrder, localeOrder, type Calendar, type Language, type Occasion } from './occasions.ts'

const cases: Record<Calendar, string> = {
  gregorian: 'Calendar::Gregorian',
  jalali: 'Calendar::Jalali',
  hijri: 'Calendar::Hijri',
}

function header(event: Occasion, lang: Language) {
  const comment = (text: string) => '// ' + text.replace(/[\r\n]/g, ' ').replaceAll('?>', '')
  return `use Boron\\Calendar;
use Boron\\Carbon;

${comment(`${event.emoji} ${event.name[lang]}`)}${lang === 'en' ? '\n' + comment(event.name.fa) : ''}`
}

function fromCalendar(calendar: Calendar, year: string, month?: number, day?: number) {
  const args = [`calendar: ${cases[calendar]}`, `year: ${year}`]
  if (month) args.push(`month: ${month}`)
  if (day) args.push(`day: ${day}`)
  args.push("timezone: 'UTC'")
  return `Carbon::fromCalendar(
    ${args.join(',\n    ')},
)`
}

// Keep the calculation specific to the occasion, and the formatting common to all.
function dateExpression(event: Occasion, year: string, month: string) {
  if (event.id === 'unix-epoch') {
    return `Carbon::createFromTimestamp(
    timestamp: 0,
    timezone: 'UTC',
)`
  }
  const pad = (n: number) => String(n).padStart(2, '0')
  if (event.id === 'persian-gulf') {
    const value = `${year}/${pad(event.month!)}/${pad(event.day!)}`.replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])
    return `Carbon::parseFromCalendar(
    calendar: Calendar::Jalali,
    value: '${value}',
    timezone: 'UTC',
)`
  }
  if (event.id === 'photography') {
    return `Carbon::createFromFormat(
    format: 'Y:m:d H:i:s',
    time: '${year}:${pad(event.month!)}:${pad(event.day!)} 14:30:00',
    timezone: 'UTC',
)`
  }
  const { calendar } = event
  if (event.monthly || event.id === 'yalda' || event.id === 'halloween') {
    return fromCalendar(calendar, year, event.monthly ? Number(month) || 1 : event.month) + '->endOfCalendarMonth()'
  }
  if (event.dayOfYear) {
    return `${fromCalendar(calendar, year)}->addDays(${event.dayOfYear} - 1)`
  }
  if (event.lastWeekday) {
    const offset = event.offsetDays
    const adjust = offset === -1 ? '\n    ->subDay()' : offset ? `\n    ->addDays(${offset})` : ''
    return `${fromCalendar(calendar, year, event.month)}
    ->endOfCalendarMonth()
    ->addDay()
    ->previous(Carbon::${event.lastWeekday.toUpperCase()})${adjust}`
  }
  if (event.nthWeekday) {
    return `${fromCalendar(calendar, year, event.month)}
    ->subDay()
    ->next(Carbon::${event.nthWeekday.toUpperCase()})
    ->addWeeks(${event.nth} - 1)`
  }
  return fromCalendar(calendar, year, event.month, event.day)
}

export function exampleCode(event: Occasion, year: string, lang: Language, month = '') {
  const sourceYear = event.year ? String(event.year) : year
  const dates = [`$date = ${dateExpression(event, sourceYear, month)};`]
  if (event.endDay) {
    const end = event.endMonth && event.endMonth !== event.month
      ? fromCalendar(event.calendar, sourceYear, event.endMonth, event.endDay)
      : `$date->copy()->addDays(${event.endDay - event.day!})`
    dates.push(`$end = ${end};`)
  }
  const calendars = calendarOrder(event.calendar).map(calendar => cases[calendar])
  const print = (date: string) => `echo ${date}->calendarFormat('l j F Y', $calendar, $locale, true), PHP_EOL;`
  return `${header(event, lang)}
${dates.join('\n')}

$calendars = [${calendars.join(', ')}];

foreach (['${localeOrder(lang).join("', '")}'] as $locale) {
    foreach ($calendars as $calendar) {
        ${print('$date')}${event.endDay ? '\n        ' + print('$end') : ''}
    }
    echo PHP_EOL;
}`
}
