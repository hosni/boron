---
title: تحويل التقويمات
description: >-
  حوّل تواريخ Carbon الميلادية إلى كائنات CalendarDate جلالي/شمسي أو هجري،
  ثم حوّل مجددًا بين التقويمات دون فقدان اللحظة الزمنية.
---

# التحويل

خذ أي لحظة `Boron\Carbon` واعرضها في تقويم آخر. الختم الزمني لا يتغير — تحصل على
[`CalendarDate`](../api/calendar-date.md) غير قابل للتغيير للسنة/الشهر/اليوم.

```php
use Boron\Carbon;

$date = Carbon::parse('2024-03-20 15:30', 'Asia/Tehran');

$date->toJalali();
$date->toHijri();
$date->toGregorianDate();
$date->toCalendarDate('hijri-umalqura');
$date->julianDayNumber();
```

## CalendarDate

`toJalali()` / `toHijri()` / `toCalendarDate()` تُرجع كائن تاريخ فقط.
الوقت والمنطقة الزمنية يبقيان على Carbon.

```php
$jalali = $date->toJalali();

$jalali->year;
$jalali->month;
$jalali->day;
$jalali->isLeapYear();
$jalali->getMonthName('fa');
$jalali->to('hijri');
$jalali->format('l j F Y', 'fa', true);
$jalali->toCarbon('Asia/Tehran');
$jalali->toCarbonImmutable();
```

!!! note
    `(string) $jalali` دائمًا `YYYY-MM-DD` في ذلك التقويم (أرقام لاتينية).

## متى تحوّل؟

| الموقف | فضّل |
|---|---|
| Blade / استجابة API للمستخدمين | `calendarFormat()` أو `toJalali()` |
| تحتاج حقول سنة/شهر/يوم | خصائص `CalendarDate` |
| التخزين في قاعدة البيانات | ISO ميلادي عبر Carbon |
