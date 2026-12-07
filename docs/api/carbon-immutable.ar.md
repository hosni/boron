---
title: Boron\\CarbonImmutable
description: صنف Carbon غير قابل للتغيير بنفس واجهة التقويمات المتعددة.
---

# Boron\\CarbonImmutable

```php
namespace Boron;

class CarbonImmutable extends \Carbon\CarbonImmutable implements CarbonInterface
{
    use Concerns\CarbonBridge;
}
```

المقابل غير القابل للتغيير لـ [`Boron\Carbon`](carbon.md). نفس واجهة التقويم؛ كل معدِّل يُرجع نِسخة جديدة.

```php
use Boron\CarbonImmutable;

$date = CarbonImmutable::fromJalali(1403, 1, 1)->withCalendar('jalali');
$next = $date->addDay();
$date->toMutable(); // Boron\Carbon
```
