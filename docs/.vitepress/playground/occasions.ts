import { exampleCode } from './examples.ts'

export type Language = 'en' | 'fa' | 'ar'
type Translation = Record<Language, string>
const calendars = ['gregorian', 'jalali', 'hijri'] as const
export type Calendar = typeof calendars[number]

export interface DatePreview {
  iso: string
  end?: string
  formatted: Record<Calendar, Translation>
  endFormatted?: Record<Calendar, Translation>
  day?: number
}

export interface Occasion {
  id: string
  name: Translation
  description: Translation
  emoji: string
  calendar: Calendar
  memorial?: boolean
  featured?: boolean
  quiet?: boolean
  monthly?: boolean
  year?: number
  anniversaries?: string[]
  since?: number
  month?: number
  day?: number
  endDay?: number
  dayOfYear?: number
  lastWeekday?: string
  nth?: number
  nthWeekday?: string
  offsetDays?: number
  dates: Record<string, DatePreview>
  months?: Record<string, Record<string, DatePreview>>
  windows?: { start: string, end: string }[]
}

export interface QueryState {
  event: Occasion | null
  year?: string
  month?: string
  invalid?: 'event' | 'year' | 'month'
}

export function localDay(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// Compare date-only values at UTC midnight so DST never changes the day count.
const dayNumber = (iso: string) => Date.parse(iso) / 86400000

export function windows(event: Occasion) {
  if (event.windows?.length) return event.windows
  if (event.monthly && event.months) {
    return Object.values(event.months).flatMap(year =>
      Object.values(year).map(date => ({ start: date.iso, end: date.iso })))
  }
  return Object.values(event.dates).map(date => ({ start: date.iso, end: date.end ?? date.iso }))
}

export function daysUntil(event: Occasion, today: string) {
  let best = Infinity
  for (const window of windows(event)) {
    if (today >= window.start && today <= window.end) return 0
    if (window.start >= today) best = Math.min(best, dayNumber(window.start) - dayNumber(today))
  }
  return best
}

function unique(picks: { event: Occasion, days: number }[]) {
  const seen = new Set<string>()
  return picks.filter(pick => {
    if (seen.has(pick.event.id)) return false
    seen.add(pick.event.id)
    return true
  })
}

export function recommendations(events: Occasion[], today: string, limit = 3) {
  const ranked = events
    .map(event => ({ event, days: daysUntil(event, today) }))
    .filter(item => Number.isFinite(item.days))
  const meaningful = ranked.filter(item => !item.event.quiet)
  const nearbyMeaningful = meaningful.some(item => item.days <= 30)
  const pool = nearbyMeaningful ? meaningful : ranked
  const byDays = (a: typeof pool[number], b: typeof pool[number]) =>
    a.days - b.days || Number(!!b.event.memorial) - Number(!!a.event.memorial) || a.event.id.localeCompare(b.event.id)
  const todayHits = pool.filter(item => item.days === 0).sort(byDays)
  const upcoming = pool.filter(item => item.days > 0).sort(byDays)
  return unique([...todayHits, ...upcoming]).slice(0, limit)
}

export function monthKeys(event: Occasion, year: string) {
  return Object.keys(event.months?.[year] ?? {})
}

export function nearestMonth(event: Occasion, today: string, year?: string) {
  const years = year ? [year] : Object.keys(event.months ?? {})
  for (const y of years) {
    for (const month of monthKeys(event, y)) {
      if ((event.months?.[y][month].iso ?? '') >= today) return { year: y, month }
    }
  }
  const lastYear = years.at(-1) ?? ''
  return { year: lastYear, month: monthKeys(event, lastYear).at(-1) ?? '1' }
}

export function exampleYear(event: Occasion, today: string) {
  if (event.year) return String(event.year)
  if (event.monthly) return nearestMonth(event, today).year
  const years = Object.keys(event.dates)
  return years.find(year => (event.dates[year].end ?? event.dates[year].iso) >= today) ?? years.at(-1)!
}

export function exampleMonth(event: Occasion, today: string, year: string) {
  if (!event.monthly) return ''
  return nearestMonth(event, today, year).month
}

export function previewDate(event: Occasion, year: string, month = '') {
  if (event.monthly) return event.months?.[year]?.[month]
  return event.dates[year]
}

export function calendarOrder(source: Calendar) {
  return [source, ...calendars.filter(calendar => calendar !== source)]
}

export function localeOrder(lang: Language): Language[] {
  return [lang, lang === 'en' ? 'fa' : 'en']
}

export function parsePlaygroundQuery(search: string, events: Occasion[]): QueryState {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const id = params.get('event')
  if (!id) return { event: null }
  if (!/^[a-z0-9-]+$/.test(id)) return { event: null, invalid: 'event' }
  const event = events.find(item => item.id === id) ?? null
  if (!event) return { event: null, invalid: 'event' }
  if (event.year) return { event }
  const yearRaw = params.get('year')
  const monthRaw = params.get('month')
  let year: string | undefined
  let month: string | undefined
  let invalid: QueryState['invalid']
  if (yearRaw !== null) {
    if (!/^\d{1,4}$/.test(yearRaw) || (event.monthly ? !event.months?.[yearRaw] : !event.dates[yearRaw])) {
      invalid = 'year'
    } else {
      year = yearRaw
    }
  }
  if (event.monthly && monthRaw !== null) {
    const resolvedYear = year ?? Object.keys(event.months ?? {})[0]
    const key = String(Number(monthRaw))
    if (!/^\d{1,2}$/.test(monthRaw) || Number(monthRaw) < 1 || Number(monthRaw) > 12 || !event.months?.[resolvedYear]?.[key]) {
      invalid = invalid ?? 'month'
    } else {
      month = key
    }
  }
  return { event, year, month, invalid }
}

export function playgroundSearch(href: string, state: { event?: string, year?: string, month?: string } | null) {
  const url = new URL(href)
  url.searchParams.delete('event')
  url.searchParams.delete('year')
  url.searchParams.delete('month')
  if (state?.event) {
    url.searchParams.set('event', state.event)
    if (state.year) url.searchParams.set('year', state.year)
    if (state.month) url.searchParams.set('month', state.month)
  }
  return url
}

export function shareState(event: Occasion, year: string, month = '') {
  if (event.year) return { event: event.id }
  if (event.monthly) return { event: event.id, year, month }
  return { event: event.id, year }
}

export { exampleCode }
