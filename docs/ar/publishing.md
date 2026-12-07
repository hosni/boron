---
title: نشر المستندات
description: نشر وثائق Boron على GitHub Pages وRead the Docs على /en/latest و/fa/latest و/ar/latest.
---

# نشر المستندات

| المضيف | الإنجليزية | الفارسية | العربية |
|---|---|---|---|
| [GitHub Pages](https://hosni.github.io/boron/) | `/boron/` | `/boron/fa/` | `/boron/ar/` |
| [Read the Docs](https://boron.readthedocs.io/) | `/en/latest/` | `/fa/latest/` | `/ar/latest/` |

للحصول على `/fa/latest/` و`/ar/latest/` أنشئ **مشروع RTD لكل لغة** واربط مشروعي
الفارسية والعربية كترجمات للمشروع الأب (الإنجليزية). التفاصيل في
[صفحة Publishing الإنجليزية](https://hosni.github.io/boron/publishing).

## المعاينة المحلية

```bash
npm install
npm run docs:dev
```

- الإنجليزية: `http://127.0.0.1:5173/boron/`
- الفارسية: `http://127.0.0.1:5173/boron/fa/`
- العربية: `http://127.0.0.1:5173/boron/ar/`
