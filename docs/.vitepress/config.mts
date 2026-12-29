import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'
import { discoveryHead, serveMachineReadableDocs, writeMachineReadableDocs } from './config/discovery'
import {
  activeLocale,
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
const docsRoot = fileURLToPath(new URL('..', import.meta.url))

export default defineConfig({
  base,
  srcDir: resolveSrcDir(localeMode),
  markdown: {
    config(md) {
      const fence = md.renderer.rules.fence!
      md.renderer.rules.fence = (tokens, index, ...rest) => {
        const token = tokens[index]
        const info = token.info.trim()
        if (info !== 'php run' && info !== 'php run occasion') return fence(tokens, index, ...rest)
        const source = md.utils.escapeHtml(JSON.stringify(token.content.trimEnd()))
        const component = info === 'php run occasion' ? 'OccasionExample' : 'PhpExample'
        return `<${component} :initial="${source}" />`
      }
    },
  },
  vite: {
    worker: { format: 'es' },
    // Avoid a dev-server reload on the first edit or run of a lazy example.
    optimizeDeps: {
      include: [
        '@codemirror/commands', '@codemirror/lang-php', '@codemirror/language',
        '@codemirror/state', '@codemirror/view', '@lezer/highlight', '@php-wasm/universal', 'fzstd',
      ],
    },
    publicDir: fileURLToPath(new URL('../public', import.meta.url)),
    plugins: [serveMachineReadableDocs(localeMode, base, srcExclude)],
  },
  ...(srcExclude ? { srcExclude } : {}),
  title: current.title,
  description: current.description,
  lang: current.lang,
  // RTD does not rewrite /page → /page.html (SPA clicks work; refresh 404s).
  cleanUrls: false,
  lastUpdated: true,
  ignoreDeadLinks: false,

  transformPageData(pageData) {
    pageData.frontmatter.head ??= []
    pageData.frontmatter.head.push(
      ...discoveryHead(pageData.relativePath, localeMode, base, docsRoot),
    )
  },

  sitemap: localeMode === 'all'
    ? {
        hostname: canonicalOrigin + '/',
        transformItems: (items) => items.filter(({ url }) => url !== 'en/' && url !== '/en/'),
      }
    : undefined,

  buildEnd: (config) => writeMachineReadableDocs(config, localeMode),

  head: [
    ...sharedHead,
    ['link', { rel: 'icon', type: 'image/x-icon', href: `${base}favicon.ico` }],
  ],

  themeConfig: {
    siteTitle: 'Boron',
    logo: '/boron-icon.png',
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
