---
title: Boron\\CalendarDate
description: كائن قيمة غير قابل للتغيير لسنة/شهر/يوم في الجلالي أو الهجري أو أي تقويم مسجّل.
---

# Boron\\CalendarDate

ثلاثي سنة/شهر/يوم غير قابل للتغيير في تقويم محدد. يُرجع بواسطة `toJalali()` و`toHijri()` و`toCalendarDate()`.

```php
$jalali->to('hijri');
$jalali->toJulianDayNumber();
$jalali->toCarbon('Asia/Tehran');
$jalali->isLeapYear();
$jalali->getMonthName('fa');
$jalali->format('l j F Y', 'fa', true);
(string) $jalali; // 1403-01-01
```
