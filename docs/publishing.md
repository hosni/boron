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

## Machine-readable summary

`docs/public/llms.txt` is copied into the built site for AI crawlers.
