---
title: تغییرناپذیری
description: از Boron\CarbonImmutable برای تاریخ تقویمی تغییرناپذیر استفاده کنید.
---

# تغییرناپذیری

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

`serialize()` / `unserialize()` تقویم فعال را نگه می‌دارند.
