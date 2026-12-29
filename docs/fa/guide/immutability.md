---
title: تغییرناپذیری
description: از Boron\CarbonImmutable برای تاریخ تقویمی تغییرناپذیر استفاده کنید.
---

# تغییرناپذیری

```php run
use Boron\Carbon;
use Boron\CarbonImmutable;

$date = CarbonImmutable::now()->withCalendar('jalali');
$next = $date->addDay();
echo $date->toCalendarDateString(), PHP_EOL;
echo $next->toCalendarDateString(), PHP_EOL;
echo $next->getCalendar()->getName(), PHP_EOL;  // jalali
```

```php
Carbon::now()->toImmutable();            // Boron\CarbonImmutable
CarbonImmutable::now()->toMutable();     // Boron\Carbon
```

`serialize()` / `unserialize()` تقویم فعال را نگه می‌دارند.
