---
title: یکپارچه‌سازی لاراول
description: "بورون را با لاراول ۱۱ تا ۱۳ به کار ببرید: Date::use خودکار، و now() و castهای"
---

# یکپارچه‌سازی لاراول

[اعتبارسنجی تاریخ](validation) · `boron_date` · `boron_calendar` · [Scramble](https://scramble.dedoc.co/?utm_source=github.com/hosni/boron&utm_medium=referral&utm_campaign=boron/carbon)

## نسخه‌های پشتیبانی‌شده

| لاراول | Carbon | بورون |
|---|---|---|
| ۱۱ | Carbon ۳ | ✅ |
| ۱۲ | Carbon ۳ | ✅ |
| ۱۳ | Carbon ۳ | ✅ |
| ≤ ۱۰ | Carbon ۲ | ❌ |

## کار پرووایدر

`Boron\Laravel\BoronServiceProvider` خودکشف می‌شود و:

۱. `Date::use(Boron\Carbon::class)` را صدا می‌زند تا `now()`، `today()`، facadeی
   `Date` و castهای `datetime` نوع `Boron\Carbon` برگردانند.
۲. بخش **Boron** را در `php artisan about` ثبت می‌کند.

خروج از discovery:

```json
"extra": {
    "laravel": {
        "dont-discover": ["boron/carbon"]
    }
}
```

## استفادهٔ رایج

```php
use Illuminate\Support\Facades\Date;

Date::now()->toJalali();
now()->toCalendarDateString('jalali');
$user->created_at->calendarFormat('Y/m/d', 'jalali', 'fa', true);

$request->validate(['published_at' => 'required|boron_date:jalali']);
$post->published_at = $request->boronDate('published_at');
```

## پیش‌فرض جلالی در کل اپ

```php
// AppServiceProvider::boot()
\Boron\Carbon::setDefaultCalendar('jalali');
\Boron\Carbon::setDefaultCalendarLocale('fa');
```

جزئیات PHPStan و Boost در صفحات مربوط.
