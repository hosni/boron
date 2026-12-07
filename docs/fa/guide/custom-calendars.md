---
title: تقویم‌های سفارشی
description: تقویم سفارشی یا مبتنی بر ICU را با CalendarRegistry ثبت کنید و با همان API
---

# تقویم‌های سفارشی

[`Boron\Calendars\CalendarInterface`](../api/calendar-drivers) را پیاده کنید یا
از غلاف ICU برای هر کلیدواژهٔ ICU استفاده کنید.

```php
use Boron\CalendarRegistry;
use Boron\Calendars\IcuCalendar;
use Boron\Carbon;

CalendarRegistry::register(
    'buddhist',
    fn () => new IcuCalendar('buddhist', 'buddhist'),
    aliases: ['thai'],
);

Carbon::now()->toCalendarDate('buddhist');
Carbon::fromCalendar('thai', 2567, 1, 1);
```

factory تنبل (`fn () => new …`) را ترجیح دهید. نام مستعار به همان نمونه resolve می‌شود.
