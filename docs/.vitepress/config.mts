import { defineConfig } from 'vitepress'
import {
  activeLocale,
  canonicalLocalePrefix,
  resolveBase,
  resolveLocaleMode,
  resolveSrcDir,
  resolveSrcExclude,
  toVitePressLocale,
  vitepressLocales,
} from './config/resolve'
import { canonicalOrigin, github, sharedHead } from './config/site'
import { buildTheme } from './config/theme'

const localeMode = resolveLocaleMode()
const resolvedBase = resolveBase()
const base = resolvedBase.endsWith('/') ? resolvedBase : `${resolvedBase}/`
const current = activeLocale(localeMode)
const single = toVitePressLocale(current, localeMode)
const srcExclude = resolveSrcExclude(localeMode)
const locales = vitepressLocales(localeMode)

export default defineConfig({
  base,
  srcDir: resolveSrcDir(localeMode),
  ...(srcExclude ? { srcExclude } : {}),
  title: current.title,
  description: current.description,
  lang: current.lang,
  // RTD does not rewrite /page → /page.html (SPA clicks work; refresh 404s).
  cleanUrls: false,
  lastUpdated: true,
  ignoreDeadLinks: false,

  transformPageData(pageData) {
    const relative = pageData.relativePath
      .replace(/(^|\/)index\.md$/, '$1')
      .replace(/\.md$/, '')
    let path = relative === '' || relative === 'index'
      ? '/'
      : `/${relative}/`.replace(/\/+/g, '/')

    const localePrefix = canonicalLocalePrefix(localeMode)
    if (localePrefix && !path.startsWith(`${localePrefix}/`) && path !== `${localePrefix}/`) {
      path = path === '/' ? `${localePrefix}/` : `${localePrefix}${path}`
    }

    pageData.frontmatter.head ??= []
    pageData.frontmatter.head.push([
      'link',
      { rel: 'canonical', href: `${canonicalOrigin}${path}` },
    ])
  },

  head: sharedHead,

  themeConfig: {
    siteTitle: 'Boron',
    socialLinks: [{ icon: 'github', link: github }],
    search: { provider: 'local' },
    ...(localeMode === 'all'
      ? {
          editLink: buildTheme(current, '', { singleLanguageBuild: false }).editLink,
          footer: buildTheme(current, '', { singleLanguageBuild: false }).footer,
        }
      : (single.themeConfig ?? {})),
  },

  ...(locales
    ? { locales }
    : {
        dir: current.dir,
      }),
})
