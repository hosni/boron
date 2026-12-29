import type { DefaultTheme } from 'vitepress'
import { github } from './site'
import { buildSidebar } from './sidebar'
import type { LocaleDefinition } from './types'

export function pathPrefix(locale: LocaleDefinition, localeMode: string): string {
  if (localeMode !== 'all' || locale.isDefault) return ''
  return `/${locale.code}`
}

export function buildTheme(
  locale: LocaleDefinition,
  prefix: string,
  options: { singleLanguageBuild: boolean },
): DefaultTheme.Config {
  const { ui } = locale
  const editRoot =
    options.singleLanguageBuild && !locale.isDefault
      ? `docs/${locale.contentDir}`
      : 'docs'

  return {
    nav: [
      { text: ui.navGuide, link: `${prefix}/quick-start` },
      { text: locale.sidebar.playground, link: `${prefix}/playground` },
      { text: ui.navLaravel, link: `${prefix}/laravel/integration` },
      { text: ui.navApi, link: `${prefix}/api/` },
      { text: 'GitHub', link: github },
    ],
    sidebar: buildSidebar(prefix, locale.sidebar),
    outline: { label: ui.outline },
    docFooter: { prev: ui.prev, next: ui.next },
    darkModeSwitchLabel: ui.darkMode,
    lightModeSwitchTitle: ui.lightMode,
    darkModeSwitchTitle: ui.darkModeTitle,
    sidebarMenuLabel: ui.sidebarMenu,
    returnToTopLabel: ui.returnToTop,
    langMenuLabel: ui.langMenu,
    editLink: {
      pattern: `${github}/edit/master/${editRoot}/:path`,
      text: ui.editLink,
    },
    footer: {
      message: ui.footerMessage,
      copyright: ui.footerCopyright,
    },
  }
}
