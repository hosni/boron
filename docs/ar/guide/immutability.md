---
title: عدم القابلية للتغيير
description: استخدم Boron\\CarbonImmutable لتواريخ تقويمية غير قابلة للتغيير. toMutable و
---

# عدم القابلية للتغيير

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

التسلسل عبر `serialize()` / `unserialize()` يحفظ التقويم النشط.
