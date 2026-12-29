export type Language = 'en' | 'fa' | 'ar'
type Translation = Record<Language, string>
const calendars = ['gregorian', 'jalali', 'hijri'] as const
type Calendar = typeof calendars[number]

export interface Occasion {
  id: string
  name: Translation
  description?: Translation
  emoji: string
  calendar: Calendar
  memorial?: boolean
  featured?: boolean
  year?: number
  anniversaries?: string[]
  since?: number
  month?: number
  day?: number
  dayOfYear?: number
  lastWeekday?: string
  offsetDays?: number
  dates: Record<string, { iso: string, formatted: Record<Calendar, Translation> }>
}

export function localDay(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// Compare date-only values at UTC midnight so DST never changes the day count.
const dayNumber = (iso: string) => Date.parse(iso) / 86400000

export function recommendations(events: Occasion[], today: string) {
  const day = dayNumber(today)
  const upcoming = events.map(event => {
    const next = event.anniversaries
      ? event.anniversaries.find(iso => iso >= today)
      : Object.values(event.dates).find(date => date.iso >= today)?.iso
    return { event, days: next ? dayNumber(next) - day : Infinity }
  })
  // Give memorials precedence and prefer annual festivals over historical anniversaries.
  const rank = (event: Occasion) => event.memorial ? 0 : event.year ? 2 : 1
  upcoming.sort((a, b) => rank(a.event) - rank(b.event))
  const matches = upcoming.filter(item => item.days === 0)
  if (matches.length) return matches
  const regular = upcoming.filter(item => !item.event.memorial && Number.isFinite(item.days))
  const nearest = Math.min(...regular.map(item => item.days))
  if (nearest <= 7) return regular.filter(item => item.days === nearest)
  // Stable for the whole day, even across different documentation languages.
  return regular.length ? [regular[Math.abs(day) % regular.length]] : []
}

export function exampleYear(event: Occasion, today: string) {
  if (event.year) return String(event.year)
  const years = Object.keys(event.dates)
  return years.find(year => event.dates[year].iso >= today) ?? years.at(-1)!
}

export function calendarOrder(source: Calendar) {
  return [source, ...calendars.filter(calendar => calendar !== source)]
}

export function localeOrder(lang: Language): Language[] {
  return [lang, lang === 'en' ? 'fa' : 'en']
}

const calendarCases = {
  gregorian: 'Calendar::Gregorian',
  jalali: 'Calendar::Jalali',
  hijri: 'Calendar::Hijri',
}

function dateExpression(event: Occasion, year: string) {
  const args = [
    `calendar: ${calendarCases[event.calendar]}`,
    `year: ${event.year ?? year}`,
  ]
  if (event.month) args.push(`month: ${event.month}`)
  if (event.day) args.push(`day: ${event.day}`)
  args.push("timezone: 'UTC'")
  const start = `Carbon::fromCalendar(
    ${args.join(',\n    ')},
)`
  if (event.dayOfYear) return `${start}->addDays(${event.dayOfYear} - 1)`
  if (!event.lastWeekday) return start
  const offset = event.offsetDays ?? 0
  const adjust = offset === -1 ? '\n    ->subDay()' : offset ? `\n    ->addDays(${offset})` : ''
  return `${start}
    ->endOfCalendarMonth()
    ->addDay()
    ->previous(Carbon::${event.lastWeekday.toUpperCase()})${adjust}`
}

export function exampleCode(event: Occasion, year: string, lang: Language) {
  const comment = (text: string) => '// ' + text.replace(/[\r\n]/g, ' ').replaceAll('?>', '')
  const title = comment(`${event.emoji} ${event.name[lang]}`)
  const locales = localeOrder(lang)
  const cases = calendarOrder(event.calendar).map(calendar => calendarCases[calendar])
  return `use Boron\\Calendar;
use Boron\\Carbon;

${title}${lang === 'en' ? '\n' + comment(event.name.fa) : ''}
$date = ${dateExpression(event, year)};

$calendars = [${cases.join(', ')}];

foreach (['${locales.join("', '")}'] as $locale) {
    foreach ($calendars as $calendar) {
        echo $date->calendarFormat('l j F Y', $calendar, $locale, true), PHP_EOL;
    }
    echo PHP_EOL;
}`
}
