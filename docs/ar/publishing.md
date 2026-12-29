---
title: المستندات
description: معاينة وثائق Boron ونشرها، وإضافة أمثلة قابلة للتشغيل أو أمثلة مناسبات.
---

# المستندات

التوثيق العام منشور على [GitHub Pages](https://hosni.github.io/boron/ar/).
شجرة VitePress واحدة هي المصدر الوحيد للغات الثلاث.

| اللغة | التوثيق | المختبر |
|---|---|---|
| العربية | [`/boron/ar/`](https://hosni.github.io/boron/ar/) | [`/boron/ar/playground.html`](https://hosni.github.io/boron/ar/playground.html) |
| English | [`/boron/`](https://hosni.github.io/boron/) | [`/boron/playground.html`](https://hosni.github.io/boron/playground.html) |
| فارسی | [`/boron/fa/`](https://hosni.github.io/boron/fa/) | [`/boron/fa/playground.html`](https://hosni.github.io/boron/fa/playground.html) |

## المعاينة المحلية

يتطلب البناء Node.js 24 وPHP 8.2 أو أحدث وComposer 2. أعد تشغيل المعاينة بعد تعديل ملفات PHP. بعد البناء شغّل `npm run docs:test` مع تثبيت Chrome.

```bash
npm install
npm run docs:dev
```

- العربية: `http://127.0.0.1:5173/boron/ar/`
- الإنجليزية: `http://127.0.0.1:5173/boron/`
- الفارسية: `http://127.0.0.1:5173/boron/fa/`

## إضافة أمثلة

هناك نوعان من الأمثلة القابلة للتشغيل.

### مثال PHP ثابت

ضع `php run` في بداية سياج الكود واعرض النتيجة بـ `echo`. تعرض الصفحة محررًا مع التشغيل والإيقاف وإعادة الضبط والنسخ. يُنزَّل PHP وBoron عند التشغيل الأول.

````md
```php run
use Boron\Carbon;

echo Carbon::now()->toDateTimeString(), PHP_EOL;
```
````

استخدم هذا لمقطع يجب أن يبقى كما هو في كل زيارة.

### مثال مناسبة

ضع `php run occasion` في بداية السياج. يعرض المختبر عندها منتقي المناسبات ويستبدل المحرر بالمثال المولَّد للمناسبة المختارة. أبق داخل السياج مثال PHP صالحًا. قارئ Markdown الخام وأول عرض للصفحة يستخدمان هذا المثال الاحتياطي.

````md
```php run occasion
use Boron\Calendar;
use Boron\Carbon;

$date = Carbon::fromJalali(1403, 1, 1, timezone: 'UTC');
echo $date->toDateString(), PHP_EOL;
```
````

يعمل السياج نفسه في أي صفحة توثيق، بالإنجليزية أو الفارسية أو العربية.

### إضافة مناسبة

أمثلة المناسبات تأتي من الفهرس، لا من المثال الاحتياطي داخل Markdown.

1. أضف كائنًا إلى ملف JSON في `docs/.vitepress/playground/occasions/`، أو أنشئ ملف `*.json` جديدًا يحتوي مصفوفة من هذه الكائنات.
2. امنحه `id` ثابتًا و`emoji` وتقويم المصدر و`name` و`description` باللغات الثلاث.
3. اختر قاعدة تاريخ واحدة، مثل `month` مع `day`، أو `dayOfYear`، أو `lastWeekday`، أو `nthWeekday`، أو `year` تاريخي، أو `monthly` لآخر يوم من كل شهر هجري.
4. أضف مولّدًا مطابقًا في `docs/.vitepress/playground/examples.ts`. يجب أن يحسب PHP التاريخ بـ Boron أو Carbon، لا أن يلصق نتيجة محسوبة مسبقًا.
5. أعد بناء جدول التواريخ وشغّل اختبارات التوثيق.

```json
{
  "id": "nowruz",
  "calendar": "jalali",
  "month": 1,
  "day": 1,
  "emoji": "🌱",
  "name": { "en": "Nowruz", "fa": "نوروز", "ar": "النوروز" },
  "description": {
    "en": "A new year begins with spring in the Persian calendar.",
    "fa": "سال نو با بهار در تقویم ایرانی آغاز می‌شود.",
    "ar": "تبدأ سنة جديدة مع الربيع في التقويم الفارسي."
  }
}
```

```ts
nowruz: (_event, year) => `$date = Carbon::fromJalali(
    year: ${year},
    month: 1,
    day: 1,
    timezone: 'UTC',
);

echo $date->toDateString(), PHP_EOL;`,
```

```bash
php docs/.vitepress/playground/build-occasions.php
npm run docs:build
npm run docs:test
```

الحقل `year` يخفي منتقي السنة ويثبّت المثال على التاريخ الأصلي. يظهر يوم الكبيسة فقط في السنوات التي تحتويه. `quiet: true` يُبعد المثال المتكرر عن الاقتراحات القريبة عندما تكون مناسبة أخرى قريبة أصلًا. يجب أن تبقى الذكرى بنبرة تأبين وأن يُخفى منتقي السنة.

يسرد ملف `docs/.vitepress/playground/occasions/README.md` كل قواعد التاريخ.

## GitHub Pages

التوثيق العام منشور على GitHub Pages. تفاصيل البناء والنشر في
[صفحة Docs الإنجليزية](https://hosni.github.io/boron/publishing.html).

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
[صفحة Docs الإنجليزية](https://hosni.github.io/boron/publishing.html).

على Read the Docs، يُنشر الفهرس تحت مسار الإصدار لكل لغة، مثل `/ar/latest/llms.txt`.

</details>

## نسخة التوثيق القابلة للقراءة آليًا

ينشئ بناء الإنتاج ملف الفهرس `llms.txt` وملف التوثيق الكامل `llms-full.txt` ونسخة Markdown لكل صفحة من ملفات التوثيق المصدرية. يتّبع الفهرس أقسام القائمة الجانبية بلغتها.
على GitHub Pages، يظهر الفهرس العربي في المسار `/boron/ar/llms.txt`.
ترتبط كل صفحة HTML بنسخة Markdown وبفهرس لغتها.
