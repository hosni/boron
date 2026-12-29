---
title: Immutability
description: Use Boron\CarbonImmutable for calendar-aware immutable dates. toMutable and toImmutable stay inside Boron and preserve the active calendar.
---

# Immutability

```php run
use Boron\Carbon;
use Boron\CarbonImmutable;

$date = CarbonImmutable::now()->withCalendar('jalali');
$next = $date->addDay(); // new instance; $date unchanged

echo $date->toCalendarDateString(), PHP_EOL;
echo $next->toCalendarDateString(), PHP_EOL;
echo $next->getCalendar()->getName(), PHP_EOL;  // jalali — calendar survives modifications
```

## Conversions never leak plain Carbon

`CarbonInterface` requires `toImmutable(): Carbon\CarbonImmutable` and
`toMutable(): Carbon\Carbon`. Boron narrows both:

```php
Carbon::now()->toImmutable();            // Boron\CarbonImmutable
CarbonImmutable::now()->toMutable();     // Boron\Carbon
```

The active calendar is copied across.

## Serialization

PHP `serialize()` / `unserialize()` persist the active calendar:

```php
$date = Carbon::parse('2024-03-20')->withCalendar('jalali');
$copy = unserialize(serialize($date));

$copy->getCalendar()->getName(); // jalali
```
