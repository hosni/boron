---
title: تقويمات مخصصة
description: >-
  سجّل تقويمات مخصصة أو مدعومة بـ ICU عبر CalendarRegistry واستخدمها بنفس واجهة
  fromCalendar / toCalendarDate.
---

# تقويمات مخصصة

نفّذ [`Boron\Calendars\CalendarInterface`](../api/calendar-drivers.md) أو أعد استخدام
غلاف ICU لأي كلمة مفتاحية في ICU.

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

فضّل المصانع الكسولة (`fn () => new …`). الأسماء المستعارة تحل إلى النسخة نفسها.
