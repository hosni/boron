---
title: تقویم‌ها
description: >-
  درایورهای داخلی جلالی، هجری، میلادی و ICU در بورون — از جمله نام‌های مستعار شمسی
  و‌ام‌القری — و نحوهٔ تبدیل از طریق روز ژولیوسی.
---

# تقویم‌ها

بورون درایورهای حسابی (PHP خالص) و ICU (`ext-intl`) دارد. درایور سفارشی را از طریق
[`CalendarRegistry`](../api/calendar-registry.md) ثبت کنید.

## درایورهای داخلی

| نام | نام مستعار | درایور | یادداشت |
|---|---|---|---|
| `gregorian` | `miladi` | حسابی | میلادی پیش‌نگر |
| `jalali` | `persian`, `shamsi` | حسابی | چرخهٔ ۳۳ ساله، هم‌تراز ICU |
| `jalali-astronomical` | `persian-astronomical` | حسابی | جدول نجومی date-object |
| `hijri` | `islamic`, `arabic` | حسابی | اسلامی جدولی (مدنی) |
| `jalali-intl` | — | ICU | نیاز به `ext-intl` |
| `hijri-intl` | — | ICU | اسلامی مدنی ICU |
| `hijri-umalqura` | — | ICU | ام‌القری سعودی |
| `hijri-astronomical` | — | ICU | ICU `islamic` |
| `gregorian-intl` | — | ICU | میلادی ICU (اجباراً پیش‌نگر) |

```php
use Boron\CalendarRegistry;

CalendarRegistry::names();
CalendarRegistry::has('jalali');
CalendarRegistry::get('shamsi');
```

## انتخاب درایور

- **`jalali`** — پیش‌فرض اپ‌های ایرانی؛ در بازهٔ مدرن روزبه‌روز با ICU یکی است.
- **`jalali-astronomical`** — پورت وفادار جدول نجومی date-object؛ حول چند سال کبیسهٔ تاریخی ممکن است یک روز اختلاف داشته باشد.
- **`hijri`** — مدنی جدولی؛ نسبت به تقویم رؤیت ممکن است ±۱ روز فرق کند.
- **`hijri-umalqura`** — برای قواعد رسمی سعودی / مذهبی (نیاز به intl).

## بازهٔ پشتیبانی

سال **۱** هر تقویم به بعد. تاریخ میلادی قبل از ۶۲۲ م. در جلالی/هجری بیان نمی‌شود و
[`UnsupportedCalendarRangeException`](exceptions.md) پرتاب می‌کند.

## نحوهٔ تبدیل

همهٔ تقویم‌ها با **شماره روز ژولیوسی** (JDN مدنی) حرف می‌زنند. تبدیل A → B:

۱. `A.toJulianDayNumber(y, m, d)`
۲. `B.fromJulianDayNumber(jdn)`
