import type { LocaleDefinition } from '../types'
import { ar } from './ar'
import { en } from './en'
import { fa } from './fa'

/**
 * Registered docs languages (order = language switcher order).
 *
 * Add a language:
 * 1. Create `locales/<code>.ts` (copy `fa.ts` or `en.ts`)
 * 2. Append the export to this array
 * 3. Add pages under `docs/<contentDir>/`
 * 4. Create/link a Read the Docs translation project for that language
 */
export const localeDefinitions: LocaleDefinition[] = [en, fa, ar]

export const defaultLocale =
  localeDefinitions.find((locale) => locale.isDefault) ?? localeDefinitions[0]

export function findLocaleByCode(code: string): LocaleDefinition | undefined {
  return localeDefinitions.find((locale) => locale.code === code)
}

export function findLocaleByRtdLanguage(rtdLanguage: string): LocaleDefinition {
  const normalized = rtdLanguage.toLowerCase()
  return (
    localeDefinitions.find((locale) =>
      locale.rtdLanguages.some(
        (candidate) => candidate === normalized || normalized.startsWith(`${candidate}-`),
      ),
    ) ?? defaultLocale
  )
}

export function nonDefaultLocales(): LocaleDefinition[] {
  return localeDefinitions.filter((locale) => !locale.isDefault)
}
