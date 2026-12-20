---
title: اعتبارسنجی تاریخ
description: اعتبارسنجی تاریخ شمسی، قمری و میلادی در لاراول و نمایش قواعد در مستندات Scramble
---

# اعتبارسنجی تاریخ

بورون دو قاعدهٔ `boron_date` و `boron_calendar` را در لاراول ثبت می‌کند.
برای نمونه، تاریخ ۳۱ اردیبهشت ۱۴۰۳ در تقویم شمسی معتبر است. پس از اعتبارسنجی، لاراول همان رشتهٔ ورودی را برمی‌گرداند. برای ذخیرهٔ تاریخ، آن را با همان تقویم و قالب بخوانید.

```php
use Boron\Calendar;
use Boron\Carbon;

$data = $request->validate(['birthday' => 'required|boron_date:jalali,Y/m/d']);
$birthday = Carbon::createFromCalendarFormat(Calendar::Jalali, 'Y/m/d', $data['birthday']);
```

## انتخاب تقویم

اگر نام تقویم را در `boron_date` ننویسید، بورون از تقویم پیش‌فرض برنامه استفاده می‌کند.
برای تقویم ثابت، از `CalendarDateRule::jalali()`، `hijri()`، `gregorian()` یا `calendar(Calendar::HijriUmalqura)` استفاده کنید.

```php
use Boron\Laravel\Rules\CalendarDateRule;
use Boron\Laravel\Rules\CalendarRule;

return [
    'calendar' => ['required', CalendarRule::standard()],
    'start' => ['required', CalendarDateRule::calendarField('calendar')->format('Y-m-d')],
    'end' => 'nullable|boron_date:@calendar,Y-m-d',
    'birthday_calendar' => 'required|boron_calendar',
    'birthday' => ['required', CalendarDateRule::autoDetectCalendarField()],
];
```

در این مثال، تاریخ شروع و پایان تقویم مشترک دارند. برای تاریخ تولد، بورون با افزودن پسوند `_calendar` نام فیلد تقویم را پیدا می‌کند. شکل کوتاه این قاعده `boron_date:@` است. اگر فیلد تقویم وجود نداشته باشد یا مقدارش ناشناخته باشد، اعتبارسنجی تاریخ رد می‌شود.

## قالب تاریخ

بدون تعیین قالب، می‌توانید تاریخ را به شکل `1403/1/1` یا `1403-01-01` یا `1403.01.01 14:30` وارد کنید. ارقام فارسی، عربی و لاتین پذیرفته می‌شوند.
اگر قالب را مشخص کنید، جداکننده‌ها و تعداد رقم‌ها باید دقیقاً با آن سازگار باشند. برای سال چهاررقمی از `Y`، برای ماه و روز دورقمی از `m` و `d` و برای ماه و روز بدون صفر ابتدایی از `n` و `j` استفاده کنید. ساعت را با `H:i` یا `H:i:s` بنویسید. برای درج حرف ثابت از بک‌اسلش استفاده کنید، مثلاً `Y-m-d\TH:i:s`.

برای پذیرش چند قالب، `boron_date:jalali,Y/m/d,d-m-Y` یا `CalendarDateRule::jalali()->format('Y/m/d', 'd-m-Y')` را به کار ببرید. کافی است تاریخ با یکی از قالب‌ها سازگار باشد.

## تقویم‌های مجاز

`CalendarRule::available()` و `boron_calendar` همهٔ تقویم‌های قابل استفاده، از جمله تقویم‌های سفارشی، را می‌پذیرند. این فهرست به نصب افزونهٔ `intl` هم بستگی دارد.
با `standard()` فقط تقویم‌های شمسی، قمری و میلادی را بپذیرید. با `only()` یا `except()` فهرست را محدود کنید. برای پذیرش نام‌های مستعار مانند `shamsi`، متد `withAliases()` را فراخوانی کنید.

با `CalendarRule::fromEnum(AppCalendar::class)` همهٔ اعضای یک enum را انتخاب کنید. بورون برای اعضای دارای مقدار، مقدار را به رشته تبدیل می‌کند و برای بقیه نام عضو را می‌خواند. شناسهٔ تقویم باید در برنامه ثبت شده باشد.

## ساخت هم‌زمان دو فیلد

```php
use Boron\Calendar;
use Boron\Laravel\Rules\BoronRules;

return [
    ...BoronRules::date('birthday')->calendars(Calendar::Jalali, Calendar::Hijri)->format('Y/m/d'),
    'events' => ['array'],
    ...BoronRules::date('events.*.starts_at')->standardCalendars()->nullable(),
];
```

ارسال `birthday` و `birthday_calendar` الزامی است. برای هر رویداد می‌توانید هر دو فیلد `starts_at` و `starts_at_calendar` را خالی بگذارید یا هر دو را بفرستید. با `calendarsFromEnum()` تقویم‌ها را از enum بخوانید. برای دریافت آرایه، `rules()` را فراخوانی کنید.

## مستندات Scramble

با نصب `dedoc/scramble` نسخهٔ `^0.13.51`، بورون تقویم‌ها، قالب‌ها و نمونه‌های تاریخ را در مستندات OpenAPI نشان می‌دهد. مشخصات تقویم و قالب در `x-boron-calendar`، `x-boron-calendar-from` و `x-boron-formats` قرار می‌گیرند. الگو فقط ساختار ورودی را بررسی می‌کند. سرور اعتبار تاریخ را در تقویم انتخابی می‌سنجد.
