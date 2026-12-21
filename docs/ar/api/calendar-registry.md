---
title: Boron\\CalendarRegistry
description: سجّل وحل محركات التقويم والأسماء المستعارة والافتراضيات على مستوى العملية.
---

# Boron\\CalendarRegistry

```php
use Boron\CalendarRegistry;

CalendarRegistry::get('jalali');
CalendarRegistry::get('shamsi');
CalendarRegistry::has('hijri-umalqura');
CalendarRegistry::names();
CalendarRegistry::availableNames();
CalendarRegistry::aliases();
CalendarRegistry::canonicalName('shamsi');
CalendarRegistry::get(\Boron\Calendar::Jalali);
CalendarRegistry::register('buddhist', fn () => new \Boron\Calendars\IcuCalendar('buddhist', 'buddhist'), ['thai']);
CalendarRegistry::setDefaultCalendar('jalali');
CalendarRegistry::setDefaultLocale('fa');
```

فضّل `Boron\Carbon::setDefaultCalendar()` من كود التطبيق.
