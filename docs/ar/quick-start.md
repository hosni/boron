---
title: بدء سريع
description: حوّل الميلادي إلى جلالي أو هجري، حلّل الأرقام الفارسية، نسّق التواريخ محليًا، واستخدم بورون مع now() وEloquent في دقائق.
---

# بدء سريع

## التحويل والإنشاء والتنسيق

```php run
use Boron\Carbon;

$date = Carbon::parse('2024-03-20 15:30', 'Asia/Tehran');
echo $date->toJalali(), PHP_EOL;  // CalendarDate 1403-01-01
echo $date->toHijri(), PHP_EOL;  // CalendarDate 1445-09-10

echo Carbon::fromJalali(1403, 1, 1)->toDateTimeString(), PHP_EOL;
echo Carbon::parseFromCalendar('jalali', '۱۴۰۳/۰۱/۰۱')->toDateTimeString(), PHP_EOL;

echo $date->calendarFormat('j F Y', 'jalali', 'fa', true), PHP_EOL;
echo Carbon::fromJalali(1403, 6, 31)->addCalendarMonths(1)->toCalendarDateString(), PHP_EOL;
```

## في Laravel

بعد `composer require boron/carbon` يسجّل المزوّد تلقائيًا ويستدعي
`Date::use(Boron\Carbon::class)`:

```php
now()->toJalali();
$user->created_at->calendarFormat('Y/m/d', 'jalali');
```

انظر [تكامل Laravel](laravel/integration).

## اقرأ بعد ذلك

1. [الفهم الذهني](mental-model)  
2. [التحويل](guide/converting)  
3. [الإنشاء والتحليل](guide/creating)  
4. [التنسيق](guide/formatting)
