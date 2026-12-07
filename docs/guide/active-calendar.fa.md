---
title: تقویم فعال
description: >-
  تقویم فعال را برای هر نمونه یا کل اپ تنظیم کنید تا calendarYear، قالب‌بندی و
  محاسبهٔ ماه جلالی یا هجری باشد و getterهای Carbon میلادی بمانند.
---

# تقویم فعال

هر نمونه می‌تواند تقویم فعالی برای اعضای آگاه از تقویم داشته باشد. این کار
getterها و formatterهای Carbon را عوض **نمی‌کند**.

## برای هر نمونه

```php
use Boron\Carbon;

$date = Carbon::parse('2024-03-20')->withCalendar('jalali');

$date->calendarYear;             // 1403
$date->calendarMonth;            // 1
$date->toCalendarDateString();   // 1403-01-01
$date->year;                     // 2024
$date->format('Y-m-d');          // 2024-03-20
```

`withCalendar(null)` override را پاک می‌کند تا دوباره از پیش‌فرض سراسری پیروی کند.

## پیش‌فرض سراسری

```php
Carbon::setDefaultCalendar('jalali');
Carbon::setDefaultCalendarLocale('fa');
```

در لاراول یک‌بار در `boot()` سرویس‌پرووایدر تنظیم کنید.

## ویژگی‌های جادویی

| ویژگی | معنا |
|---|---|
| `calendarYear` | سال در تقویم فعال |
| `calendarMonth` | ماه (از ۱) |
| `calendarDay` | روز ماه |
| `calendarMonthName` | نام ماه محلی |
| `calendarDaysInMonth` | طول ماه جاری |
| `calendarDayOfYear` | روز سال از ۱ |
| `calendarName` | نام تقویم فعال |
| `calendarDate` | `CalendarDate` تقویم فعال |
| `julianDay` | شماره روز ژولیوسی مدنی |
