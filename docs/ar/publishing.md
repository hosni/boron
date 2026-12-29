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
[صفحة Publishing الإنجليزية](https://hosni.github.io/boron/publishing.html).

## المعاينة المحلية

يتطلب البناء Node.js 24 وPHP 8.2 أو أحدث وComposer 2. أعد تشغيل المعاينة بعد تعديل ملفات PHP. استخدم `php run` لتعريف مثال قابل للتشغيل و`echo` لعرض النتيجة.

```bash
npm install
npm run docs:dev
```

- الإنجليزية: `http://127.0.0.1:5173/boron/`
- الفارسية: `http://127.0.0.1:5173/boron/fa/`
- العربية: `http://127.0.0.1:5173/boron/ar/`

## نسخة التوثيق القابلة للقراءة آليًا

ينشئ بناء الإنتاج ملف الفهرس `llms.txt` وملف التوثيق الكامل `llms-full.txt` ونسخة Markdown لكل صفحة من ملفات التوثيق المصدرية. يتّبع الفهرس أقسام القائمة الجانبية بلغتها.
على GitHub Pages، يظهر الفهرس العربي في المسار `/boron/ar/llms.txt`. على Read the Docs، يُنشر الفهرس تحت مسار الإصدار لكل لغة، مثل `/ar/latest/llms.txt`.
ترتبط كل صفحة HTML بنسخة Markdown وبفهرس لغتها.
