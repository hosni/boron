---
title: انتشار مستندات
description: انتشار مستندات بورون روی GitHub Pages و Read the Docs با نشانی‌های /en/latest و /fa/latest.
---

# انتشار مستندات

| میزبان | انگلیسی | فارسی | عربی |
|---|---|---|---|
| [GitHub Pages](https://hosni.github.io/boron/) | `/boron/` | `/boron/fa/` | `/boron/ar/` |
| [Read the Docs](https://boron.readthedocs.io/) | `/en/latest/` | `/fa/latest/` | `/ar/latest/` |

برای `/fa/latest/` باید در RTD **یک پروژه به ازای هر زبان** بسازید و پروژه‌های
فارسی و عربی را به‌عنوان Translation به پروژهٔ اصلی (انگلیسی) وصل کنید.
جزئیات در [نسخهٔ انگلیسی Publishing](https://hosni.github.io/boron/publishing).

## پیش‌نمایش محلی

```bash
npm install
npm run docs:dev
```

- انگلیسی: `http://127.0.0.1:5173/boron/`
- فارسی: `http://127.0.0.1:5173/boron/fa/`
- عربی: `http://127.0.0.1:5173/boron/ar/`
