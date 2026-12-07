---
title: شروع سریع
description: >-
  تبدیل میلادی به جلالی یا هجری، پارس رقم فارسی، قالب‌بندی محلی، و استفاده از
  بورون با now() و Eloquent در لاراول.
keywords: شروع سریع جلالی Carbon، تبدیل به شمسی PHP، نمونه هجری لاراول
---

# شروع سریع

## تبدیل، ساخت، قالب

```php
use Boron\Carbon;

// میلادی ← جلالی / هجری
$date = Carbon::parse('2024-03-20 15:30', 'Asia/Tehran');
$date->toJalali();   // CalendarDate 1403-01-01
$date->toHijri();    // CalendarDate 1445-09-10

// ساخت از تاریخ تقویمی
Carbon::fromJalali(1403, 1, 1);                 // 2024-03-20 00:00
Carbon::parseFromCalendar('jalali', '۱۴۰۳/۰۱/۰۱'); // رقم فارسی مجاز است

// قالب برای نمایش
$date->calendarFormat('j F Y', 'jalali', 'fa', true);
// ۱ فروردین ۱۴۰۳

// جمع ماه تقویمی (روز به آخرین روز معتبر محدود می‌شود)
Carbon::fromJalali(1403, 6, 31)->addCalendarMonths(1);
// 1403-07-30
```

## در لاراول

بعد از `composer require boron/carbon` سرویس‌پرووایدر خودش ثبت می‌شود و
`Date::use(Boron\Carbon::class)` را صدا می‌زند:

```php
now()->toJalali();
$user->created_at->calendarFormat('Y/m/d', 'jalali');
```

الگوی رایج Blade / فرم:

```php
{{ $post->published_at->calendarFormat('j F Y', 'jalali', 'fa', true) }}

$post->published_at = Carbon::parseFromCalendar(
    'jalali',
    $request->input('published_at'),
);
```

جزئیات در [یکپارچه‌سازی لاراول](laravel/integration.md).

## مرحلهٔ بعد

۱. [مدل ذهنی](mental-model.md) — میلادی ذخیره، در لبه تبدیل
۲. [تبدیل](guide/converting.md) — اشیای `CalendarDate`
۳. [ساخت و پارس](guide/creating.md) — فرم و رقم فارسی
۴. [قالب‌بندی](guide/formatting.md) — توکن‌های `calendarFormat`
