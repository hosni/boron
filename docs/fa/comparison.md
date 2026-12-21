---
title: بورون چیست؟
description: با قابلیت‌های بورون برای کار با تاریخ‌های شمسی، قمری و میلادی در کربن آشنا شوید و آن را با پنج کتابخانهٔ دیگر PHP مقایسه کنید.
---

# بورون چیست؟ {#what-is-boron}

اشتراک یک کاربر از **۱ فروردین ۱۴۰۳** شروع می‌شود. در پایگاه داده، تاریخ شروع را ۲۰ مارس ۲۰۲۴ ذخیره کرده‌اید. برای صدور صورت‌حساب پایان ماه، کدام روز را در نظر می‌گیرید؟ ماه میلادی ۳۱ مارس تمام می‌شود، اما آخرین روز فروردین **۱۹ آوریل** است.

بورون قابلیت‌های [کربن](./mental-model.md) را گسترش می‌دهد تا بتوانید تاریخ‌ها را در **تقویم‌های شمسی، قمری و میلادی** بخوانید و نمایش دهید و محاسبات را با تقویم دلخواه انجام دهید. مثلاً از روی همان تاریخ شروع اشتراک، می‌توانید پایان فروردین را برای صورت‌حساب کاربر و پایان مارس را برای گزارش مالی حساب کنید.

بورون به هیچ فریم‌ورکی وابسته نیست. اگر از [لاراول](./laravel/integration.md) استفاده می‌کنید، می‌توانید تاریخ‌ها را در فرم اعتبارسنجی کنید، از درخواست بخوانید و روی فیلدهای تاریخ Eloquent محاسبات تقویمی انجام دهید.

```php
use Boron\CarbonImmutable;

$start = CarbonImmutable::fromJalali(1403, 1, 1);

$start->endOfMonth()->toDateString();          // 2024-03-31
$start->endOfCalendarMonth()->toDateString();  // 2024-04-19
```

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

## بورون در برابر GeniusTS Hijri Dates {#boron-vs-geniusts-hijri-dates}

با [GeniusTS Hijri Dates](https://github.com/GeniusTS/hijri-dates) می‌توانید تاریخ میلادی و قمری را به یکدیگر تبدیل کنید و نتیجه را چند روز جلو یا عقب ببرید. در بورون برای هر تبدیل، [روش محاسبهٔ تاریخ قمری](./guide/calendars.md) را انتخاب می‌کنید.

برای مثال، **۷ ژوئیهٔ ۲۰۲۴** در تقویم قمری مدنی (`hijri`) آخرین روز سال ۱۴۴۵ است (`1445-12-30`). در تقویم ام‌القری (`hijri-umalqura`) همین تاریخ اولین روز سال ۱۴۴۶ است (`1446-01-01`). برای استفاده از ام‌القری به افزونهٔ `intl` نیاز دارید.

## بورون در برابر Alkoumi Laravel Hijri Date {#boron-vs-alkoumi-laravel-hijri-date}

کتابخانهٔ [Alkoumi Laravel Hijri Date](https://github.com/alkoumi/laravel-hijri-date) برای تبدیل تاریخ به تقویم ام‌القری و نمایش آن به عربی، یک Facade در لاراول دارد. در بورون می‌توانید تقویم، زبان و شکل ارقام را جداگانه روی تاریخ کربن انتخاب کنید. برای اجرای مثال زیر در PHP کافی است افزونهٔ `intl` فعال باشد.

```php
$date = \Boron\CarbonImmutable::parse('2024-03-20');

$date->calendarFormat('j F Y', 'hijri-umalqura', 'ar', true); // ١٠ رمضان ١٤٤٥
```

## بورون در برابر Fisharebest Calendar {#boron-vs-fisharebest-calendar}

کتابخانهٔ [Fisharebest Calendar](https://packagist.org/packages/fisharebest/calendar) از شمارهٔ روز ژولیوسی برای تبدیل تاریخ در تقویم‌هایی مثل عبری و جمهوری فرانسه استفاده می‌کند.

بورون هم در محاسبات داخلی از شمارهٔ روز ژولیوسی استفاده می‌کند. اگر تقویم موردنیازتان در [فهرست تقویم‌های بورون](./guide/calendars.md) نیست، کافی است یک بار [تقویم سفارشی خود را ثبت کنید](./guide/custom-calendars.md) تا بتوانید آن را در محاسبات کربن و اعتبارسنجی لاراول به کار ببرید.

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

[نصب بورون](./installation.md) · [اعتبارسنجی تاریخ](./laravel/validation.md) · [راه‌اندازی PHPStan](./laravel/phpstan.md)
