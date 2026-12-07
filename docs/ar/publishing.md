---
title: نشر المستندات
description: انشر نفس وثائق VitePress على hosni.github.io/boron وboron.readthedocs.io بأسماء صفحات متطابقة.
---

# نشر المستندات

مشروع VitePress واحد هو **مصدر الوثائق الوحيد**، ويُنشر في المكانين:

| المضيف | الدور | مثال |
|---|---|---|
| [GitHub Pages](https://hosni.github.io/boron/) | العنوان الأساسي / العلامة الشخصية | `https://hosni.github.io/boron/ar/mental-model` |
| [Read the Docs](https://boron.readthedocs.io/) | مرآة بإصدارات | `https://boron.readthedocs.io/en/latest/ar/mental-model` |

أسماء الصفحات واحدة (`ar/mental-model` …). يضيف RTD البادئة `/<لغة>/<إصدار>/`.

## المعاينة المحلية

```bash
npm install
npm run docs:dev
```

- `http://127.0.0.1:5173/boron/en/`
- `http://127.0.0.1:5173/boron/fa/`
- `http://127.0.0.1:5173/boron/ar/`
