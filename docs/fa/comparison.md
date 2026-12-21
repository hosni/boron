---
title: بورون در برابر ورتا و Morilog Jalali
description: مقایسهٔ بورون با ورتا و Morilog Jalali برای محاسبات تقویمی در PHP، کار با کربن و اعتبارسنجی در لاراول.
---

# بورون در برابر ورتا و Morilog Jalali {#boron-vs-verta-and-morilog-jalali}

بورون کتابخانه‌ای برای PHP است که بر پایهٔ [کربن](./mental-model.md) ساخته شده و **به هیچ فریم‌ورکی وابسته نیست**. می‌توانید آن را در یک اسکریپت ساده یا در هر فریم‌ورک PHP به کار ببرید. [در لاراول](./laravel/integration.md) به قواعد اعتبارسنجی، متدهای خواندن تاریخ از درخواست و متدهای تقویمی روی فیلدهای تاریخ Eloquent هم دسترسی دارید.

اشتراک یک کاربر از **۱ فروردین ۱۴۰۳** شروع می‌شود. در پایگاه داده، تاریخ شروع را ۲۰ مارس ۲۰۲۴ ذخیره کرده‌اید. برای صدور صورت‌حساب پایان ماه، کدام روز را در نظر می‌گیرید؟ ماه میلادی ۳۱ مارس تمام می‌شود، اما آخرین روز فروردین **۱۹ آوریل** است.

برای محاسبهٔ پایان هر دو ماه در PHP، همان تاریخ شروع اشتراک کافی است.

