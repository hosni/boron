---
title: شروع سریع
description: تبدیل میلادی به جلالی یا هجری، پارس رقم فارسی، قالب‌بندی محلی، و استفاده از بورون با now() و Eloquent در لاراول.
---

# شروع سریع

## تبدیل، ساخت، قالب

```php run
use Boron\Carbon;

// میلادی ← جلالی / هجری
$date = Carbon::parse('2024-03-20 15:30', 'Asia/Tehran');
echo $date->toJalali(), PHP_EOL;  // CalendarDate 1403-01-01
echo $date->toHijri(), PHP_EOL;  // CalendarDate 1445-09-10

// ساخت از تاریخ تقویمی
echo Carbon::fromJalali(1403, 1, 1)->toDateTimeString(), PHP_EOL;  // 2024-03-20 00:00
echo Carbon::parseFromCalendar('jalali', '۱۴۰۳/۰۱/۰۱')->toDateTimeString(), PHP_EOL;  // رقم فارسی مجاز است

// قالب برای نمایش
echo $date->calendarFormat('j F Y', 'jalali', 'fa', true), PHP_EOL;
// ۱ فروردین ۱۴۰۳

// جمع ماه تقویمی (روز به آخرین روز معتبر محدود می‌شود)
echo Carbon::fromJalali(1403, 6, 31)->addCalendarMonths(1)->toCalendarDateString(), PHP_EOL;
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

جزئیات در [یکپارچه‌سازی لاراول](laravel/integration).

## مرحلهٔ بعد

۱. [مدل ذهنی](mental-model) — میلادی ذخیره، در لبه تبدیل
۲. [تبدیل](guide/converting) — اشیای `CalendarDate`
۳. [ساخت و پارس](guide/creating) — فرم و رقم فارسی
۴. [قالب‌بندی](guide/formatting) — توکن‌های `calendarFormat`
