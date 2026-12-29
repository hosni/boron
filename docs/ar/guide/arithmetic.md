---
title: الحسابات التقويمية
description: أضف شهورًا وسنوات جلالي أو هجري مع التثبيت على آخر يوم صالح، واستعلم Eloquent
---

# الحسابات

`addMonth()` / `startOfMonth()` في Carbon تعمل على الشهور **الميلادية**. للتقويم
النشط استخدم الدوال الواعية بالتقويم.

```php run
use Boron\Carbon;

$date = Carbon::fromJalali(1403, 6, 31);
echo $date->addCalendarMonths(1)->toCalendarDateString(), PHP_EOL;  // 1403-07-30
echo Carbon::fromJalali(1403, 12, 30)->addCalendarYears(1)->toCalendarDateString(), PHP_EOL;
```

### الحدود

```php
$date = Carbon::parse('2024-09-15 12:00:00')->withCalendar('jalali');
$date->copy()->startOfCalendarMonth();
$date->copy()->endOfCalendarMonth();
$date->copy()->startOfCalendarYear();
$date->copy()->endOfCalendarYear();
```

حساب الأيام/الساعات يبقى عبر Carbon: `addDays()`، `diffInDays()`، `diffForHumans()`.

### استعلام بشهر تقويمي

```php
$from = Carbon::fromJalali(1403, 6, 1)->startOfDay();
$to = $from->copy()->endOfCalendarMonth();
Post::whereBetween('published_at', [$from, $to])->get();
```
