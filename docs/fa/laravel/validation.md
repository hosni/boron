---
title: اعتبارسنجی تاریخ
description: اعتبارسنجی تاریخ شمسی، قمری و میلادی در لاراول و نمایش قواعد در مستندات Scramble
---

# اعتبارسنجی تاریخ

بورون دو قاعدهٔ `boron_date` و `boron_calendar` را در لاراول ثبت می‌کند. پس از اعتبارسنجی، رشتهٔ ورودی دست‌نخورده می‌ماند. برای دریافت تاریخ از همان درخواست، نیازی به تکرار نام تقویم و قالب ندارید.

```php
$request->validate([
    'birthday' => 'required|boron_date:jalali,Y/m/d',
]);

$birthday = $request->boronDate('birthday');
$frozen = $request->boronDateImmutable('birthday', timezone: 'Asia/Tehran');
```

هر دو ورودی `1377/06/30` و `۱۳۷۷/۰۶/۳۰` به ۲۱ سپتامبر ۱۹۹۸ تبدیل می‌شوند و تقویم فعال شمسی می‌ماند. اگر فیلد وجود نداشته باشد یا مقدارش خالی یا `null` باشد، هر دو متد `null` برمی‌گردانند.

## خواندن تاریخ از درخواست

در `Request` و `FormRequest` می‌توانید از `boronDate()` و `boronDateImmutable()` استفاده کنید. خروجی اولی `Boron\Carbon` و خروجی دومی `Boron\CarbonImmutable` است. برای تکمیل خودکار کد در محیط توسعه، این تریت اختیاری را به کلاس درخواست اضافه کنید. پارامترها و خروجی‌ها با ماکروها یکسان‌اند.

```php
use Boron\Laravel\Concerns\InteractsWithCalendarDates;
use Boron\Laravel\Rules\CalendarDateRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreUserRequest extends FormRequest
{
    use InteractsWithCalendarDates;

    public function rules(): array
    {
        return [
            'birthday' => [
                'required',
                CalendarDateRule::jalali()->format('Y/m/d', 'd-m-Y')
            ],
        ];
    }
}
```

با فراخوانی `$request->boronDate('birthday')`، بورون تنظیمات را از اعتبارسنج موجود می‌خواند و `rules()` را دوباره اجرا نمی‌کند. اگر چند قالب تعیین کرده باشید، اولین قالبی را انتخاب می‌کند که تاریخ با آن معتبر باشد.

بورون پس از اجرای موفق `$request->validate()` یا `validateWithBag()`، قواعد مستقیم را فقط برای همان درخواست نگه می‌دارد. برای اعتبارسنج مستقل، ماکروی سفارشی یا قواعد شرطی داخل `validate()`، تنظیمات را صریح بنویسید.

```php
use Boron\Calendar;

$date = $request->boronDate(
    key: 'events.0.starts_at',
    calendar: Calendar::Jalali,
    format: ['Y/m/d H:i', 'Y-m-d H:i'],
    timezone: 'Asia/Tehran',
);
```

هر پارامتری که صریح بنویسید بر تنظیم متناظر در قاعده اولویت دارد. اگر قاعده‌ای پیدا نشود، بورون از تقویم پیش‌فرض و قالب انعطاف‌پذیر استفاده می‌کند. برای آرایه‌ها شمارهٔ عضو را مشخص کنید. متدها مقدار فعلی فیلدها را می‌خوانند. اگر ورودی را تغییر دادید، دوباره آن را اعتبارسنجی کنید. تاریخ نامعتبر، قالب نادرست و تقویم ناشناخته باعث [خطا](../guide/exceptions) می‌شوند.

## انتخاب تقویم

اگر نام تقویم را در `boron_date` ننویسید، بورون از تقویم پیش‌فرض برنامه استفاده می‌کند.
برای تقویم ثابت، از `CalendarDateRule::jalali()`، `hijri()`، `gregorian()` یا `calendar(Calendar::HijriUmalqura)` استفاده کنید.

```php
use Boron\Laravel\Rules\CalendarDateRule;
use Boron\Laravel\Rules\CalendarRule;

return [
    'calendar' => [
        'required',
        CalendarRule::standard()
    ],
    'start' => [
        'required',
        CalendarDateRule::calendarField('calendar')->format('Y-m-d')
    ],
    'end' => 'nullable|boron_date:@calendar,Y-m-d',
    'birthday_calendar' => 'required|boron_calendar',
    'birthday' => [
        'required',
        CalendarDateRule::autoDetectCalendarField()
    ],
];
```

در این مثال، تاریخ شروع و پایان تقویم مشترک دارند. برای تاریخ تولد، بورون با افزودن پسوند `_calendar` نام فیلد تقویم را پیدا می‌کند. شکل کوتاه این قاعده `boron_date:@` است. اگر فیلد تقویم وجود نداشته باشد یا مقدارش ناشناخته باشد، اعتبارسنجی تاریخ رد می‌شود.

## قالب تاریخ

بدون تعیین قالب، می‌توانید تاریخ را به شکل `1403/1/1` یا `1403-01-01` یا `1403.01.01 14:30` وارد کنید. ارقام فارسی، عربی و لاتین پذیرفته می‌شوند.
بین سال، ماه و روز از یک نوع جداکننده استفاده کنید. تاریخ و ساعت را با فاصله یا یک حرف `T` از هم جدا کنید، مثلاً `1403-01-01T14:30`.

اگر قالب را مشخص کنید، جداکننده‌ها و تعداد رقم‌ها باید دقیقاً با آن سازگار باشند. برای سال چهاررقمی از `Y`، برای ماه و روز دورقمی از `m` و `d` و برای ماه و روز بدون صفر ابتدایی از `n` و `j` استفاده کنید. ساعت را با `H:i` یا `H:i:s` بنویسید. برای درج حرف ثابت از بک‌اسلش استفاده کنید، مثلاً `Y-m-d\TH:i:s`.

اگر از `n` و `j` با هم استفاده می‌کنید، بین آن‌ها یک جداکنندهٔ غیرعددی بگذارید. مثلاً از `Y/n/j` یا برای تاریخ فشرده از `Ymd` استفاده کنید. بورون قالب `Ynj` را نمی‌پذیرد، چون `1403111` می‌تواند هم ۱۱ فروردین باشد و هم ۱ بهمن.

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
    'events' => [
        'array'
    ],
    ...BoronRules::date('events.*.starts_at')->standardCalendars()->nullable(),
];
```

ارسال `birthday` و `birthday_calendar` الزامی است. برای هر رویداد می‌توانید هر دو فیلد `starts_at` و `starts_at_calendar` را خالی بگذارید یا هر دو را بفرستید. با `calendarsFromEnum()` تقویم‌ها را از enum بخوانید. برای دریافت آرایه، `rules()` را فراخوانی کنید.

## مستندات Scramble

[Scramble](https://scramble.dedoc.co/?utm_source=github.com/hosni/boron&utm_medium=referral&utm_campaign=boron/carbon) بسته‌ای برای لاراول است که از روی مسیرها، کنترلرها و قواعد اعتبارسنجی برنامه، مستندات OpenAPI را تولید می‌کند.

با نصب `dedoc/scramble` نسخهٔ `^0.13.51`، بورون تقویم‌ها، قالب‌ها و نمونه‌های تاریخ را در مستندات OpenAPI نشان می‌دهد. مشخصات تقویم و قالب در `x-boron-calendar`، `x-boron-calendar-from` و `x-boron-formats` قرار می‌گیرند. الگو فقط ساختار ورودی را بررسی می‌کند. سرور اعتبار تاریخ را در تقویم انتخابی می‌سنجد.
