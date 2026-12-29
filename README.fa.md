<p align="center">
  <img src="docs/public/boron-logo-signed.png" alt="بورون، اثر حسین حسنی" width="440">
</p>

# بورون

[![Tests](https://github.com/hosni/boron/actions/workflows/tests.yml/badge.svg)](https://github.com/hosni/boron/actions/workflows/tests.yml)
[![Docs](https://img.shields.io/badge/docs-GitHub%20Pages-0f766e)](https://hosni.github.io/boron/fa/)
[![Latest Version](https://img.shields.io/packagist/v/boron/carbon.svg?label=packagist)](https://packagist.org/packages/boron/carbon)
[![PHP Version](https://img.shields.io/packagist/php-v/boron/carbon.svg)](https://packagist.org/packages/boron/carbon)
[![Total Downloads](https://img.shields.io/packagist/dt/boron/carbon.svg)](https://packagist.org/packages/boron/carbon)
[![License](https://img.shields.io/packagist/l/boron/carbon.svg)](https://github.com/hosni/boron/blob/master/LICENSE)

**جایگزین چندتقویمی و drop-in برای [Carbon](https://carbon.nesbot.com/).**

> بورون (B) عنصر **۵** جدول تناوبی است. کربن (C) عنصر **۶**.
> بورون درست کنار کربن نشسته؛ کمی سبک‌تر است و تقویم‌های بیشتری می‌شناسد.

<p align="center">
  <a href="https://hosni.github.io/boron/fa/"><img alt="مستندات فارسی" src="https://img.shields.io/badge/Docs-%D9%81%D8%A7%D8%B1%D8%B3%DB%8C-0f766e?style=for-the-badge"></a>
  <a href="https://hosni.github.io/boron/"><img alt="Documentation" src="https://img.shields.io/badge/Documentation-English-0f766e?style=for-the-badge"></a>
  <a href="https://hosni.github.io/boron/ar/"><img alt="التوثيق بالعربية" src="https://img.shields.io/badge/Docs-%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-0f766e?style=for-the-badge"></a>
  <a href="https://hosni.github.io/boron/fa/playground.html"><img alt="آزمایشگاه" src="https://img.shields.io/badge/Playground-%D8%A7%D9%85%D8%AA%D8%AD%D8%A7%D9%86%20%D8%A2%D9%86%D9%84%D8%A7%DB%8C%D9%86-115e59?style=for-the-badge"></a>
</p>

<p align="center">
  <a href="README.md">README انگلیسی</a>
</p>

بورون یک **سامانهٔ چندتقویمی** روی Carbon اضافه می‌کند: جلالی (شمسی / هجری شمسی)،
هجری قمری و میلادی، با تبدیل آزادانه بین آن‌ها. کل قابلیت‌های کربن سر جایشان
می‌مانند: اختلاف زمانی، localization، `setTestNow()`، `CarbonInterface` و بقیهٔ API.

موتور تقویم پورت PHP از طراحی Julian Day Number در
[shahabyazdi/date-object](https://github.com/shahabyazdi/date-object) است. هر
تقویم از طریق درایور دوم مبتنی بر افزونهٔ `intl` مربوط به ICU هم در دسترس است.

```php
use Boron\Carbon;

Carbon::parse('2024-03-20')->toJalali();          // 1403-01-01 (نوروز!)
Carbon::parse('2024-03-20')->toHijri();           // 1445-09-10 (۱۰ رمضان)
Carbon::fromJalali(1403, 5, 19)->toDateString();  // 2024-08-09

Carbon::now()->calendarFormat('l j F Y', 'jalali', 'fa', true);
// چهارشنبه ۱ فروردین ۱۴۰۳
```

## فهرست

- [مستندات](#مستندات)
- [آزمایشگاه](#آزمایشگاه)
- [خانوادهٔ کلاس‌ها](#خانوادهٔ-کلاسها)
- [نصب](#نصب)
- [لاراول](#لاراول)
- [تقویم‌ها](#تقویمها)
- [استفاده](#استفاده)
- [تست](#تست)
- [سپاس](#سپاس)
- [مجوز](#مجوز)

## مستندات

مستندات عمومی روی GitHub Pages منتشر می‌شود:

| زبان | مستندات | آزمایشگاه |
|---|---|---|
| فارسی | [hosni.github.io/boron/fa](https://hosni.github.io/boron/fa/) | [آزمایشگاه](https://hosni.github.io/boron/fa/playground.html) |
| English | [hosni.github.io/boron](https://hosni.github.io/boron/) | [Playground](https://hosni.github.io/boron/playground.html) |
| العربية | [hosni.github.io/boron/ar](https://hosni.github.io/boron/ar/) | [المختبر](https://hosni.github.io/boron/ar/playground.html) |

برای شروع، [شروع سریع](https://hosni.github.io/boron/fa/quick-start.html) یا
[نصب](https://hosni.github.io/boron/fa/installation.html) را ببینید.

## آزمایشگاه

مستندات می‌تواند PHP را داخل مرورگر اجرا کند. صفحهٔ
[آزمایشگاه](https://hosni.github.io/boron/fa/playground.html) را باز کنید، مثال را
تغییر دهید و روی **اجرای کد** بزنید. اجرای اول PHP و بورون را دانلود می‌کند؛
اجراهای بعدی همان محیط را دوباره به کار می‌گیرند.

در هر صفحهٔ مستندات می‌توانید یک مثال مستقل را با `php run` قابل‌اجرا کنید:

````markdown
```php run
use Boron\Carbon;

echo Carbon::parse('2024-03-20')->toJalali(), PHP_EOL;
```
````

منطقهٔ زمانی آزمایشگاه UTC است. لاراول و افزونهٔ `intl` در این محیط در دسترس نیستند.

## خانوادهٔ کلاس‌ها

بورون Carbon را **بازنویسی نمی‌کند**. آن را گسترش می‌دهد:

| کلاس | ارث‌بری از | چه زمانی استفاده کنید |
|---|---|---|
| `Boron\Carbon` | `Carbon\Carbon` | تاریخ mutable برای `Date::use()` لاراول، Eloquent casts و هر type-hint روی `Carbon\Carbon` |
| `Boron\CarbonImmutable` | `Carbon\CarbonImmutable` | تاریخ immutable |

هر دو `Boron\CarbonInterface` را پیاده می‌کنند که **`Carbon\CarbonInterface` را
گسترش می‌دهد** و API تقویم را اضافه می‌کند.

متدهای `toImmutable()` و `toMutable()` داخل خانوادهٔ بورون می‌مانند و هرگز نمونهٔ
کربن ساده برنمی‌گردانند. تقویم فعال همراه نمونه می‌آید.

## نصب

```bash
composer require boron/carbon
```

پیش‌نیاز کار PHP 8.1 به بالا و `nesbot/carbon` ^3.0 است. افزونهٔ `intl` اختیاری است و
درایورهای ICU مثل `*-intl` و `hijri-umalqura` را باز می‌کند.

## لاراول

**نسخه‌های پشتیبانی‌شده لاراول ۱۱، ۱۲ و ۱۳ هستند.** بورون به Carbon 3 نیاز دارد که لاراول از
نسخهٔ `v11.0.0` پشتیبانی می‌کند (`nesbot/carbon: ^2.72.2|^3.0`؛ لاراول ۱۲ به بعد فقط Carbon 3).
لاراول ۱۰ و پایین‌تر به Carbon 2 قفل‌اند و با بورون سازگار نیستند.

سرویس‌پرووایدر خودکشف می‌شود و `Date::use(\Boron\Carbon::class)` را صدا می‌زند؛
پس `now()`، `today()`، castهای تاریخ Eloquent و بقیهٔ helperها آگاه از تقویم می‌شوند:

```php
use Illuminate\Support\Facades\Date;

Date::now()->toJalali();                    // کار می‌کند، CalendarDate برمی‌گرداند
now()->toCalendarDateString('jalali');      // helperها Boron\Carbon برمی‌گردانند
User::first()->created_at->calendarFormat('Y/m/d', 'jalali');
```

برای cast نوع `datetime` مقدار `Boron\Carbon` برمی‌گردد و برای cast نوع `immutable_datetime` مقدار `Boron\CarbonImmutable` برمی‌گردد. سریال‌سازی JSON مدل‌ها قالب استاندارد ISO لاراول را نگه می‌دارد. همهٔ این‌ها با سوئیت یکپارچه‌سازی Testbench در مسیر `tests/Laravel` پوشش داده شده‌اند.

بورون خودش را در `php artisan about` هم ثبت می‌کند و نسخه، درایورهای فعال و وضعیت ICU را نشان می‌دهد.

افزونهٔ [PHPStan](https://hosni.github.io/boron/fa/laravel/phpstan.html) متدهای `Date::*`، `now()`، `today()` و attributeهای datetime الکوئنت را تایپ می‌کند تا `toJalali()` و بقیه type-check شوند. با `phpstan/extension-installer` خودکار include می‌شود؛
وگرنه `vendor/boron/carbon/extension.neon` را به `includes` در `phpstan.neon`
اضافه کنید. متدهای تقویم را روی `Illuminate\Support\Carbon::parse()` صدا نزنید؛ فراخوانی `Date::use()` آن کلاس را جایگزین نمی‌کند.

برای [اعتبارسنجی تاریخ](https://hosni.github.io/boron/fa/laravel/validation.html) می‌توانید تقویم را از قبل مشخص کنید یا از فیلد دیگری بخوانید. بورون این قواعد را در [Scramble](https://scramble.dedoc.co/?utm_source=github.com/hosni/boron&utm_medium=referral&utm_campaign=boron/carbon) هم مستند می‌کند.

```php
$request->validate([
    'birthday' => 'required|boron_date:jalali,Y/m/d',
    'calendar' => 'required|boron_calendar',
    'starts_at' => 'required|boron_date:@calendar,Y-m-d H:i',
]);

$birthday = $request->boronDate('birthday');
$startsAt = $request->boronDateImmutable('starts_at', timezone: 'Asia/Tehran');
```

### ابزار Laravel Boost برای عامل‌های هوش مصنوعی

بورون دارایی‌های [Laravel Boost](https://laravel.com/docs/boost) را همراه دارد تا
عامل‌های AI در پروژه‌های مجهز به Boost خودکار بلد باشند چطور از آن استفاده کنند:

- راهنمای **Guidelines** در `resources/boost/guidelines/core.blade.php`: زمینهٔ همیشه روشن
  که با `php artisan boost:install` در `CLAUDE.md` و `AGENTS.md` بارگذاری می‌شود.
- مهارت **Skill** در `resources/boost/skills/boron-development/SKILL.md`: مهارت عامل `boron-development` با الگوهای استفاده و دام‌ها.

## تقویم‌ها

| نام | نام‌های مستعار | درایور | یادداشت |
|---|---|---|---|
| `gregorian` | `miladi` | حسابی | میلادی پروپتیک |
| `jalali` | `shamsi` | حسابی | چرخهٔ ۳۳ ساله، هم‌راستا با ICU |
| `jalali-astronomical` | ندارد | حسابی | جدول نجومی date-object |
| `hijri` | `islamic`، `arabic` | حسابی | هجری جدولی مدنی |
| `jalali-intl` | ندارد | ICU | نیاز به `ext-intl` |
| `hijri-intl` | ندارد | ICU | هجری مدنی ICU |
| `hijri-umalqura` | ندارد | ICU | ام‌القرای عربستان |
| `hijri-astronomical` | ندارد | ICU | مقدار `islamic` در ICU |
| `gregorian-intl` | ندارد | ICU | میلادی ICU با پروپتیک اجباری |

نکات:

- تقویم حسابی `jalali` در بازهٔ مدرن روزبه‌روز با ICU یکی است. درایور نجومی ممکن است
  حول چند سال کبیسهٔ تاریخی یک روز اختلاف داشته باشد (۱۳۰۸/۱۳۰۹، ۱۳۴۱/۱۳۴۲، ۱۴۷۳/۱۴۷۴).
- تاریخ‌های جدولی `hijri` تقریب مدنی هستند و ممکن است یک روز با تقویم‌های
  مبتنی بر رؤیت فرق کنند. برای تقویم سعودی از `hijri-umalqura` استفاده کنید.
- بازهٔ پشتیبانی از سال ۱ هر تقویم به بعد است. تاریخ‌های میلادی قبل از ۶۲۲ میلادی در
  جلالی و هجری قابل بیان نیستند و استثنای بازه پرتاب می‌شود.

## استفاده

### تبدیل

```php
use Boron\Carbon;

$date = Carbon::parse('2024-03-20 15:30', 'Asia/Tehran');

$date->toJalali();               // CalendarDate: 1403-01-01
$date->toHijri();                // CalendarDate: 1445-09-10
$date->toCalendarDate('hijri-umalqura');  // هر تقویم ثبت‌شده
$date->julianDayNumber();        // 2460390

// CalendarDate یک value object کوچک و immutable است:
$jalali = $date->toJalali();
$jalali->year;                   // 1403
$jalali->month;                  // 1
$jalali->day;                    // 1
$jalali->isLeapYear();           // true
$jalali->getMonthName('fa');     // فروردین
$jalali->to('hijri');            // تبدیل دوباره
$jalali->format('l j F Y', 'fa', true); // چهارشنبه ۱ فروردین ۱۴۰۳
$jalali->toCarbon('Asia/Tehran'); // برگشت به Boron\Carbon در نیمه‌شب
```

### ساخت

```php
Carbon::fromJalali(1403, 1, 1);                     // 2024-03-20 00:00
Carbon::fromHijri(1445, 9, 10, 20, 30);             // با زمان
Carbon::fromCalendar('hijri-umalqura', 1445, 9, 1); // هر تقویم
Carbon::parseFromCalendar('jalali', '1403/01/01 14:30');
Carbon::parseFromCalendar('jalali', '۱۴۰۳/۰۱/۰۱');  // ارقام فارسی هم پذیرفته می‌شود
```

### تقویم فعال

هر نمونه می‌تواند یک «تقویم فعال» داشته باشد که اعضای آگاه از تقویم به‌طور
پیش‌فرض از آن استفاده می‌کنند. رفتار کربن را **عوض نمی‌کند**:

```php
$date = Carbon::parse('2024-03-20')->withCalendar('jalali');

$date->calendarYear;         // 1403
$date->calendarMonth;        // 1
$date->calendarDay;          // 1
$date->calendarMonthName;    // Farvardin
$date->calendarDaysInMonth;  // 31
$date->calendarDayOfYear;    // 1
$date->toCalendarDateString();      // 1403-01-01
$date->toCalendarDateTimeString();  // 1403-01-01 00:00:00

$date->year;                 // 2024 و getterهای کربن دست‌نخورده
$date->format('Y-m-d');      // 2024-03-20 و format کربن دست‌نخورده
```

یا آن را سراسری تنظیم کنید. این مقدار بین `Carbon` و `CarbonImmutable` مشترک است:

```php
Carbon::setDefaultCalendar('jalali');
Carbon::setDefaultCalendarLocale('fa');

Carbon::now()->toCalendarDateString();  // 1405-05-19
```

### قالب‌بندی

متد `calendarFormat()` توکن‌های PHP `date()` را می‌پذیرد. توکن‌های تاریخ `Y y m n d j t L z S F M l D N w` در تقویم رندر می‌شوند. بقیه، مثل زمان و timezone، به کربن سپرده می‌شود:

```php
$date = Carbon::parse('2024-03-20 14:05')->withCalendar('jalali');

$date->calendarFormat('Y/m/d');            // 1403/01/01
$date->calendarFormat('j F Y H:i');        // 1 Farvardin 1403 14:05
$date->calendarFormat('j F Y', 'hijri');   // 10 Ramadan 1445
$date->calendarFormat('l j F Y', locale: 'fa', localizeDigits: true);
// چهارشنبه ۱ فروردین ۱۴۰۳
```

### محاسبات آگاه از تقویم

متد `addMonth()` و متدهای مشابه کربن همچنان روی تقویم میلادی کار می‌کنند. برای حساب ماه و سال
در تقویم فعال:

```php
$date = Carbon::fromJalali(1403, 6, 31);       // ۳۱ شهریور

$date->addCalendarMonths(1);                  // 1403-07-30 (clamp؛ مهر ۳۰ روز دارد)
Carbon::fromJalali(1403, 12, 30)->addCalendarYears(1);  // 1404-12-29 (clamp)

$date->startOfCalendarMonth();                // 1403-06-01 00:00:00
$date->endOfCalendarMonth();                  // 1403-06-31 23:59:59
$date->startOfCalendarYear();                 // 1403-01-01
$date->endOfCalendarYear();                   // 1403-12-30 (سال کبیسه!)

$date->setCalendarDate(1404, 1, 1);           // زمان و timezone را نگه می‌دارد
$date->isCalendarLeapYear();                  // بر اساس تقویم فعال
```

حساب روز و ساعت مستقل از تقویم است. همان متدهای `addDays()`، `addHours()` و `diffInDays()` کربن را استفاده کنید.

### تغییرناپذیری

```php
use Boron\Carbon;
use Boron\CarbonImmutable;

$date = CarbonImmutable::now()->withCalendar('jalali');
$next = $date->addDay();     // نمونهٔ جدید، تقویم حفظ می‌شود

Carbon::now()->toImmutable();            // Boron\CarbonImmutable
CarbonImmutable::now()->toMutable();     // Boron\Carbon، هرگز Carbon ساده
```

### تقویم‌های سفارشی

رابط `Boron\Calendars\CalendarInterface` را پیاده کنید، یا درایور ICU را برای هر کلید
تقویم ICU دوباره به کار بگیرید، و آن را ثبت کنید:

```php
use Boron\CalendarRegistry;
use Boron\Calendars\IcuCalendar;
use Boron\Carbon;

CalendarRegistry::register('buddhist', fn () => new IcuCalendar('buddhist'));

Carbon::now()->toCalendarDate('buddhist');
```

## تست

```bash
composer test
```

سوئیت شامل تست parity درایور جلالی حسابی در برابر تقویم فارسی ICU برای هر روز
بین ۱۹۰۰ تا ۲۱۰۰، تست‌های round-trip همهٔ درایورها در ۱۸۰۰ تا ۲۲۰۰، و سوئیت
یکپارچه‌سازی لاراول روی [Orchestra Testbench](https://github.com/orchestral/testbench) است. این سوئیت facade تاریخ، helperها، Eloquent casts و سریال‌سازی را پوشش می‌دهد.

## سپاس

- [حسین حسنی](https://github.com/hosni)، نویسندهٔ بورون.
- [شهاب یزدی](https://github.com/shahabyazdi)، طراحی موتور تقویم و جدول کبیسهٔ
  نجومی فارسی از کتابخانهٔ
  [date-object](https://github.com/shahabyazdi/date-object) او آمده است.
- نام‌های [Brian Nesbitt](https://github.com/briannesbitt)، [kylekatarnls](https://github.com/kylekatarnls) و [مشارکت‌کنندگان Carbon](https://github.com/CarbonPHP/carbon/graphs/contributors) برای پایهٔ کربنی که بورون روی آن ساخته شده.
- پروژهٔ [ICU](https://icu.unicode.org/)، پیاده‌سازی مرجع پشت درایورهای `intl`.

## مجوز

MIT
