---
title: نشر المستندات
description: نشر وثائق Boron على GitHub Pages، والمعاينة المحلية، وإنشاء الفهارس القابلة للقراءة آليًا.
---

# نشر المستندات

التوثيق العام منشور على [GitHub Pages](https://hosni.github.io/boron/ar/).
شجرة VitePress واحدة هي المصدر الوحيد للغات الثلاث.

| اللغة | التوثيق | المختبر |
|---|---|---|
| العربية | [`/boron/ar/`](https://hosni.github.io/boron/ar/) | [`/boron/ar/playground.html`](https://hosni.github.io/boron/ar/playground.html) |
| English | [`/boron/`](https://hosni.github.io/boron/) | [`/boron/playground.html`](https://hosni.github.io/boron/playground.html) |
| فارسی | [`/boron/fa/`](https://hosni.github.io/boron/fa/) | [`/boron/fa/playground.html`](https://hosni.github.io/boron/fa/playground.html) |

## المعاينة المحلية

يتطلب البناء Node.js 24 وPHP 8.2 أو أحدث وComposer 2. أعد تشغيل المعاينة بعد تعديل ملفات PHP. استخدم `php run` لتعريف مثال قابل للتشغيل و`echo` لعرض النتيجة.

```bash
npm install
npm run docs:dev
```

- العربية: `http://127.0.0.1:5173/boron/ar/`
- الإنجليزية: `http://127.0.0.1:5173/boron/`
- الفارسية: `http://127.0.0.1:5173/boron/fa/`

## GitHub Pages

التوثيق العام منشور على GitHub Pages. تفاصيل البناء والنشر في
[صفحة Publishing الإنجليزية](https://hosni.github.io/boron/publishing.html).

<details>
<summary>مرآة Read the Docs</summary>

يمكن نشر شجرة VitePress نفسها أيضًا على Read the Docs كمرآة ذات إصدارات:

| اللغة | الرابط |
|---|---|
| العربية | [`/ar/latest/`](https://boron.readthedocs.io/ar/latest/) |
| English | [`/en/latest/`](https://boron.readthedocs.io/en/latest/) |
| فارسی | [`/fa/latest/`](https://boron.readthedocs.io/fa/latest/) |

للحصول على `/fa/latest/` و`/ar/latest/` أنشئ **مشروع RTD لكل لغة** واربط مشروعي
الفارسية والعربية كترجمات للمشروع الأب الإنجليزي. التفاصيل في القسم المطوي من
[صفحة Publishing الإنجليزية](https://hosni.github.io/boron/publishing.html).

على Read the Docs، يُنشر الفهرس تحت مسار الإصدار لكل لغة، مثل `/ar/latest/llms.txt`.

</details>

## نسخة التوثيق القابلة للقراءة آليًا

ينشئ بناء الإنتاج ملف الفهرس `llms.txt` وملف التوثيق الكامل `llms-full.txt` ونسخة Markdown لكل صفحة من ملفات التوثيق المصدرية. يتّبع الفهرس أقسام القائمة الجانبية بلغتها.
على GitHub Pages، يظهر الفهرس العربي في المسار `/boron/ar/llms.txt`.
ترتبط كل صفحة HTML بنسخة Markdown وبفهرس لغتها.
