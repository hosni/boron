---
title: قالب‌بندی
description: تاریخ جلالی و هجری را با calendarFormat، توکن‌های date در PHP، locale و رقم
---

# قالب‌بندی

## calendarFormat()

`calendarFormat()` توکن‌های PHP `date()` را می‌پذیرد. توکن‌های **تاریخ** در تقویم
انتخابی رندر می‌شوند؛ توکن‌های **زمان / timezone** به Carbon سپرده می‌شوند:

```php run
use Boron\Carbon;

$date = Carbon::parse('2024-03-20 14:05')->withCalendar('jalali');

echo $date->calendarFormat('Y/m/d'), PHP_EOL;
echo $date->calendarFormat('j F Y H:i'), PHP_EOL;
echo $date->calendarFormat('j F Y', 'hijri'), PHP_EOL;
echo $date->calendarFormat('l j F Y', locale: 'fa', localizeDigits: true), PHP_EOL;
```

برای رقم فارسی/عربی `localizeDigits: true` بدهید. رقم را دستی `str_replace` نکنید.

## میانبرها

```php
$date->toCalendarDateString();
$date->toCalendarDateTimeString();
```
