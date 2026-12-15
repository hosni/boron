import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { resolvePages, type HeadConfig, type Plugin, type SiteConfig } from 'vitepress'
import { defaultLocale, localeDefinitions } from './locales'
import { activeLocale } from './resolve'
import { buildSidebar } from './sidebar'
import { canonicalOrigin, github, packagist } from './site'
import type { LocaleDefinition, LocaleMode } from './types'

const englishRedirect = 'en/index.md'
const rtdOrigin = 'https://boron.readthedocs.io'

function localePrefix(locale: LocaleDefinition): string {
  return locale.isDefault ? '' : locale.contentDir + '/'
}

function canonicalPage(locale: LocaleDefinition, file: string): string {
  const route = file.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html')
  return canonicalOrigin + '/' + localePrefix(locale) + route
}

function publishedRoot(localeMode: LocaleMode): URL {
  if (localeMode === 'all') return new URL(canonicalOrigin + '/')

  const locale = activeLocale(localeMode)
  const url = process.env.READTHEDOCS_CANONICAL_URL || rtdOrigin + '/' + locale.code + '/latest/'
  return new URL(url.endsWith('/') ? url : url + '/')
}

export function discoveryHead(file: string, localeMode: LocaleMode, base: string, docsRoot: string): HeadConfig[] {
  if (localeMode === 'all' && file === englishRedirect) {
    return [['link', { rel: 'canonical', href: canonicalPage(defaultLocale, 'index.md') }]]
  }

  const locale = localeMode === 'all'
    ? localeDefinitions.find((entry) => !entry.isDefault && file.startsWith(localePrefix(entry))) ?? defaultLocale
    : activeLocale(localeMode)
  const prefix = localeMode === 'all' ? localePrefix(locale) : ''
  const localFile = file.slice(prefix.length)
  const canonical = canonicalPage(locale, localFile)
  const translations = localeDefinitions.filter((entry) => existsSync(join(docsRoot, entry.contentDir, localFile)))

  const head: HeadConfig[] = [
    ['link', { rel: 'canonical', href: canonical }],
    ['meta', { property: 'og:url', content: canonical }],
    ['link', { rel: 'alternate', type: 'text/markdown', href: base + file }],
    ['link', { rel: 'describedby', href: base + prefix + 'llms.txt' }],
  ]
  for (const translation of translations) {
    head.push(['link', { rel: 'alternate', hreflang: translation.lang, href: canonicalPage(translation, localFile) }])
  }
  if (translations.includes(defaultLocale)) {
    head.push(['link', { rel: 'alternate', hreflang: 'x-default', href: canonicalPage(defaultLocale, localFile) }])
  }
  return head
}

interface DiscoverySource {
  srcDir: string
  files: Set<string>
  mode: LocaleMode
  root: URL
  local?: boolean
}

function resourceHref(url: URL, source: DiscoverySource): string {
  return source.local ? url.href.slice(url.origin.length) : url.href
}

function markdownBody(markdown: string, file: string, source: DiscoverySource): string {
  const { files, root } = source
  const base = new URL(file, root)
  let fence = ''
  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '').trim().split(/\r?\n/).map((line) => {
    const marker = line.match(/^\s{0,3}(\x60{3,}|~{3,})/)?.[1]
    if (marker && !fence) {
      fence = marker
      return line
    }
    if (fence) {
      if (marker?.startsWith(fence) && line.trim() === marker) fence = ''
      return line
    }
    if (line.startsWith(':::')) {
      const label = line.match(/^:::\s+\S+\s+(.+)$/)?.[1]
      return label ? '**' + label + '**' : ''
    }

    return line.replace(/(\x60+)[^\x60]*\1|\]\(([^)\s]+)\)/g, (match: string, _code: string, destination?: string) => {
      if (!destination || /^(?:[\w+.-]+:|\/\/|#)/.test(destination)) return match
      const target = destination.startsWith('/')
        ? new URL(destination.slice(1), root)
        : new URL(destination, base)
      if (!target.pathname.startsWith(root.pathname)) return match

      const relative = target.pathname.slice(root.pathname.length)
      const markdown = relative === '' || relative.endsWith('/')
        ? [relative + 'index.md']
        : [relative.replace(/(?:\.html|\.md)?$/, '.md'), relative + '/index.md']
      const matchFile = markdown.find((candidate) => files.has(candidate))
      if (!matchFile) return match

      const url = new URL(matchFile, root)
      url.search = target.search
      url.hash = target.hash
      return '](' + resourceHref(url, source) + ')'
    })
  }).join('\n')
}

function publishedFiles(pages: string[], mode: LocaleMode): Set<string> {
  return new Set(pages.filter((file) => mode !== 'all' || file !== englishRedirect))
}

