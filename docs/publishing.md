---
title: Publishing docs
description: Publish the Boron documentation to GitHub Pages, preview it locally, and generate machine-readable indexes.
---

# Publishing docs

The public documentation is [GitHub Pages](https://hosni.github.io/boron/).
One VitePress tree is the single source for all three languages.

| Language | Docs | Playground |
|---|---|---|
| English | [`/boron/`](https://hosni.github.io/boron/) | [`/boron/playground.html`](https://hosni.github.io/boron/playground.html) |
| فارسی | [`/boron/fa/`](https://hosni.github.io/boron/fa/) | [`/boron/fa/playground.html`](https://hosni.github.io/boron/fa/playground.html) |
| العربية | [`/boron/ar/`](https://hosni.github.io/boron/ar/) | [`/boron/ar/playground.html`](https://hosni.github.io/boron/ar/playground.html) |

Canonical SEO links point at GitHub Pages.

## Local preview

Use Node.js 24, PHP 8.2+ and Composer 2. The dev and build commands package the current Boron sources with the locked playground dependencies. Restart the dev command after editing PHP. Mark self-contained examples with `php run` on the opening fence and use `echo` to display results. After building, run `npm run docs:test` with Chrome installed.

```bash
npm install
npm run docs:dev
```

- English: `http://127.0.0.1:5173/boron/`
- فارسی: `http://127.0.0.1:5173/boron/fa/`
- العربية: `http://127.0.0.1:5173/boron/ar/`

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
