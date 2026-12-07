import { defineConfig } from 'vitepress'

const github = 'https://github.com/hosni/boron'

function sidebar(prefix: string, labels: Record<string, string>) {
  const p = (path: string) => `${prefix}${path}`
  return [
    {
      text: labels.gettingStarted,
      items: [
        { text: labels.installation, link: p('/installation') },
        { text: labels.quickStart, link: p('/quick-start') },
        { text: labels.mentalModel, link: p('/mental-model') },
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

const enLabels = {
  gettingStarted: 'Getting started',
  installation: 'Installation',
  quickStart: 'Quick start',
  mentalModel: 'Mental model',
  guide: 'Guide',
  calendars: 'Calendars',
  converting: 'Converting',
  creating: 'Creating & parsing',
  activeCalendar: 'Active calendar',
  formatting: 'Formatting',
  arithmetic: 'Arithmetic',
  immutability: 'Immutability',
  customCalendars: 'Custom calendars',
  exceptions: 'Exceptions',
  laravel: 'Laravel',
  integration: 'Integration',
  phpstan: 'PHPStan',
  boost: 'Boost (AI agents)',
  api: 'API',
  overview: 'Overview',
  drivers: 'Calendar drivers',
  project: 'Project',
  publishing: 'Publishing docs',
  author: 'Author',
  whyName: 'Why the name?',
  changelog: 'Changelog',
}

const faLabels = {
  gettingStarted: 'شروع کار',
  installation: 'نصب',
  quickStart: 'شروع سریع',
  mentalModel: 'مدل ذهنی',
  guide: 'راهنما',
  calendars: 'تقویم‌ها',
  converting: 'تبدیل',
  creating: 'ساخت و پارس',
  activeCalendar: 'تقویم فعال',
  formatting: 'قالب‌بندی',
  arithmetic: 'محاسبات',
  immutability: 'تغییرناپذیری',
  customCalendars: 'تقویم‌های سفارشی',
  exceptions: 'استثناها',
  laravel: 'لاراول',
  integration: 'یکپارچه‌سازی',
  phpstan: 'PHPStan',
  boost: 'بوست (عامل‌های هوش مصنوعی)',
  api: 'مرجع API',
  overview: 'مرور کلی',
  drivers: 'درایورهای تقویم',
  project: 'پروژه',
  publishing: 'انتشار مستندات',
  author: 'نویسنده',
  whyName: 'چرا این نام؟',
  changelog: 'تغییرات',
}

const arLabels = {
  gettingStarted: 'ابدأ',
  installation: 'التثبيت',
  quickStart: 'بدء سريع',
  mentalModel: 'الفهم الذهني',
  guide: 'الدليل',
  calendars: 'التقويمات',
  converting: 'التحويل',
  creating: 'الإنشاء والتحليل',
  activeCalendar: 'التقويم النشط',
  formatting: 'التنسيق',
  arithmetic: 'الحسابات',
  immutability: 'عدم القابلية للتغيير',
  customCalendars: 'تقويمات مخصصة',
  exceptions: 'الاستثناءات',
  laravel: 'لارافيل',
  integration: 'التكامل',
  phpstan: 'PHPStan',
  boost: 'بوست (وكلاء الذكاء الاصطناعي)',
  api: 'مرجع API',
  overview: 'نظرة عامة',
  drivers: 'محركات التقويم',
  project: 'المشروع',
  publishing: 'نشر المستندات',
  author: 'المؤلف',
  whyName: 'لماذا هذا الاسم؟',
  changelog: 'سجل التغييرات',
}

// GH Pages: /boron/  |  RTD: /en/latest (from READTHEDOCS_CANONICAL_URL)  |  local default: /boron/
function resolveBase(): string {
  if (process.env.DOCS_BASE) {
    return process.env.DOCS_BASE
  }
  if (process.env.READTHEDOCS_CANONICAL_URL) {
    return new URL(process.env.READTHEDOCS_CANONICAL_URL).pathname.replace(/\/$/, '') || '/'
  }
  return '/boron/'
}

const resolvedBase = resolveBase()
const base = resolvedBase.endsWith('/') ? resolvedBase : `${resolvedBase}/`
const canonicalOrigin = 'https://hosni.github.io/boron'

export default defineConfig({
  base,
  title: 'Boron',
  description:
    'Multi-calendar dates for PHP and Laravel — Jalali/Shamsi, Hijri, and Gregorian as a drop-in Carbon replacement.',
  cleanUrls: true,
  lastUpdated: true,
  ignoreDeadLinks: false,

  // Prefer GitHub Pages as the SEO canonical host; RTD is a versioned mirror.
  transformPageData(pageData) {
    const relative = pageData.relativePath
      .replace(/(^|\/)index\.md$/, '$1')
      .replace(/\.md$/, '')
    const path = relative === '' || relative === 'index'
      ? '/'
      : `/${relative}/`.replace(/\/+/g, '/')
    const canonical = `${canonicalOrigin}${path === '/' ? '/' : path}`

    pageData.frontmatter.head ??= []
    pageData.frontmatter.head.push(['link', { rel: 'canonical', href: canonical }])
  },

  head: [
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
        url: `${canonicalOrigin}/en/`,
        downloadUrl: 'https://packagist.org/packages/boron/carbon',
        codeRepository: github,
        license: 'https://opensource.org/licenses/MIT',
        author: {
          '@type': 'Person',
          name: 'Hossein Hosni',
          url: 'https://github.com/hosni',
        },
      }),
    ],
  ],

  themeConfig: {
    siteTitle: 'Boron',
    socialLinks: [{ icon: 'github', link: github }],
    search: { provider: 'local' },
    editLink: {
      pattern: `${github}/edit/docs-rewrite/docs/:path`,
      text: 'Edit this page on GitHub',
    },
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © Hossein Hosni',
    },
  },

  locales: {
    en: {
      label: 'English',
      lang: 'en',
      dir: 'ltr',
      link: '/en/',
      title: 'Boron',
      description:
        'Multi-calendar dates for PHP and Laravel — Jalali/Shamsi, Hijri, and Gregorian as a drop-in Carbon replacement.',
      themeConfig: {
        nav: [
          { text: 'Guide', link: '/en/quick-start' },
          { text: 'Laravel', link: '/en/laravel/integration' },
          { text: 'API', link: '/en/api/' },
          { text: 'GitHub', link: github },
        ],
        sidebar: sidebar('/en', enLabels),
        outline: { label: 'On this page' },
        docFooter: { prev: 'Previous page', next: 'Next page' },
        darkModeSwitchLabel: 'Appearance',
        lightModeSwitchTitle: 'Switch to light theme',
        darkModeSwitchTitle: 'Switch to dark theme',
        sidebarMenuLabel: 'Menu',
        returnToTopLabel: 'Return to top',
        langMenuLabel: 'Change language',
      },
    },
    fa: {
      label: 'فارسی',
      lang: 'fa-IR',
      dir: 'rtl',
      link: '/fa/',
      title: 'بورون',
      description:
        'تاریخ چندتقویمی برای PHP و لاراول — جلالی/شمسی، هجری قمری و میلادی به‌عنوان جایگزین drop-in برای Carbon',
      themeConfig: {
        nav: [
          { text: 'راهنما', link: '/fa/quick-start' },
          { text: 'لاراول', link: '/fa/laravel/integration' },
          { text: 'API', link: '/fa/api/' },
          { text: 'GitHub', link: github },
        ],
        sidebar: sidebar('/fa', faLabels),
        outline: { label: 'در این صفحه' },
        docFooter: { prev: 'صفحه قبل', next: 'صفحه بعد' },
        darkModeSwitchLabel: 'ظاهر',
        lightModeSwitchTitle: 'حالت روشن',
        darkModeSwitchTitle: 'حالت تاریک',
        sidebarMenuLabel: 'فهرست',
        returnToTopLabel: 'بازگشت به بالا',
        langMenuLabel: 'تغییر زبان',
        editLink: {
          pattern: `${github}/edit/docs-rewrite/docs/:path`,
          text: 'ویرایش این صفحه در GitHub',
        },
        footer: {
          message: 'منتشرشده تحت مجوز MIT.',
          copyright: 'Copyright © Hossein Hosni',
        },
      },
    },
    ar: {
      label: 'العربية',
      lang: 'ar',
      dir: 'rtl',
      link: '/ar/',
      title: 'بورون',
      description:
        'تواريخ متعددة التقويمات لـ PHP وLaravel — جلالي/شمسي، هجري وميلادي كبديل drop-in لـ Carbon',
      themeConfig: {
        nav: [
          { text: 'الدليل', link: '/ar/quick-start' },
          { text: 'لارافيل', link: '/ar/laravel/integration' },
          { text: 'API', link: '/ar/api/' },
          { text: 'GitHub', link: github },
        ],
        sidebar: sidebar('/ar', arLabels),
        outline: { label: 'في هذه الصفحة' },
        docFooter: { prev: 'الصفحة السابقة', next: 'الصفحة التالية' },
        darkModeSwitchLabel: 'المظهر',
        lightModeSwitchTitle: 'الوضع الفاتح',
        darkModeSwitchTitle: 'الوضع الداكن',
        sidebarMenuLabel: 'القائمة',
        returnToTopLabel: 'العودة إلى الأعلى',
        langMenuLabel: 'تغيير اللغة',
        editLink: {
          pattern: `${github}/edit/docs-rewrite/docs/:path`,
          text: 'عدّل هذه الصفحة على GitHub',
        },
        footer: {
          message: 'مرخّص بموجب MIT.',
          copyright: 'Copyright © Hossein Hosni',
        },
      },
    },
  },
})
