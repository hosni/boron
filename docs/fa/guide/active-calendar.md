---
title: تقویم فعال
description: تقویم فعال را برای هر نمونه یا کل اپ تنظیم کنید تا calendarYear، قالب‌بندی و
---

# تقویم فعال

هر نمونه می‌تواند تقویم فعالی برای اعضای آگاه از تقویم داشته باشد. این کار
getterها و formatterهای Carbon را عوض **نمی‌کند**.

## برای هر نمونه

```php run
use Boron\Carbon;

$date = Carbon::parse('2024-03-20')->withCalendar('jalali');

echo $date->calendarYear, PHP_EOL;  // 1403
echo $date->calendarMonth, PHP_EOL;  // 1
echo $date->toCalendarDateString(), PHP_EOL;  // 1403-01-01
echo $date->year, PHP_EOL;  // 2024
echo $date->format('Y-m-d'), PHP_EOL;  // 2024-03-20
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
