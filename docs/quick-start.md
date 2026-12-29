---
title: Quick start
description: Convert Gregorian to Jalali or Hijri, parse Persian digits, format localized dates, and use Boron with Laravel now() and Eloquent in minutes.
---

# Quick start

## Convert, create, format

```php run
use Boron\Carbon;

// Gregorian → Jalali / Hijri
$date = Carbon::parse('2024-03-20 15:30', 'Asia/Tehran');
echo $date->toJalali(), PHP_EOL;  // CalendarDate 1403-01-01
echo $date->toHijri(), PHP_EOL;  // CalendarDate 1445-09-10

// Create from a calendar date
echo Carbon::fromJalali(1403, 1, 1)->toDateTimeString(), PHP_EOL;  // 2024-03-20 00:00
echo Carbon::parseFromCalendar('jalali', '۱۴۰۳/۰۱/۰۱')->toDateTimeString(), PHP_EOL;  // Persian digits OK

// Format for display
echo $date->calendarFormat('j F Y', 'jalali', 'fa', true), PHP_EOL;
// ۱ فروردین ۱۴۰۳

// Calendar-aware month math (clamps to last valid day)
echo Carbon::fromJalali(1403, 6, 31)->addCalendarMonths(1)->toCalendarDateString(), PHP_EOL;
// 1403-07-30
```

## In Laravel

After `composer require boron/carbon`, the service provider auto-registers and
calls `Date::use(Boron\Carbon::class)`:

```php
now()->toJalali();
$user->created_at->calendarFormat('Y/m/d', 'jalali');
```

Typical Blade / form patterns:

```php
{{ $post->published_at->calendarFormat('j F Y', 'jalali', 'fa', true) }}

$post->published_at = Carbon::parseFromCalendar(
    'jalali',
    $request->input('published_at'),
);
```

See [Laravel integration](laravel/integration) for casts, defaults, PHPStan,
and Boost.

## What to read next

1. [Mental model](mental-model) — store Gregorian, convert at the edge  
2. [Converting](guide/converting) — `CalendarDate` value objects  
3. [Creating & parsing](guide/creating) — forms and Persian digits  
4. [Formatting](guide/formatting) — `calendarFormat` tokens
