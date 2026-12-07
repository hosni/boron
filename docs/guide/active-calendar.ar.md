---
title: التقويم النشط
description: >-
  عيّن تقويمًا نشطًا لكل نِسخة أو للتطبيق بالكامل بحيث تستخدم calendarYear والتنسيق
  وحساب الشهور الجلالي أو الهجري بينما تبقى getters في Carbon ميلادية.
---

# التقويم النشط

يمكن لكل نِسخة أن تحمل تقويمًا نشطًا للأعضاء الواعية بالتقويم. هذا **لا** يغيّر
getters أو منسيقات Carbon.

## لكل نِسخة

```php
use Boron\Carbon;

$date = Carbon::parse('2024-03-20')->withCalendar('jalali');

$date->calendarYear;             // 1403
$date->calendarMonth;            // 1
$date->toCalendarDateString();   // 1403-01-01
$date->year;                     // 2024
$date->format('Y-m-d');          // 2024-03-20
```

`withCalendar(null)` يمسح التجاوز فيتبع الافتراضي العام.

## افتراضي على مستوى التطبيق

```php
Carbon::setDefaultCalendar('jalali');
Carbon::setDefaultCalendarLocale('fa');
```

في Laravel عيّنه مرة في `boot()` لمزوّد الخدمة.

## الخصائص السحرية

| الخاصية | المعنى |
|---|---|
| `calendarYear` | السنة في التقويم النشط |
| `calendarMonth` | الشهر (من ١) |
| `calendarDay` | يوم الشهر |
| `calendarMonthName` | اسم الشهر المحلي |
| `calendarDaysInMonth` | طول الشهر الحالي |
| `calendarDayOfYear` | يوم السنة من ١ |
| `calendarName` | اسم التقويم النشط |
| `calendarDate` | `CalendarDate` للتقويم النشط |
| `julianDay` | رقم اليوم اليولياني المدني |
