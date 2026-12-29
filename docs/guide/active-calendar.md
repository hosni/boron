---
title: Active calendar
description: Set a per-instance or app-wide active calendar so calendarYear, formatting, and month math use Jalali or Hijri while Carbon getters stay Gregorian.
---

# Active calendar

Each instance can carry an active calendar used by calendar-aware members. It
does **not** change Carbon getters or formatters.

## Per instance

```php run
use Boron\Carbon;

$date = Carbon::parse('2024-03-20')->withCalendar('jalali');

echo $date->getCalendar()->getName(), PHP_EOL;  // jalali
echo $date->calendarYear, PHP_EOL;  // 1403
echo $date->calendarMonth, PHP_EOL;  // 1
echo $date->calendarDay, PHP_EOL;  // 1
echo $date->calendarMonthName, PHP_EOL;  // Farvardin
echo $date->calendarDaysInMonth, PHP_EOL;  // 31
echo $date->calendarDayOfYear, PHP_EOL;  // 1
echo $date->calendarName, PHP_EOL;  // jalali
echo $date->julianDay, PHP_EOL;  // 2460390
echo (string) $date->calendarDate, PHP_EOL;  // CalendarDate instance

echo $date->toCalendarDateString(), PHP_EOL;  // 1403-01-01
echo $date->toCalendarDateTimeString(), PHP_EOL;  // 1403-01-01 00:00:00

// Carbon getters stay Gregorian
echo $date->year, PHP_EOL;  // 2024
echo $date->format('Y-m-d'), PHP_EOL;  // 2024-03-20
```

`withCalendar(null)` clears the override so the instance follows the global
default again.

## App-wide default

Shared by `Boron\Carbon` and `Boron\CarbonImmutable`:

```php
Carbon::setDefaultCalendar('jalali');
Carbon::setDefaultCalendarLocale('fa');

Carbon::now()->toCalendarDateString(); // e.g. 1405-05-19
```

In Laravel, set this once in a service provider `boot()` method.

## Magic properties

| Property | Meaning |
|---|---|
| `calendarYear` | Year in the active calendar |
| `calendarMonth` | Month (1-based) |
| `calendarDay` | Day of month |
| `calendarMonthName` | Localized month name (default locale) |
| `calendarDaysInMonth` | Length of the current calendar month |
| `calendarDayOfYear` | 1-based day of year |
| `calendarName` | Active calendar name |
| `calendarDate` | `CalendarDate` for the active calendar |
| `julianDay` | Civil Julian Day Number |
