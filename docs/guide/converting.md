---
title: Converting calendars
description: >-
  Convert Gregorian Carbon dates to Jalali/Shamsi or Hijri CalendarDate objects,
  and convert again between calendars without losing the underlying instant.
keywords: convert Gregorian to Jalali PHP, toJalali Carbon, Hijri CalendarDate
---

# Converting

Take any `Boron\Carbon` instant and project it into another calendar. The
underlying timestamp does not change — you get an immutable
[`CalendarDate`](../api/calendar-date.md) for year/month/day in that system.

```php
use Boron\Carbon;

$date = Carbon::parse('2024-03-20 15:30', 'Asia/Tehran');

$date->toJalali();                          // CalendarDate: 1403-01-01
$date->toHijri();                           // CalendarDate: 1445-09-10
$date->toGregorianDate();                   // CalendarDate: 2024-03-20
$date->toCalendarDate('hijri-umalqura');    // any registered calendar
$date->julianDayNumber();                   // 2460390
```

## CalendarDate

`toJalali()` / `toHijri()` / `toCalendarDate()` return a date-only value object.
Time and timezone stay on the Carbon instance.

```php
$jalali = $date->toJalali();

$jalali->year;                              // 1403
$jalali->month;                             // 1
$jalali->day;                               // 1
$jalali->isLeapYear();                      // true
$jalali->getMonthName('fa');                // فروردین
$jalali->to('hijri');                       // convert again
$jalali->format('l j F Y', 'fa', true);     // چهارشنبه ۱ فروردین ۱۴۰۳
$jalali->toCarbon('Asia/Tehran');           // Boron\Carbon at midnight
$jalali->toCarbonImmutable();               // Boron\CarbonImmutable
```

!!! note
    `(string) $jalali` is always `YYYY-MM-DD` in that calendar (Latin digits).

## When to convert

| Situation | Prefer |
|---|---|
| Blade / API response for users | `calendarFormat()` or `toJalali()` |
| Need year/month/day fields | `CalendarDate` properties |
| Persist to the database | Gregorian ISO via Carbon (`toDateString()`, casts) |
