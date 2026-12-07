---
title: التنسيق
description: >-
  نسّق تواريخ الجلالي والهجري عبر calendarFormat برموز date في PHP واللغات
  والأرقام الفارسية/العربية الاختيارية.
---

# التنسيق

## calendarFormat()

تقبل `calendarFormat()` رموز PHP `date()`. رموز **التاريخ** تُعرض في التقويم
المختار؛ رموز **الوقت/المنطقة** تُفوَّض إلى Carbon:

```php
use Boron\Carbon;

$date = Carbon::parse('2024-03-20 14:05')->withCalendar('jalali');

$date->calendarFormat('Y/m/d');
$date->calendarFormat('j F Y H:i');
$date->calendarFormat('j F Y', 'hijri');
$date->calendarFormat('l j F Y', locale: 'fa', localizeDigits: true);
```

مرّر `localizeDigits: true` للأرقام الفارسية/العربية. لا تستبدل الأرقام يدويًا.

## اختصارات

```php
$date->toCalendarDateString();
$date->toCalendarDateTimeString();
```
