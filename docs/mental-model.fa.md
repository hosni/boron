---
title: مدل ذهنی
description: >-
  بفهمید چطور بورون لحظهٔ میلادی را نگه می‌دارد و جلالی و هجری را به‌عنوان نمای
  ورودی، نمایش و محاسبات ماه/سال به کار می‌برد.
keywords: مدل ذهنی بورون، ذخیره میلادی نمایش جلالی
---

# مدل ذهنی

این قواعد را نگه دارید تا API قابل پیش‌بینی بماند.

## لحظه میلادی است

نمونهٔ `Boron\Carbon` زیر پوست هنوز datetime میلادی است. getterها و
formatterهای Carbon مثل `->year`، `->format('Y-m-d')` و `addMonth()` همان رفتار
کربن را دارند.

تقویم‌های دیگر یک **نما** هستند برای:

- ساخت / پارس ورودی کاربر (`fromJalali`، `parseFromCalendar`)
- نمایش (`toJalali`، `calendarFormat`)
- محاسبات ماه/سال در همان تقویم (`addCalendarMonths` و مشابه)

! important «ذخیره‌سازی»
    تاریخ را میلادی نگه دارید (ستون و cast پیش‌فرض لاراول). فقط در مرز UI / ورودی
    تبدیل کنید. رشتهٔ جلالی را در دیتابیس ذخیره نکنید مگر دلیل خیلی مشخصی داشته باشید.

## تقویم فعال در برابر getterهای Carbon

```php
$date = Carbon::parse('2024-03-20')->withCalendar('jalali');

$date->year;           // 2024  — میلادی (Carbon)
$date->calendarYear;   // 1403  — جلالی (تقویم فعال)
$date->format('Y-m-d');           // 2024-03-20
$date->toCalendarDateString();    // 1403-01-01
```

## تبدیل دستی ننویسید

ریاضیات جلالی دست‌ساز، حلقهٔ `str_replace` برای رقم، یا برش رشته ننویسید.
بورون تبدیل، پارس (با رقم فارسی/عربی)، قالب و محاسبه را پوشش می‌دهد.

## drop-in یعنی drop-in

عبارت `Boron\Carbon instanceof Carbon\Carbon` درست است. هر جا Carbon پذیرفته
شود، بورون هم پذیرفته می‌شود. متدهای `toImmutable()` و `toMutable()` گونهٔ بورون
را برمی‌گردانند و تقویم فعال را نگه می‌دارند؛ کربن خام برنمی‌گردانند.

## نقاط فراخوانی لاراول که از قبل کار می‌کنند

| نقطه | API تقویم؟ |
|---|---|
| `now()` / `today()` | بله (بعد از boot پرووایدر) |
| `Date::parse()` / `Date::now()` | بله |
| datetime / cast سفارشی Eloquent | بله |
| `Illuminate\Support\Carbon::parse()` | **خیر** — هنوز کربن خام است |

`Date::`، `now()`، attributeهای Eloquent یا صریحاً `Boron\Carbon` را ترجیح دهید.
جزئیات: [یکپارچه‌سازی لاراول](laravel/integration.md) و [PHPStan](laravel/phpstan.md).
