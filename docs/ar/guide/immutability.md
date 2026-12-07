---
title: عدم القابلية للتغيير
description: استخدم Boron\\CarbonImmutable لتواريخ تقويمية غير قابلة للتغيير. toMutable و
---

# عدم القابلية للتغيير

```php
use Boron\Carbon;
use Boron\CarbonImmutable;

$date = CarbonImmutable::now()->withCalendar('jalali');
$next = $date->addDay();
$next->getCalendar()->getName(); // jalali
```

```php
Carbon::now()->toImmutable();            // Boron\CarbonImmutable
CarbonImmutable::now()->toMutable();     // Boron\Carbon
```

التسلسل عبر `serialize()` / `unserialize()` يحفظ التقويم النشط.
