---
title: Boron\CalendarRegistry
---

# Boron\\CalendarRegistry

Central registry for calendar drivers, aliases, and process-wide defaults.

```php
use Boron\CalendarRegistry;
use Boron\Calendars\IcuCalendar;

CalendarRegistry::get('jalali');
CalendarRegistry::get('shamsi');          // alias
CalendarRegistry::has('hijri-umalqura');
CalendarRegistry::names();
CalendarRegistry::availableNames();
CalendarRegistry::aliases();
CalendarRegistry::canonicalName('shamsi');
CalendarRegistry::get(\Boron\Calendar::Jalali);
CalendarRegistry::resolve('jalali');      // string|UnitEnum|CalendarInterface → driver
CalendarRegistry::gregorian();            // GregorianCalendar singleton helper

CalendarRegistry::register(
    'buddhist',
    fn () => new IcuCalendar('buddhist', 'buddhist'),
    ['thai'],
);

CalendarRegistry::setDefaultCalendar('jalali');
CalendarRegistry::getDefaultCalendar();
CalendarRegistry::setDefaultLocale('fa');
CalendarRegistry::getDefaultLocale();
```

::: info
Prefer `Boron\Carbon::setDefaultCalendar()` / `setDefaultCalendarLocale()`
from application code - they delegate here and keep the public API on the
date classes.
:::
