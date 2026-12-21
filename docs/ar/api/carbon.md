---
title: Boron\\Carbon
description: صنف Carbon قابل للتغيير بديل مباشر مع مساعدات التقويم الجلالي والهجري والميلادي.
---

# Boron\\Carbon

```php
namespace Boron;

class Carbon extends \Carbon\Carbon implements CarbonInterface
{
    use Concerns\CarbonBridge;
}
```

صنف فرعي حقيقي من `Carbon\Carbon`. استخدمه في Laravel (`Date::use`) وحيثما يُلمَّح النوع إلى `Carbon\Carbon`.

```php
use Boron\Carbon;

Carbon::fromJalali(1403, 1, 1);
Carbon::fromHijri(1445, 9, 10);
Carbon::parseFromCalendar('jalali', '1403/01/01');
Carbon::createFromCalendarFormat(\Boron\Calendar::Jalali, 'd/m/Y', '01/01/1403');

$date = Carbon::now()->withCalendar('jalali');
$date->toJalali();
$date->calendarFormat('j F Y', locale: 'fa', localizeDigits: true);
$date->addCalendarMonths(1);
```

```php
Carbon::setDefaultCalendar('jalali');
Carbon::setDefaultCalendarLocale('fa');
```

واجهة Carbon دون تغيير: `parse` و`now` و`addDays` و`diffForHumans` و`setTestNow`…
