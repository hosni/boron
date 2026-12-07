---
title: Quick start
description: >-
  Convert Gregorian to Jalali or Hijri, parse Persian digits, format localized
  dates, and use Boron with Laravel now() and Eloquent in minutes.
keywords: Jalali Carbon quick start, convert to Shamsi PHP, Hijri Laravel example
---

# Quick start

## Convert, create, format

```php
use Boron\Carbon;

// Gregorian → Jalali / Hijri
$date = Carbon::parse('2024-03-20 15:30', 'Asia/Tehran');
$date->toJalali();   // CalendarDate 1403-01-01
$date->toHijri();    // CalendarDate 1445-09-10

// Create from a calendar date
Carbon::fromJalali(1403, 1, 1);                 // 2024-03-20 00:00
Carbon::parseFromCalendar('jalali', '۱۴۰۳/۰۱/۰۱'); // Persian digits OK

// Format for display
$date->calendarFormat('j F Y', 'jalali', 'fa', true);
// ۱ فروردین ۱۴۰۳

// Calendar-aware month math (clamps to last valid day)
Carbon::fromJalali(1403, 6, 31)->addCalendarMonths(1);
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

See [Laravel integration](laravel/integration.md) for casts, defaults, PHPStan,
and Boost.

## What to read next

1. [Mental model](mental-model.md) — store Gregorian, convert at the edge  
2. [Converting](guide/converting.md) — `CalendarDate` value objects  
3. [Creating & parsing](guide/creating.md) — forms and Persian digits  
4. [Formatting](guide/formatting.md) — `calendarFormat` tokens
