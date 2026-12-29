---
title: Converting calendars
description: Convert Gregorian Carbon dates to Jalali/Shamsi or Hijri CalendarDate objects, and convert again between calendars without losing the underlying instant.
---

# Converting

Take any `Boron\Carbon` instant and project it into another calendar. The
underlying timestamp does not change — you get an immutable
[`CalendarDate`](../api/calendar-date) for year/month/day in that system.

```php run
use Boron\Carbon;

$date = Carbon::parse('2024-03-20 15:30', 'Asia/Tehran');

echo $date->toJalali(), PHP_EOL;  // CalendarDate: 1403-01-01
echo $date->toHijri(), PHP_EOL;  // CalendarDate: 1445-09-10
echo $date->toGregorianDate(), PHP_EOL;  // CalendarDate: 2024-03-20
echo $date->julianDayNumber(), PHP_EOL;  // 2460390
```

For Umm al-Qura, use PHP with the `intl` extension enabled:

```php
$date->toCalendarDate('hijri-umalqura');    // any registered calendar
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

::: info
`(string) $jalali` is always `YYYY-MM-DD` in that calendar (Latin digits).
:::

## Try a date in three calendars

Choose an occasion. Run the example to see how `calendarFormat()` localizes weekdays and months.

```php run occasion
use Boron\Calendar;
use Boron\Carbon;

// 🌱 Nowruz
// نوروز
$date = Carbon::fromCalendar(
    calendar: Calendar::Jalali,
    year: 1403,
    month: 1,
    day: 1,
    timezone: 'UTC',
);

$calendars = [Calendar::Jalali, Calendar::Gregorian, Calendar::Hijri];

foreach (['en', 'fa'] as $locale) {
    foreach ($calendars as $calendar) {
        echo $date->calendarFormat('l j F Y', $calendar, $locale, true), PHP_EOL;
    }
    echo PHP_EOL;
}
```

## When to convert

| Situation | Prefer |
|---|---|
| Blade / API response for users | `calendarFormat()` or `toJalali()` |
| Need year/month/day fields | `CalendarDate` properties |
| Persist to the database | Gregorian ISO via Carbon (`toDateString()`, casts) |