async function* machineReadableDocs(source: DiscoverySource, locale: LocaleDefinition): AsyncGenerator<[string, string]> {
  const allLocales = source.mode === 'all'
  const prefix = allLocales ? localePrefix(locale) : ''
  const href = (file: string) => resourceHref(new URL(file, source.root), source)
  const localeIndex = (entry: LocaleDefinition) =>
    allLocales || entry === locale
      ? href((allLocales ? localePrefix(entry) : '') + 'llms.txt')
      : rtdOrigin + '/' + entry.code + '/latest/llms.txt'

  const intro = '# ' + locale.title + '\n\n> ' + locale.description + '\n\n' +
    '[boron/carbon](' + packagist + ') · [hosni/boron](' + github + ')'
  const sections: string[] = []
  const fullText: string[] = [intro]
  const listed = new Set<string>()

  for (const section of buildSidebar('', locale.sidebar)) {
    const links: string[] = []
    for (const item of section.items ?? []) {
      if (!item.link) continue
      const route = item.link.slice(1)
      const file = prefix + (route.endsWith('/') ? route + 'index.md' : route + '.md')
      if (!source.files.has(file)) continue
      listed.add(file)
      links.push('- [' + item.text + '](' + href(file) + ')')
    }
    if (links.length) sections.push('## ' + section.text + '\n\n' + links.join('\n'))
  }

  const translateSection = '## ' + locale.machineReadable.languages + '\n\n' +
    localeDefinitions.map((entry) => '- [' + entry.label + '](' + localeIndex(entry) + ')').join('\n')
  const optionalSection = '## Optional\n\n- [' + locale.machineReadable.fullText + '](' +
    href(prefix + 'llms-full.txt') + ')'
  yield [prefix + 'llms.txt', [intro, ...sections, translateSection, optionalSection].join('\n\n') + '\n']
  yield [prefix + 'index.md', [intro, ...sections].join('\n\n') + '\n']

  const files = [...source.files].filter((file) => {
    if (file === prefix + 'index.md') return false
    if (!allLocales || prefix) return file.startsWith(prefix)
    return !localeDefinitions.some((entry) => !entry.isDefault && file.startsWith(localePrefix(entry)))
  })
  for (const file of new Set([...listed, ...files])) {
    const body = await readMarkdownPage(file, source)
    yield [file, body]
    fullText.push('[' + canonicalPage(locale, file.slice(prefix.length)) + '](' + href(file) + ')\n\n' + body.trimEnd())
  }

  yield [prefix + 'llms-full.txt', fullText.join('\n\n---\n\n') + '\n']
}

async function readMarkdownPage(file: string, source: DiscoverySource): Promise<string> {
  const markdown = await readFile(join(source.srcDir, file), 'utf8')
  return markdownBody(markdown, file, source) + '\n'
}

export async function writeMachineReadableDocs(config: SiteConfig, mode: LocaleMode): Promise<void> {
  const source = {
    srcDir: config.srcDir,
    files: publishedFiles(config.pages, mode),
    mode,
    root: publishedRoot(mode),
  }
  const locales = mode === 'all' ? localeDefinitions : [activeLocale(mode)]
  for (const locale of locales) {
    for await (const [file, body] of machineReadableDocs(source, locale)) {
      const destination = join(config.outDir, file)
      await mkdir(dirname(destination), { recursive: true })
      await writeFile(destination, body)
    }
  }
}

export function serveMachineReadableDocs(mode: LocaleMode, base: string, srcExclude?: string[]): Plugin {
  const root = new URL(base, 'http://localhost')
  const locales = mode === 'all' ? localeDefinitions : [activeLocale(mode)]

  return {
    name: 'boron:machine-readable-docs',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) return next()
        const url = new URL(req.url, root)
        if (!url.pathname.startsWith(base)) return next()
        const file = url.pathname.slice(base.length)
        const textFile = /(?:^|\/)llms(?:-full)?\.txt$/.test(file)
        // Vite also imports .md files as Vue modules during development.
        const markdownFile = file.endsWith('.md') && !url.search &&
          req.headers['sec-fetch-dest'] !== 'script' && !req.headers.accept?.includes('javascript')
        if (!textFile && !markdownFile) return next()

        const locale = locales.find((entry) => mode !== 'all' ||
          (!entry.isDefault && file.startsWith(localePrefix(entry)))) ?? defaultLocale
        const prefix = mode === 'all' ? localePrefix(locale) : ''
        const isIndex = file === prefix + 'index.md'
        if (textFile && file !== prefix + 'llms.txt' && file !== prefix + 'llms-full.txt') return next()

        async function body(): Promise<string | undefined> {
          const srcDir = server.config.root
          const { pages } = await resolvePages(srcDir, { srcExclude }, server.config.logger)
          const source = { srcDir, files: publishedFiles(pages, mode), mode, root, local: true }
          if (!textFile && !source.files.has(file)) return
          if (!textFile && !isIndex) return readMarkdownPage(file, source)

          for await (const [path, contents] of machineReadableDocs(source, locale)) {
            if (path === file) return contents
          }
        }

        void body().then((contents) => {
          if (contents === undefined) return next()
          res.setHeader('Content-Type', textFile ? 'text/plain; charset=utf-8' : 'text/markdown; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          res.end(req.method === 'HEAD' ? undefined : contents)
        }, next)
      })
    },
  }
}
