---
title: Publishing docs
description: Publish the same VitePress docs to hosni.github.io/boron and boron.readthedocs.io with matching page slugs.
---

# Publishing docs

One VitePress project is the **single source of docs**. It is published to both:

| Host | Role | Example page |
|---|---|---|
| [GitHub Pages](https://hosni.github.io/boron/) | Canonical / personal brand | `https://hosni.github.io/boron/en/mental-model` |
| [Read the Docs](https://boron.readthedocs.io/) | Versioned mirror | `https://boron.readthedocs.io/en/latest/en/mental-model` |

Page slugs are identical (`en/mental-model`, `fa/quick-start`, …). RTD adds its usual
`/<language>/<version>/` prefix; GitHub Pages uses the `/boron/` repo base.

Canonical SEO links point at GitHub Pages so the two hosts do not compete in search.

## Language paths (after each host prefix)

| Language | Slug prefix |
|---|---|
| English | `/en/` |
| فارسی | `/fa/` |
| العربية | `/ar/` |

Site root redirects to English (`/en/`).

## Local preview

```bash
npm install
npm run docs:dev
```

- Root redirect: `http://127.0.0.1:5173/boron/`
- English: `http://127.0.0.1:5173/boron/en/`
- فارسی: `http://127.0.0.1:5173/boron/fa/`
- العربية: `http://127.0.0.1:5173/boron/ar/`

```bash
npm run docs:build
npm run docs:preview
```

## GitHub Pages

`.github/workflows/docs.yml` builds with `DOCS_BASE=/boron/` and deploys
`docs/.vitepress/dist`. Enable **Settings → Pages → Source = GitHub Actions**.

## Read the Docs

[`.readthedocs.yaml`](https://github.com/hosni/boron/blob/docs-rewrite/.readthedocs.yaml)
installs npm deps and runs the same `npm run docs:build`. VitePress reads
`READTHEDOCS_CANONICAL_URL` so `base` becomes `/en/latest` (or the active version).

Import / reconnect the `hosni/boron` project on [readthedocs.org](https://readthedocs.org/)
if needed, pointed at this repo and `.readthedocs.yaml`.

## Machine-readable summary

`docs/public/llms.txt` is copied into the built site for AI crawlers.
