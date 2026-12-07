---
title: تبدیل تقویم‌ها
description: >-
  تاریخ میلادی Carbon را به CalendarDate جلالی/شمسی یا هجری تبدیل کنید و دوباره
  بین تقویم‌ها جابه‌جا شوید بدون از دست دادن لحظه.
---

# تبدیل

هر لحظهٔ `Boron\Carbon` را به تقویم دیگر تصویر کنید. timestamp عوض نمی‌شود؛ یک
[`CalendarDate`](../api/calendar-date.md) تغییرناپذیر برای سال/ماه/روز می‌گیرید.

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

`toJalali()` / `toHijri()` / `toCalendarDate()` یک value object فقط‌تاریخی برمی‌گردانند.
زمان و timezone روی Carbon می‌مانند.

```php
$jalali = $date->toJalali();

$jalali->year;
$jalali->getMonthName('fa');
$jalali->to('hijri');
$jalali->format('l j F Y', 'fa', true);
$jalali->toCarbon('Asia/Tehran');
```

! note
    `(string) $jalali` همیشه `YYYY-MM-DD` در همان تقویم است (رقم لاتین).

## کی تبدیل کنیم؟

| موقعیت | ترجیح |
|---|---|
| Blade / پاسخ API برای کاربر | `calendarFormat()` یا `toJalali()` |
| فیلدهای سال/ماه/روز | ویژگی‌های `CalendarDate` |
| ذخیره در دیتابیس | ISO میلادی از طریق Carbon |
