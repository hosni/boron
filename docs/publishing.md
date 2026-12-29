---
title: Docs
description: Preview and publish the Boron documentation, and add runnable or occasion examples.
---

# Docs

The public documentation is [GitHub Pages](https://hosni.github.io/boron/).
One VitePress tree is the single source for all three languages.

| Language | Docs | Playground |
|---|---|---|
| English | [`/boron/`](https://hosni.github.io/boron/) | [`/boron/playground.html`](https://hosni.github.io/boron/playground.html) |
| فارسی | [`/boron/fa/`](https://hosni.github.io/boron/fa/) | [`/boron/fa/playground.html`](https://hosni.github.io/boron/fa/playground.html) |
| العربية | [`/boron/ar/`](https://hosni.github.io/boron/ar/) | [`/boron/ar/playground.html`](https://hosni.github.io/boron/ar/playground.html) |

Canonical SEO links point at GitHub Pages.

## Local preview

Use Node.js 24, PHP 8.2+ and Composer 2. The dev and build commands package the current Boron sources with the locked playground dependencies. Restart the dev command after editing PHP. After building, run `npm run docs:test` with Chrome installed.

```bash
npm install
npm run docs:dev
```

- English: `http://127.0.0.1:5173/boron/`
- فارسی: `http://127.0.0.1:5173/boron/fa/`
- العربية: `http://127.0.0.1:5173/boron/ar/`

## Adding examples

There are two kinds of runnable examples.

### Fixed PHP example

Mark the opening fence with `php run` and print results with `echo`. The page shows an editor with Run, Stop, Reset and Copy. PHP and Boron download on the first run.

````md
```php run
use Boron\Carbon;

echo Carbon::now()->toDateTimeString(), PHP_EOL;
```
````

Use this for a self-contained snippet that should stay the same on every visit.

### Occasion example

Mark the opening fence with `php run occasion`. The playground then shows the occasion picker and replaces the editor with the generated example for the selected event. Keep a working PHP snippet inside the fence. Raw Markdown readers and the first paint use that fallback.

````md
```php run occasion
use Boron\Calendar;
use Boron\Carbon;

$date = Carbon::fromJalali(1403, 1, 1, timezone: 'UTC');
echo $date->toDateString(), PHP_EOL;
```
````

The same fence works on any docs page, in English, Persian or Arabic.

### Add an occasion

Occasion examples come from the catalog, not from the Markdown fallback.

1. Add an object to a JSON file in `docs/.vitepress/playground/occasions/`, or add a new `*.json` file with an array of objects.
2. Give it a stable `id`, an `emoji`, a source `calendar`, and a localized `name` and `description`.
3. Choose one date rule, such as `month` + `day`, `dayOfYear`, `lastWeekday`, `nthWeekday`, a historical `year`, or `monthly` for the last day of each Hijri month.
4. The date rule generates the PHP example automatically. Edit `docs/.vitepress/playground/examples.ts` only to demonstrate a specific API, such as reading a Unix timestamp.
5. Rebuild the schedule and run the docs tests.

```json
{
  "id": "nowruz",
  "calendar": "jalali",
  "month": 1,
  "day": 1,
  "emoji": "🌱",
  "name": { "en": "Nowruz", "fa": "نوروز", "ar": "النوروز" },
  "description": {
    "en": "A new year begins with spring in the Persian calendar.",
    "fa": "سال نو با بهار در تقویم ایرانی آغاز می‌شود.",
    "ar": "تبدأ سنة جديدة مع الربيع في التقويم الفارسي."
  }
}
```

The generated example prints each date in three calendars. English pages show English first, then Persian. Persian and Arabic pages start with the page language and follow it with English.

```bash
php docs/.vitepress/playground/build-occasions.php
npm run docs:build
npm run docs:test
```

`year` hides the year picker and pins the example to the original date. Leap days appear only in years that contain them. `quiet: true` keeps a recurring example out of nearby suggestions when another occasion is already close. Memorials should keep a commemorative tone and hide the year picker.

The catalog README in `docs/.vitepress/playground/occasions/README.md` lists every date rule.

## GitHub Pages

`.github/workflows/docs.yml` builds with `DOCS_BASE=/boron/` (all locales) and
deploys `docs/.vitepress/dist`. Enable **Settings → Pages → Source = GitHub Actions**.

<details>
<summary>Read the Docs mirror</summary>

The same VitePress tree can also be published to Read the Docs as a versioned
mirror:

| Language | URL |
|---|---|
| English | [`/en/latest/`](https://boron.readthedocs.io/en/latest/) |
| فارسی | [`/fa/latest/`](https://boron.readthedocs.io/fa/latest/) |
| العربية | [`/ar/latest/`](https://boron.readthedocs.io/ar/latest/) |

`cleanUrls` is **off**: RTD cannot map `/page` → `/page.html`, so extensionless
URLs 404 on refresh even though in-app clicks work.

### Setup for `/fa/latest/`

RTD puts the **project language** in the URL. A single project can only be one
language, so multilingual docs need **one RTD project per language**, linked as
translations:

1. **Parent** project `boron`, Language: **English**, same GitHub repo  
   → `https://boron.readthedocs.io/en/latest/`
2. Create **`boron-fa`**, Language: **Persian**, same repo
3. Create **`boron-ar`**, Language: **Arabic**, same repo
4. On the parent: **Admin → Translations** → add `boron-fa` and `boron-ar`

RTD then serves all three on the parent domain and sets `READTHEDOCS_LANGUAGE`
(`en` / `fa` / `ar`) for each build. VitePress builds **only that language** as
the site root (see `DOCS_LOCALE` / `READTHEDOCS_LANGUAGE` in
`docs/.vitepress/config.mts`).

Simulate one RTD language build:

```bash
DOCS_LOCALE=fa READTHEDOCS_CANONICAL_URL=https://boron.readthedocs.io/fa/latest/ npm run docs:build
```

Each Read the Docs language build publishes its machine-readable index at
`llms.txt` under that language's version root.

</details>

## Machine-readable documentation

The production build generates `llms.txt`, `llms-full.txt`, and individual
Markdown pages from the docs source. The index uses the same sections as the
localized sidebar. Update the Markdown source and sidebar to update the
published files.

The same files are available under `npm run docs:dev`, for example at
`http://localhost:5173/boron/fa/llms.txt`.

On GitHub Pages, the indexes are at `/boron/llms.txt`, `/boron/fa/llms.txt`, and
`/boron/ar/llms.txt`. HTML pages link to their Markdown versions and indexes.
GitHub Pages also publishes a sitemap at `/boron/sitemap.xml`.

Crawler rules are controlled by the host's root `/robots.txt`. The
documentation builds inherit those rules.
