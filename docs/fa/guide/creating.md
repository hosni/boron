---
title: ساخت و پارس
description: نمونهٔ Carbon را از اجزای جلالی یا هجری بسازید و رشتهٔ کاربر را با رقم فارسی
---

# ساخت و پارس

[اعتبارسنجی تاریخ](../laravel/validation) · `createFromCalendarFormat()`

## از اجزای تقویم

```php
use Boron\Carbon;

Carbon::fromJalali(1403, 1, 1);
Carbon::fromHijri(1445, 9, 10, 20, 30);
Carbon::fromCalendar('hijri-umalqura', 1445, 9, 1);
Carbon::fromJalali(1403, 1, 1, 0, 0, 0, 'Asia/Tehran');
```

نمونه‌های ساخته‌شده این‌طور، همان تقویم را **فعال** نگه می‌دارند.

## پارس رشته

`parseFromCalendar()` قالب‌های `Y/m/d`، `Y-m-d`، `Y.m.d`، زمان اختیاری و رقم فارسی/عربی را می‌پذیرد:

```php run
use Boron\Carbon;

echo Carbon::parseFromCalendar('jalali', '1403/01/01')->toDateTimeString(), PHP_EOL;
echo Carbon::parseFromCalendar('jalali', '1403-1-1 14:30')->toDateTimeString(), PHP_EOL;
echo Carbon::parseFromCalendar('jalali', '۱۴۰۳/۰۱/۰۱')->toDateTimeString(), PHP_EOL;
```

ورودی بد [`InvalidFormatException`](exceptions) پرتاب می‌کند.

## از Carbon / DateTime معمولی

همهٔ factoryهای Carbon همچنان کار می‌کنند: `now()`، `parse()`، `createFromTimestamp()`، `instance()`.
