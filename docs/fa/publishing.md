---
title: انتشار مستندات
description: انتشار همان مستندات VitePress روی hosni.github.io/boron و boron.readthedocs.io با slug یکسان صفحات.
---

# انتشار مستندات

یک پروژهٔ VitePress **تنها منبع مستندات** است و در هر دو جا منتشر می‌شود:

| میزبان | نقش | نمونه |
|---|---|---|
| [GitHub Pages](https://hosni.github.io/boron/) | نشانی اصلی / برند شخصی | `https://hosni.github.io/boron/fa/mental-model` |
| [Read the Docs](https://boron.readthedocs.io/) | آینهٔ نسخه‌دار | `https://boron.readthedocs.io/en/latest/fa/mental-model` |

نام صفحات یکی است (`fa/mental-model` و …). RTD پیشوند `/<زبان>/<نسخه>/` می‌گذارد؛
GitHub Pages پایهٔ `/boron/` را دارد.

## پیش‌نمایش محلی

```bash
npm install
npm run docs:dev
```

- `http://127.0.0.1:5173/boron/en/`
- `http://127.0.0.1:5173/boron/fa/`
- `http://127.0.0.1:5173/boron/ar/`
