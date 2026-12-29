import type { DefaultTheme, LocaleSpecificConfig } from 'vitepress'

/** Sidebar + nav section labels (same keys for every language). */
export interface SidebarLabels {
  gettingStarted: string
  installation: string
  quickStart: string
  playground: string
  mentalModel: string
  comparison: string
  guide: string
  calendars: string
  converting: string
  creating: string
  activeCalendar: string
  formatting: string
  arithmetic: string
  immutability: string
  customCalendars: string
  exceptions: string
  laravel: string
  integration: string
  validation: string
  phpstan: string
  boost: string
  api: string
  overview: string
  drivers: string
  project: string
  publishing: string
  author: string
  whyName: string
  changelog: string
}

/** Chrome strings for the default theme. */
export interface UiLabels {
  navGuide: string
  navLaravel: string
  navApi: string
  outline: string
  prev: string
  next: string
  darkMode: string
  lightMode: string
  darkModeTitle: string
  sidebarMenu: string
  returnToTop: string
  langMenu: string
  editLink: string
  footerMessage: string
  footerCopyright: string
}

/**
 * One docs language. To add a language:
 * 1. Copy an existing file under `locales/` (e.g. `fa.ts` → `de.ts`)
 * 2. Translate the strings and set `code` / `lang` / `dir` / `contentDir`
 * 3. Register it in `locales/index.ts`
 * 4. Add markdown under `docs/<contentDir>/` (or repo root docs for the default)
 * 5. On Read the Docs: create a translation project with that language
 */
export interface LocaleDefinition {
  /** Short code: `en`, `fa`, `ar` — used by DOCS_LOCALE and path prefixes. */
  code: string
  /** VitePress locale key. Default language must be `root`. */
  vitepressKey: 'root' | string
  /**
   * Markdown root relative to `docs/`.
   * Default language: `.`  |  others: same as `code` (`fa`, `ar`, …).
   */
  contentDir: string
  /** When true, GH Pages serves this locale at `/` (no `/en/` prefix). */
  isDefault?: boolean
  label: string
  lang: string
  dir: 'ltr' | 'rtl'
  title: string
  description: string
  /** Values matched against READTHEDOCS_LANGUAGE (lowercase). */
  rtdLanguages: string[]
  machineReadable: {
    languages: string
    fullText: string
  }
  sidebar: SidebarLabels
  ui: UiLabels
}

export type VitePressLocale = LocaleSpecificConfig<DefaultTheme.Config> & {
  label: string
  link?: string
  dir?: 'ltr' | 'rtl'
}

/** `all` = GH Pages / local multi-locale; otherwise one RTD language build. */
export type LocaleMode = 'all' | string
