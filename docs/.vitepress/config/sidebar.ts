import type { DefaultTheme } from 'vitepress'
import type { SidebarLabels } from './types'

/** Shared sidebar shape; only the label strings differ per language. */
export function buildSidebar(prefix: string, labels: SidebarLabels): DefaultTheme.SidebarItem[] {
  const p = (path: string) => `${prefix}${path}`
  return [
    {
      text: labels.gettingStarted,
      items: [
        { text: labels.installation, link: p('/installation') },
        { text: labels.quickStart, link: p('/quick-start') },
        { text: labels.playground, link: p('/playground') },
        { text: labels.mentalModel, link: p('/mental-model') },
        { text: labels.comparison, link: p('/comparison') },
      ],
    },
    {
      text: labels.guide,
      items: [
        { text: labels.calendars, link: p('/guide/calendars') },
        { text: labels.converting, link: p('/guide/converting') },
        { text: labels.creating, link: p('/guide/creating') },
        { text: labels.activeCalendar, link: p('/guide/active-calendar') },
        { text: labels.formatting, link: p('/guide/formatting') },
        { text: labels.arithmetic, link: p('/guide/arithmetic') },
        { text: labels.immutability, link: p('/guide/immutability') },
        { text: labels.customCalendars, link: p('/guide/custom-calendars') },
        { text: labels.exceptions, link: p('/guide/exceptions') },
      ],
    },
    {
      text: labels.laravel,
      items: [
        { text: labels.integration, link: p('/laravel/integration') },
        { text: labels.validation, link: p('/laravel/validation') },
        { text: labels.phpstan, link: p('/laravel/phpstan') },
        { text: labels.boost, link: p('/laravel/boost') },
      ],
    },
    {
      text: labels.api,
      items: [
        { text: labels.overview, link: p('/api/') },
        { text: 'Carbon', link: p('/api/carbon') },
        { text: 'CarbonImmutable', link: p('/api/carbon-immutable') },
        { text: 'CarbonInterface', link: p('/api/carbon-interface') },
        { text: 'CalendarDate', link: p('/api/calendar-date') },
        { text: 'CalendarRegistry', link: p('/api/calendar-registry') },
        { text: labels.drivers, link: p('/api/calendar-drivers') },
      ],
    },
    {
      text: labels.project,
      items: [
        { text: labels.publishing, link: p('/publishing') },
        { text: labels.author, link: p('/author') },
        { text: labels.whyName, link: p('/why-the-name') },
        { text: labels.changelog, link: p('/changelog') },
      ],
    },
  ]
}
