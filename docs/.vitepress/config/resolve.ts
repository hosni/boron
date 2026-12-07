import {
  defaultLocale,
  findLocaleByCode,
  findLocaleByRtdLanguage,
  localeDefinitions,
  nonDefaultLocales,
} from './locales'
import { buildTheme, pathPrefix } from './theme'
import type { LocaleDefinition, LocaleMode, VitePressLocale } from './types'

/**
 * GH Pages / local: `all` (every locale in one site).
 * Read the Docs: one language code via READTHEDOCS_LANGUAGE.
 * Override: DOCS_LOCALE=all|en|fa|ar|…
 */
export function resolveLocaleMode(): LocaleMode {
  const forced = process.env.DOCS_LOCALE?.toLowerCase()
  if (forced === 'all') return 'all'
  if (forced && findLocaleByCode(forced)) return forced

  if (process.env.READTHEDOCS) {
    return findLocaleByRtdLanguage(process.env.READTHEDOCS_LANGUAGE || 'en').code
  }

  return 'all'
}

export function resolveBase(): string {
  if (process.env.DOCS_BASE) {
    return process.env.DOCS_BASE
  }
  if (process.env.READTHEDOCS_CANONICAL_URL) {
    return new URL(process.env.READTHEDOCS_CANONICAL_URL).pathname.replace(/\/$/, '') || '/'
  }
  return '/boron/'
}

export function activeLocale(localeMode: LocaleMode): LocaleDefinition {
  if (localeMode === 'all') return defaultLocale
  return findLocaleByCode(localeMode) ?? defaultLocale
}

export function resolveSrcDir(localeMode: LocaleMode): string {
  if (localeMode === 'all') return '.'
  return activeLocale(localeMode).contentDir
}

/** English-only RTD: drop other locale trees so they are not nested under /en/latest/. */
export function resolveSrcExclude(localeMode: LocaleMode): string[] | undefined {
  if (localeMode === 'all') return undefined
  if (!activeLocale(localeMode).isDefault) return undefined

  return [
    ...nonDefaultLocales().map((locale) => `${locale.contentDir}/**`),
    'en/**', // legacy /en/ redirect stub only for multi-locale GH Pages
  ]
}

export function toVitePressLocale(
  locale: LocaleDefinition,
  localeMode: LocaleMode,
): VitePressLocale {
  const prefix = pathPrefix(locale, localeMode)
  const singleLanguageBuild = localeMode !== 'all'

  return {
    label: locale.label,
    lang: locale.lang,
    dir: locale.dir,
    title: locale.title,
    description: locale.description,
    link:
      localeMode === 'all' && !locale.isDefault ? `/${locale.code}/` : undefined,
    themeConfig: buildTheme(locale, prefix, { singleLanguageBuild }),
  }
}

export function vitepressLocales(
  localeMode: LocaleMode,
): Record<string, VitePressLocale> | undefined {
  if (localeMode !== 'all') return undefined

  return Object.fromEntries(
    localeDefinitions.map((locale) => [
      locale.vitepressKey,
      toVitePressLocale(locale, localeMode),
    ]),
  )
}

/** GH Pages canonical path prefix for a single-language RTD build. */
export function canonicalLocalePrefix(localeMode: LocaleMode): string {
  if (localeMode === 'all') return ''
  const locale = activeLocale(localeMode)
  return locale.isDefault ? '' : `/${locale.code}`
}
