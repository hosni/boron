---
title: التثبيت
description: >-
  ثبّت boron/carbon عبر Composer لـ PHP ٨٫١+ وCarbon ٣ / Laravel ١١–١٣.
  الامتداد ext-intl يفعّل محركات ICU للجلالي والهجري بما فيها أم القرى.
keywords: تثبيت بورون، composer require boron/carbon، حزمة جلالي لارافيل
---

# التثبيت

```bash
composer require boron/carbon
```

لا يلزم تسجيل مزوّد الخدمة يدويًا في Laravel — تُكتشف الحزمة تلقائيًا وتستدعي
`Date::use(Boron\Carbon::class)`.

## المتطلبات

| المتطلب | القيد |
|---|---|
| PHP | `^8.1` |
| [nesbot/carbon](https://carbon.nesbot.com/) | `^3.0` |
| `ext-intl` | اختياري — يفعّل محركات ICU (`*-intl`، `hijri-umalqura`) |

!!! tip "إصدارات Laravel"
    بورون يحتاج Carbon ٣؛ أي **Laravel ١١ و١٢ و١٣**. الإصدار ١٠ وما دونه يثبّت
    Carbon ٢ ولا يعمل مع هذه الحزمة.

## اختياري: intl

بدون `ext-intl` تعمل المحركات الحسابية (`gregorian`، `jalali`، `hijri`،
`jalali-astronomical`). ثبّت الامتداد عندما تحتاج:

- محركات ICU (`jalali-intl`، `hijri-intl`، `hijri-umalqura`، …)
- أسماء الشهور لأي لغة عبر ICU

تعلن Composer ذلك تحت `suggest`:

```json
"suggest": {
    "ext-intl": "Enables the ICU-backed calendar drivers ..."
}
```

## التحقق

```php
use Boron\Carbon;

echo Carbon::fromJalali(1403, 1, 1)->toDateString(); // 2024-03-20
```

في تطبيق Laravel بعد التثبيت:

```bash
php artisan about
```

يجب أن ترى قسم **Boron** مع الإصدار وصنف التاريخ والتقويمات وحالة ICU.

## التالي

- [بدء سريع](quick-start.md)  
- [تكامل Laravel](laravel/integration.md)
