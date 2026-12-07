---
title: نشر المستندات
description: انشر وثائق بورون باستخدام VitePress على hosni.github.io/boron مع /en/ و/fa/ و/ar/.
---

# نشر المستندات

تُبنى وثائق بورون باستخدام [VitePress](https://vitepress.dev/) (نفس أسلوب
[EdgeTrust](https://hosni.github.io/laravel-edge-trust/)).

| المضيف | الدور | الرابط |
|---|---|---|
| GitHub Pages | الوثائق العامة الأساسية | [https://hosni.github.io/boron/](https://hosni.github.io/boron/) |

| اللغة | المسار |
|---|---|
| English | `/boron/en/` |
| فارسی | `/boron/fa/` |
| العربية | `/boron/ar/` |

الجذر `/boron/` يعيد التوجيه إلى `/boron/en/`.

## المعاينة المحلية

```bash
npm install
npm run docs:dev
```

- الجذر: `http://127.0.0.1:5173/boron/`
- الإنجليزية: `http://127.0.0.1:5173/boron/en/`
- الفارسية: `http://127.0.0.1:5173/boron/fa/`
- العربية: `http://127.0.0.1:5173/boron/ar/`
