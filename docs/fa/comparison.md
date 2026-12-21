---
title: چرا بورون؟
description: مقایسهٔ بورون با ورتا و کتابخانه‌های تاریخ در PHP برای اعتبارسنجی در لاراول و محاسبهٔ پایان ماه شمسی و قمری با کربن.
---

# چرا بورون؟

اشتراک یک کاربر از **۱ فروردین ۱۴۰۳** شروع می‌شود. در پایگاه داده، تاریخ شروع را ۲۰ مارس ۲۰۲۴ ذخیره کرده‌اید. برای صدور صورت‌حساب پایان ماه، کدام روز را در نظر می‌گیرید؟ ماه میلادی ۳۱ مارس تمام می‌شود، اما آخرین روز فروردین **۱۹ آوریل** است.

در بورون، تقویمی که تاریخ را با آن اعتبارسنجی کرده‌اید روی [شیء کربن](./mental-model.md) فعال می‌ماند. برای گزارش مالی می‌توانید پایان ماه میلادی را حساب کنید و برای صورت‌حساب کاربر، پایان ماه شمسی را.

## از فرم لاراول تا صورت‌حساب

فرض کنید کاربر برای `starts_on` تاریخ `۱۴۰۳/۰۱/۰۱` را وارد کرده و برای `starts_on_calendar` گزینهٔ `jalali` را انتخاب کرده است. کد زیر هر دو فیلد را اعتبارسنجی می‌کند. کاربر می‌تواند در همین فرم تقویم قمری یا میلادی را هم انتخاب کند.

```php
use Boron\Laravel\Rules\BoronRules;

$request->validate([
    ...BoronRules::date('starts_on')->standardCalendars()->format('Y/m/d'),
]);

$start = $request->boronDateImmutable('starts_on');

$start->toDateString();                       // 2024-03-20
$start->toCalendarDateString('hijri');         // 1445-09-10
$start->endOfMonth()->toDateString();          // 2024-03-31
$start->endOfCalendarMonth()->toDateString();  // 2024-04-19
```

نمایش تاریخ به قمری، تقویم فعال را تغییر نمی‌دهد. اگر قرار است بعداً از روی تاریخ ذخیره‌شده صورت‌حساب صادر کنید، شناسهٔ تقویم را هم کنار تاریخ ذخیره کنید. وقتی تاریخ را از پایگاه داده می‌خوانید، با `withCalendar()` همان تقویم را فعال کنید.
[محاسبات تقویمی](./guide/arithmetic.md) · [تقویم فعال](./guide/active-calendar.md)

اگر تاریخ شروع همیشه شمسی است، قاعدهٔ `'starts_on' => 'required|boron_date:jalali,Y/m/d'` کافی است. برای خواندن تاریخ همچنان از `boronDateImmutable()` استفاده کنید. در مثال دو فیلدی، اگر [Scramble](https://scramble.dedoc.co/?utm_source=github.com/hosni/boron&utm_medium=referral&utm_campaign=boron/carbon) نصب باشد، بورون فهرست تقویم‌های مجاز، الگوی تاریخ، یک نمونه و نام فیلد تقویم را هم در مستندات OpenAPI می‌آورد.

## مقایسهٔ بورون و ورتا در لاراول

**هر دو کتابخانه تاریخ شمسی را اعتبارسنجی می‌کنند.** تفاوت اصلی در نحوهٔ انتخاب تقویم و کار با تاریخ پس از اعتبارسنجی است.

| کار | بورون | [ورتا ۹.۳](https://github.com/hekmatinasser/verta/blob/v9.3/src/Laravel/VertaServiceProvider.php) |
|---|---|---|
| اعتبارسنجی تاریخ شمسی | با `boron_date:jalali,Y/m/d` می‌توانید یک یا چند قالب تعیین کنید | قواعد `jdate` و `jdatetime` امکان [تعیین قالب](https://github.com/hekmatinasser/verta/blob/v9.3/src/Laravel/JalaliValidator.php) دارند |
| انتخاب تقویم | تقویم را در قاعده مشخص کنید یا از فیلد دیگری بخوانید | قواعد خانوادهٔ `jdate` برای تقویم شمسی‌اند |
| کار با کربن | خروجی `boronDate()` و `boronDateImmutable()` از کلاس‌های کربن ۳ ارث می‌برد | ماکروی `toJalali()` یک شیء `Verta` برمی‌گرداند که با [`toCarbon()`](https://github.com/hekmatinasser/verta/blob/v9.3/src/Verta.php) به کربن تبدیل می‌شود |
| بررسی مهلت | تاریخ‌ها را پس از خواندن با `lt()` یا `gt()` کربن مقایسه کنید | قواعد جداگانه‌ای مثل `jdate_before` و `jdate_after` دارد |

اگر از ورتا به بورون مهاجرت می‌کنید، شرط‌های مربوط به مهلت را جداگانه بررسی کنید. `boron_date` قالب تاریخ و اعتبار آن را در تقویم انتخابی بررسی می‌کند. برای مثال، معتبر بودن یک تاریخ به‌تنهایی به این معنی نیست که مهلت ثبت‌نام هنوز تمام نشده است.

## سایر کتابخانه‌های تاریخ در PHP

- کتابخانهٔ [Morilog Jalali](https://github.com/morilog/jalali) با متد `fromCarbon()` شیء مستقلی از نوع `Jalalian` می‌سازد. در بورون، متدهای تقویمی روی همان تاریخ‌هایی در دسترس‌اند که از [توابع لاراول و فیلدهای تاریخ Eloquent](./laravel/integration.md) می‌گیرید.
- کتابخانهٔ [GeniusTS Hijri Dates](https://github.com/GeniusTS/hijri-dates) تاریخ میلادی و قمری را به یکدیگر تبدیل می‌کند و امکان تنظیم اختلاف روز را می‌دهد. در بورون می‌توانید برای هر تاریخ [روش محاسبهٔ تقویم قمری](./guide/calendars.md) را انتخاب کنید.
- بستهٔ [Alkoumi Laravel Hijri Date](https://github.com/alkoumi/laravel-hijri-date) برای تبدیل تاریخ ام‌القری و نمایش عربی آن یک نمای لاراول دارد. در بورون برای ام‌القری از `hijri-umalqura` و افزونهٔ `intl` استفاده کنید. تقویم قمری مدنی `hijri` بدون این افزونه هم کار می‌کند.
- کتابخانهٔ [Fisharebest Calendar](https://packagist.org/packages/fisharebest/calendar) از شمارهٔ روز ژولیوسی برای تبدیل تاریخ در تقویم‌هایی مثل عبری و جمهوری فرانسه استفاده می‌کند. در بورون هم تبدیل تقویم بر همین مبناست. با [ثبت تقویم سفارشی](./guide/custom-calendars.md) می‌توانید از آن در کربن و قواعد اعتبارسنجی استفاده کنید.

[نصب بورون](./installation.md) · [اعتبارسنجی تاریخ](./laravel/validation.md) · [راه‌اندازی PHPStan](./laravel/phpstan.md)
