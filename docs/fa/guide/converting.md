---
title: تبدیل تقویم‌ها
description: تاریخ میلادی Carbon را به CalendarDate جلالی/شمسی یا هجری تبدیل کنید و دوباره
---

# تبدیل

هر لحظهٔ `Boron\Carbon` را به تقویم دیگر تصویر کنید. timestamp عوض نمی‌شود؛ یک
[`CalendarDate`](../api/calendar-date) تغییرناپذیر برای سال/ماه/روز می‌گیرید.

```php run
use Boron\Carbon;

$date = Carbon::parse('2024-03-20 15:30', 'Asia/Tehran');

echo $date->toJalali(), PHP_EOL;
echo $date->toHijri(), PHP_EOL;
echo $date->toGregorianDate(), PHP_EOL;
echo $date->julianDayNumber(), PHP_EOL;
```

برای تقویم ام‌القری به افزونهٔ `intl` در PHP نیاز دارید.

```php
$date->toCalendarDate('hijri-umalqura');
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

## یک تاریخ در سه تقویم

یک مناسبت انتخاب کنید. کد را اجرا کنید تا ببینید `calendarFormat()` نام روز هفته و ماه را در هر زبان چطور نمایش می‌دهد.

```php run occasion
use Boron\Calendar;
use Boron\Carbon;

// 🌱 نوروز
$date = Carbon::fromCalendar(
    calendar: Calendar::Jalali,
    year: 1403,
    month: 1,
    day: 1,
    timezone: 'UTC',
);

$calendars = [Calendar::Jalali, Calendar::Gregorian, Calendar::Hijri];

foreach (['fa', 'en'] as $locale) {
    foreach ($calendars as $calendar) {
        echo $date->calendarFormat('l j F Y', $calendar, $locale, true), PHP_EOL;
    }
    echo PHP_EOL;
}
```

## کی تبدیل کنیم؟

| موقعیت | ترجیح |
|---|---|
| Blade / پاسخ API برای کاربر | `calendarFormat()` یا `toJalali()` |
| فیلدهای سال/ماه/روز | ویژگی‌های `CalendarDate` |
| ذخیره در دیتابیس | ISO میلادی از طریق Carbon |
