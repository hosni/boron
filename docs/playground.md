---
title: Boron Playground
aside: false
---

# Boron Playground

The playground opens on a nearby occasion for today's date. Choose another occasion, or share the current example with Copy link. Edit the PHP and run it in your browser. The first run downloads PHP and Boron.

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

Try [parsing Persian digits](./guide/creating) or [adding calendar months](./guide/arithmetic). This playground uses UTC and runs without Laravel or `intl`.
