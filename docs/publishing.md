---
title: Publishing docs
description: >-
  Publish Boron documentation to hosni.github.io/boron and Read the Docs, with
  English, Persian, and Arabic locales and a single canonical URL for SEO.
keywords: Boron documentation GitHub Pages, Read the Docs multi language
---

# Publishing docs

Boron docs can live on **two hosts** at once. That is fine for mirrors as long as
search engines see **one canonical URL**.

| Host | Role | URL |
|---|---|---|
| GitHub Pages | Canonical public docs | [https://hosni.github.io/boron/](https://hosni.github.io/boron/) |
| Read the Docs | Versioned mirror (`/en/`, `/fa/`, `/ar/`) | [https://boron.readthedocs.io/](https://boron.readthedocs.io/) |

`composer.json` → `support.docs` points at the GitHub Pages site. Each HTML page
emits `<link rel="canonical">` from MkDocs `site_url`, so duplicate content does
not compete with itself.

## Local preview (required before public)

```bash
python3 -m venv .venv-docs
source .venv-docs/bin/activate
pip install -r docs/requirements.txt
mkdocs serve
```

Open (do **not** prefix with `/boron/` locally — that path is only for GitHub Pages):

- English: `http://127.0.0.1:8000/`
- فارسی: `http://127.0.0.1:8000/fa/`
- العربية: `http://127.0.0.1:8000/ar/`

For a GitHub Pages–shaped local build:

```bash
SITE_URL=https://hosni.github.io/boron/ mkdocs serve -a 127.0.0.1:8000
# then open http://127.0.0.1:8000/boron/ , /boron/fa/ , /boron/ar/
```

Static build:

```bash
mkdocs build
# output → site/ (gitignored)
```

Mimic single-locale RTD builds:

```bash
READTHEDOCS_LANGUAGE=en mkdocs build -d site-en
READTHEDOCS_LANGUAGE=fa mkdocs build -d site-fa
READTHEDOCS_LANGUAGE=ar mkdocs build -d site-ar
```

## GitHub Pages

A workflow under `.github/workflows/docs.yml` builds with:

```bash
SITE_URL=https://hosni.github.io/boron/ mkdocs build
```

and deploys `site/` to the `gh-pages` branch (or GitHub Actions Pages). Enable
**Pages** in the repository settings to use GitHub Actions as the source.

Because the site is served under `/boron/`, `SITE_URL` must include that path so
asset and language links resolve correctly.

## Read the Docs

English, Persian, and Arabic are **separate RTD projects** linked as
translations, so live URLs use the language prefix RTD expects:

| Language | Live URL |
|---|---|
| English | https://boron.readthedocs.io/en/latest/ |
| فارسی | https://boron.readthedocs.io/fa/latest/ |
| العربية | https://boron.readthedocs.io/ar/latest/ |

MkDocs still uses one `mkdocs.yml` and suffix files (`*.fa.md`, `*.ar.md`). On
RTD, `READTHEDOCS_LANGUAGE` makes `mkdocs-static-i18n` build **only that locale**
at the site root.

### One-time setup

1. Import `hosni/boron` as the English parent (`boron`).
2. Import the same repo again as Persian (`boron-fa`, language Persian / `fa`).
3. Import again as Arabic (`boron-ar`, language Arabic / `ar`).
4. In the parent project → **Translations**, link `boron-fa` and `boron-ar`.

Keep [`.readthedocs.yaml`](https://github.com/hosni/boron/blob/master/.readthedocs.yaml)
as the build config for every project.

## What gets built

| File | Purpose |
|---|---|
| `.readthedocs.yaml` | OS, Python, MkDocs config path, requirements |
| `mkdocs.yml` | Site structure, Material theme, i18n, nav |
| `docs/requirements.txt` | MkDocs / Material / `mkdocs-static-i18n` |
| `docs/**/*.md` | Content (`*.fa.md`, `*.ar.md` suffixes) |
| `docs/javascript/readthedocs.js` | RTD search + version menu |
| `docs/overrides/main.html` | SEO meta, JSON-LD, RTD addons |
| `docs/llms.txt` | Machine-readable summary for AI crawlers |

## Versions & aliases (RTD)

- **latest** — usually tracks `master`
- **stable** — point at a release tag in the RTD Versions UI

Configure versions on **each** language project if you want matching
`/en/stable/`, `/fa/stable/`, and `/ar/stable/` URLs.
