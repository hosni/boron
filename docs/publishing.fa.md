---
title: انتشار مستندات
description: >-
  انتشار مستندات بورون روی hosni.github.io/boron و Read the Docs با انگلیسی،
  فارسی و عربی و یک نشانی canonical برای SEO.
---

# انتشار مستندات

مستندات بورون می‌تواند هم‌زمان روی **دو میزبان** باشد. برای آینه اشکالی ندارد،
به شرطی که موتورهای جستجو **یک نشانی canonical** ببینند.

| میزبان | نقش | نشانی |
|---|---|---|
| GitHub Pages | مستندات عمومی اصلی | [https://hosni.github.io/boron/](https://hosni.github.io/boron/) |
| Read the Docs | آینهٔ نسخه‌دار (`/en/`، `/fa/`، `/ar/`) | [https://boron.readthedocs.io/](https://boron.readthedocs.io/) |

مقدار `composer.json` → `support.docs` به GitHub Pages اشاره می‌کند. هر صفحه
از `site_url` در MkDocs برچسب canonical می‌گیرد تا محتوای تکراری با خودش رقابت نکند.

## پیش‌نمایش محلی (قبل از انتشار عمومی)

```bash
python3 -m venv .venv-docs
source .venv-docs/bin/activate
pip install -r docs/requirements.txt
mkdocs serve
```

باز کنید:

- انگلیسی: `http://127.0.0.1:8000/`
- فارسی: `http://127.0.0.1:8000/fa/`
- عربی: `http://127.0.0.1:8000/ar/`

ساخت ایستا:

```bash
mkdocs build
```

شبیه‌سازی ساخت تک‌زبانهٔ RTD:

```bash
READTHEDOCS_LANGUAGE=en mkdocs build -d site-en
READTHEDOCS_LANGUAGE=fa mkdocs build -d site-fa
READTHEDOCS_LANGUAGE=ar mkdocs build -d site-ar
```

## GitHub Pages

گردش‌کار `.github/workflows/docs.yml` با این متغیر می‌سازد:

```bash
SITE_URL=https://hosni.github.io/boron/ mkdocs build
```

و پوشهٔ `site/` را منتشر می‌کند. در تنظیمات مخزن، **Pages** را با منبع
GitHub Actions فعال کنید. چون سایت زیر `/boron/` سرو می‌شود، `SITE_URL` باید
همین مسیر را داشته باشد.

## Read the Docs

انگلیسی، فارسی و عربی پروژه‌های **جدا**ی RTD هستند که به‌عنوان ترجمه لینک می‌شوند:

| زبان | نشانی |
|---|---|
| English | https://boron.readthedocs.io/en/latest/ |
| فارسی | https://boron.readthedocs.io/fa/latest/ |
| العربية | https://boron.readthedocs.io/ar/latest/ |

MkDocs همچنان یک `mkdocs.yml` و فایل‌های پسوندی دارد. روی RTD متغیر
`READTHEDOCS_LANGUAGE` باعث می‌شود فقط همان زبان در ریشه ساخته شود.

### راه‌اندازی یک‌باره

۱. مخزن `hosni/boron` را به‌عنوان پروژهٔ انگلیسی والد وارد کنید (`boron`).
۲. همان مخزن را فارسی وارد کنید (`boron-fa`).
۳. دوباره عربی وارد کنید (`boron-ar`).
۴. در پروژهٔ والد → **Translations** پروژه‌های `boron-fa` و `boron-ar` را لینک کنید.

## چه چیزی ساخته می‌شود؟

| فایل | نقش |
|---|---|
| `.readthedocs.yaml` | سیستم‌عامل، Python، مسیر MkDocs |
| `mkdocs.yml` | ساختار، تم، i18n، ناوبری |
| `docs/requirements.txt` | وابستگی‌های مستندات |
| `docs/**/*.md` | محتوا |
| `docs/overrides/main.html` | SEO، JSON-LD، افزودنی‌های RTD |
| `docs/llms.txt` | خلاصهٔ ماشین‌خوان برای خزندهٔ AI |
