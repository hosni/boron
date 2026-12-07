---
title: الحسابات التقويمية
description: >-
  أضف شهورًا وسنوات جلالي أو هجري مع التثبيت على آخر يوم صالح، واستعلم Eloquent
  بحدود شهر تقويمي عبر دوال بورون.
---

# الحسابات

`addMonth()` / `startOfMonth()` في Carbon تعمل على الشهور **الميلادية**. للتقويم
النشط استخدم الدوال الواعية بالتقويم.

```php
use Boron\Carbon;

$date = Carbon::fromJalali(1403, 6, 31);
$date->addCalendarMonths(1);  // 1403-07-30
Carbon::fromJalali(1403, 12, 30)->addCalendarYears(1);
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