```php
use Boron\CarbonImmutable;

$start = CarbonImmutable::fromJalali(1403, 1, 1);

$start->endOfMonth()->toDateString();          // 2024-03-31
$start->endOfCalendarMonth()->toDateString();  // 2024-04-19
```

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
$start->endOfCalendarMonth()->toDateString();  // 2024-04-19
```

نمایش تاریخ به قمری، تقویم فعال را تغییر نمی‌دهد. اگر قرار است بعداً از روی تاریخ ذخیره‌شده صورت‌حساب صادر کنید، شناسهٔ تقویم را هم کنار تاریخ ذخیره کنید. وقتی تاریخ را از پایگاه داده می‌خوانید، با `withCalendar()` همان تقویم را فعال کنید.
[محاسبات تقویمی](./guide/arithmetic.md) · [تقویم فعال](./guide/active-calendar.md)

اگر تاریخ شروع همیشه شمسی است، قاعدهٔ `'starts_on' => 'required|boron_date:jalali,Y/m/d'` کافی است. برای خواندن تاریخ همچنان از `boronDateImmutable()` استفاده کنید. در مثال دو فیلدی، اگر [Scramble](https://scramble.dedoc.co/?utm_source=github.com/hosni/boron&utm_medium=referral&utm_campaign=boron/carbon) نصب باشد، بورون فهرست تقویم‌های مجاز، الگوی تاریخ، یک نمونه و نام فیلد تقویم را هم در مستندات OpenAPI می‌آورد.

## بورون در برابر ورتا {#boron-vs-verta}

**هر دو کتابخانه تاریخ شمسی را اعتبارسنجی می‌کنند.** تفاوت اصلی در نحوهٔ انتخاب تقویم و کار با تاریخ پس از اعتبارسنجی است.

| کار | بورون | [ورتا ۹.۳](https://github.com/hekmatinasser/verta/blob/v9.3/src/Laravel/VertaServiceProvider.php) |
|---|---|---|
| اعتبارسنجی تاریخ شمسی | با `boron_date:jalali,Y/m/d` می‌توانید یک یا چند قالب تعیین کنید | قواعد `jdate` و `jdatetime` امکان [تعیین قالب](https://github.com/hekmatinasser/verta/blob/v9.3/src/Laravel/JalaliValidator.php) دارند |
| انتخاب تقویم | تقویم را در قاعده مشخص کنید یا از فیلد دیگری بخوانید | قواعد خانوادهٔ `jdate` برای تقویم شمسی‌اند |
| کار با کربن | خروجی `boronDate()` و `boronDateImmutable()` از کلاس‌های کربن ۳ ارث می‌برد | ماکروی `toJalali()` یک شیء `Verta` برمی‌گرداند که با [`toCarbon()`](https://github.com/hekmatinasser/verta/blob/v9.3/src/Verta.php) به کربن تبدیل می‌شود |
| بررسی مهلت | تاریخ‌ها را پس از خواندن با `lt()` یا `gt()` کربن مقایسه کنید | قواعد جداگانه‌ای مثل `jdate_before` و `jdate_after` دارد |

::: warning استفادهٔ هم‌زمان از بورون و ورتا
پیشنهاد می‌کنیم در لاراول فقط یکی از این دو بسته را فعال کنید. اگر هر دو فعال باشند، نوع خروجی `toJalali()` به کلاس شیء تاریخ بستگی دارد.

- فراخوانی `now()->toJalali()` متد بورون را اجرا می‌کند و یک شیء از نوع `Boron\CalendarDate` برمی‌گرداند.
- فراخوانی `Illuminate\Support\Carbon::now()->toJalali()` ماکروی ورتا را اجرا می‌کند و یک شیء از نوع `Hekmatinasser\Verta\Verta` برمی‌گرداند.

در PHP متدی که بورون تعریف کرده است بر ماکرو اولویت دارد. ترتیب ثبت سرویس‌دهنده‌ها این رفتار را تغییر نمی‌دهد. پیش از مهاجرت، جاهایی را بررسی کنید که به `toJalali()` منطقهٔ زمانی می‌دهید یا روی خروجی آن متدهای ورتا را فراخوانی می‌کنید.
:::

اگر از ورتا به بورون مهاجرت می‌کنید، شرط‌های مربوط به مهلت را جداگانه بررسی کنید. `boron_date` قالب تاریخ و اعتبار آن را در تقویم انتخابی بررسی می‌کند. برای مثال، معتبر بودن یک تاریخ به‌تنهایی به این معنی نیست که مهلت ثبت‌نام هنوز تمام نشده است.

## بورون در برابر Morilog Jalali {#boron-vs-morilog-jalali}

**با هر دو کتابخانه می‌توانید یک ماه شمسی به تاریخ اضافه کنید.**
در [Morilog Jalali](https://github.com/morilog/jalali) این محاسبه را روی شیء `Jalalian` انجام می‌دهید.
در بورون می‌توانید همین کار را مستقیماً روی تاریخ‌هایی انجام دهید که از [توابع لاراول و فیلدهای تاریخ Eloquent](./laravel/integration.md) می‌گیرید.

| کار | بورون | [Morilog Jalali ۳.۵.۰](https://github.com/morilog/jalali/blob/v3.5.0/src/Jalalian.php) |
|---|---|---|
| خواندن تاریخ شمسی از رشته | `Boron\CarbonImmutable::createFromCalendarFormat('jalali', 'Y/m/d', $value)` | `Jalalian::fromFormat('Y/m/d', $value)` |
| اعتبارسنجی ورودی | قاعدهٔ `boron_date:jalali,Y/m/d` مقدار فیلد را در لاراول بررسی می‌کند | متد [`CalendarUtils::checkDate($year, $month, $day)`](https://github.com/morilog/jalali/blob/v3.5.0/src/CalendarUtils.php) سال، ماه و روز را جداگانه می‌گیرد و اعتبار تاریخ را بررسی می‌کند |
| کار با کربن | با `withCalendar('jalali')` تقویم شمسی را روی تاریخ بورون فعال می‌کنید | با `Jalalian::fromCarbon($date)` تاریخ کربن را به `Jalalian` تبدیل می‌کنید و با `toCarbon()` به کربن برمی‌گردانید |
| افزودن یک ماه شمسی | متد `addCalendarMonth()` وقتی تقویم شمسی فعال است | متد `addMonths(1)` روی شیء `Jalalian` |

اگر برای محاسبهٔ موعد پرداخت ماهانه از `$jalalian->addMonths(1)` استفاده می‌کنید، در بورون `addCalendarMonth()` را به کار ببرید.
برای اشتراکی که از **۱۵ فروردین ۱۴۰۳** (۳ آوریل ۲۰۲۴) شروع می‌شود، موعد پرداخت بعدی **۱۵ اردیبهشت** (۴ مه) است.
متد `addMonth()` کربن با تقویم میلادی محاسبه می‌کند و ۳ مه را برمی‌گرداند.

## سایر کتابخانه‌های تاریخ در PHP

- کتابخانهٔ [GeniusTS Hijri Dates](https://github.com/GeniusTS/hijri-dates) تاریخ میلادی و قمری را به یکدیگر تبدیل می‌کند و امکان تنظیم اختلاف روز را می‌دهد. در بورون می‌توانید برای هر تاریخ [روش محاسبهٔ تقویم قمری](./guide/calendars.md) را انتخاب کنید.
- بستهٔ [Alkoumi Laravel Hijri Date](https://github.com/alkoumi/laravel-hijri-date) برای تبدیل تاریخ ام‌القری و نمایش عربی آن یک نمای لاراول دارد. در بورون برای ام‌القری از `hijri-umalqura` و افزونهٔ `intl` استفاده کنید. تقویم قمری مدنی `hijri` بدون این افزونه هم کار می‌کند.
- کتابخانهٔ [Fisharebest Calendar](https://packagist.org/packages/fisharebest/calendar) از شمارهٔ روز ژولیوسی برای تبدیل تاریخ در تقویم‌هایی مثل عبری و جمهوری فرانسه استفاده می‌کند. در بورون هم تبدیل تقویم بر همین مبناست. با [ثبت تقویم سفارشی](./guide/custom-calendars.md) می‌توانید از آن در کربن و قواعد اعتبارسنجی استفاده کنید.

[نصب بورون](./installation.md) · [اعتبارسنجی تاریخ](./laravel/validation.md) · [راه‌اندازی PHPStan](./laravel/phpstan.md)
