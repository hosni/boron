---
title: محاسبات تقویمی
description: ماه و سال جلالی یا هجری را با محدودسازی به آخرین روز معتبر جمع کنید و با مرز
---

# محاسبات

`addMonth()` / `startOfMonth()` کربن روی ماه **میلادی** کار می‌کنند. برای تقویم
فعال از متدهای آگاه از تقویم استفاده کنید.

```php run
use Boron\Carbon;

$date = Carbon::fromJalali(1403, 6, 31);
echo $date->addCalendarMonths(1)->toCalendarDateString(), PHP_EOL;  // 1403-07-30
echo Carbon::fromJalali(1403, 12, 30)->addCalendarYears(1)->toCalendarDateString(), PHP_EOL;
```

### مرزها

```php
$date = Carbon::parse('2024-09-15 12:00:00')->withCalendar('jalali');
$date->copy()->startOfCalendarMonth();
$date->copy()->endOfCalendarMonth();
$date->copy()->startOfCalendarYear();
$date->copy()->endOfCalendarYear();
```

روز/ساعت را با Carbon نگه دارید: `addDays()`، `diffInDays()`، `diffForHumans()`.

### کوئری ماه تقویمی

```php
$from = Carbon::fromJalali(1403, 6, 1)->startOfDay();
$to = $from->copy()->endOfCalendarMonth();
Post::whereBetween('published_at', [$from, $to])->get();
```
