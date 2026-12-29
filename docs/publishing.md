---
title: Publishing docs
description: Publish Boron docs to GitHub Pages and Read the Docs with /en/latest and /fa/latest style URLs.
---

# Publishing docs

One VitePress tree is the **single source**. It is published two ways:

| Host | Role | English | فارسی | العربية |
|---|---|---|---|---|
| [GitHub Pages](https://hosni.github.io/boron/) | Canonical / brand | `/boron/` | `/boron/fa/` | `/boron/ar/` |
| [Read the Docs](https://boron.readthedocs.io/) | Versioned mirror | `/en/latest/` | `/fa/latest/` | `/ar/latest/` |

Canonical SEO links point at GitHub Pages.

`cleanUrls` is **off**: RTD cannot map `/page` → `/page.html`, so extensionless
URLs 404 on refresh even though in-app clicks work.

## Read the Docs setup (required for `/fa/latest/`)

RTD puts the **project language** in the URL. A single project can only be one
language, so multilingual docs need **one RTD project per language**, linked as
translations:

1. **Parent** project `boron` — Language: **English** — same GitHub repo  
   → `https://boron.readthedocs.io/en/latest/`
2. Create **`boron-fa`** — Language: **Persian** — same repo  
3. Create **`boron-ar`** — Language: **Arabic** — same repo  
4. On the parent: **Admin → Translations** → add `boron-fa` and `boron-ar`

RTD then serves all three on the parent domain and sets `READTHEDOCS_LANGUAGE`
(`en` / `fa` / `ar`) for each build. VitePress builds **only that language** as
the site root (see `DOCS_LOCALE` / `READTHEDOCS_LANGUAGE` in
`docs/.vitepress/config.mts`).

## Local preview (all languages, GH Pages layout)

Use Node.js 24, PHP 8.2+ and Composer 2. The dev and build commands package the current Boron sources with the locked playground dependencies. Restart the dev command after editing PHP. Mark self-contained examples with `php run` on the opening fence and use `echo` to display results. After building, run `npm run docs:test` with Chrome installed.

```bash
npm install
npm run docs:dev
```

- English: `http://127.0.0.1:5173/boron/`
- فارسی: `http://127.0.0.1:5173/boron/fa/`
- العربية: `http://127.0.0.1:5173/boron/ar/`

Simulate one RTD language build:

```bash
DOCS_LOCALE=fa READTHEDOCS_CANONICAL_URL=https://boron.readthedocs.io/fa/latest/ npm run docs:build
```

## GitHub Pages

`.github/workflows/docs.yml` builds with `DOCS_BASE=/boron/` (all locales) and
deploys `docs/.vitepress/dist`. Enable **Settings → Pages → Source = GitHub Actions**.

## Machine-readable documentation

The production build generates `llms.txt`, `llms-full.txt`, and individual
Markdown pages from the docs source. The index uses the same sections as the
localized sidebar. Update the Markdown source and sidebar to update the
published files.

The same files are available under `npm run docs:dev`, for example at
`http://localhost:5173/boron/fa/llms.txt`.

On GitHub Pages, the indexes are at `/boron/llms.txt`, `/boron/fa/llms.txt`, and
`/boron/ar/llms.txt`. Each Read the Docs language build publishes its index at
`llms.txt` under that language's version root. HTML pages link to their
Markdown versions and indexes. GitHub Pages also publishes a sitemap at
`/boron/sitemap.xml`.

Crawler rules are controlled by each host's root `/robots.txt`. The
documentation builds inherit those rules.
