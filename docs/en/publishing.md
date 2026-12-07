---
title: Publishing docs
description: Publish Boron documentation with VitePress to hosni.github.io/boron, with English, Persian, and Arabic under /en/, /fa/, and /ar/.
---

# Publishing docs

Boron docs are built with [VitePress](https://vitepress.dev/) (same stack as
[EdgeTrust](https://hosni.github.io/laravel-edge-trust/)).

| Host | Role | URL |
|---|---|---|
| GitHub Pages | Canonical public docs | [https://hosni.github.io/boron/](https://hosni.github.io/boron/) |

Language paths:

| Language | Path |
|---|---|
| English | `/boron/en/` |
| فارسی | `/boron/fa/` |
| العربية | `/boron/ar/` |

The site root `/boron/` redirects to `/boron/en/`.

Read the Docs can also host VitePress if you want a mirror later. Prefer GitHub
Pages as the canonical host so `base` stays `/boron/`.

## Local preview

```bash
npm install
npm run docs:dev
```

Open:

- Root redirect: `http://127.0.0.1:5173/boron/`
- English: `http://127.0.0.1:5173/boron/en/`
- فارسی: `http://127.0.0.1:5173/boron/fa/`
- العربية: `http://127.0.0.1:5173/boron/ar/`

Because GitHub Pages serves the site under `/boron/`, local preview uses the same
base path.

Build only:

```bash
npm run docs:build
npm run docs:preview
```

## GitHub Pages

`.github/workflows/docs.yml` runs `npm run docs:build` and deploys
`docs/.vitepress/dist`. Enable **Settings → Pages → Source = GitHub Actions**.

## Machine-readable summary

`docs/public/llms.txt` is copied to the site root for AI crawlers.
