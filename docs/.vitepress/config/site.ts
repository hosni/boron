export const github = 'https://github.com/hosni/boron'
export const canonicalOrigin = 'https://hosni.github.io/boron'
export const packagist = 'https://packagist.org/packages/boron/carbon'

export const sharedHead: [string, Record<string, string>, string?][] = [
  ['meta', { name: 'theme-color', content: '#0f766e' }],
  ['meta', { name: 'author', content: 'Hossein Hosni' }],
  [
    'meta',
    {
      name: 'keywords',
      content:
        'Boron, Carbon, Jalali, Shamsi, Hijri, Gregorian, Laravel, PHP, multi-calendar, Persian calendar, Solar Hijri',
    },
  ],
  ['meta', { property: 'og:type', content: 'website' }],
  ['meta', { property: 'og:title', content: 'Boron' }],
  [
    'meta',
    {
      property: 'og:description',
      content:
        'Multi-calendar dates for PHP and Laravel — Jalali/Shamsi, Hijri, and Gregorian as a drop-in Carbon replacement.',
    },
  ],
  ['meta', { property: 'og:url', content: `${canonicalOrigin}/` }],
  [
    'script',
    { type: 'application/ld+json' },
    JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Boron',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'PHP 8.1+',
      url: `${canonicalOrigin}/`,
      downloadUrl: packagist,
      codeRepository: github,
      license: 'https://opensource.org/licenses/MIT',
      author: {
        '@type': 'Person',
        name: 'Hossein Hosni',
        url: 'https://github.com/hosni',
      },
    }),
  ],
]
