---
title: التحقق من التواريخ
description: التحقق من التواريخ الهجرية والجلالية والميلادية في Laravel وتوثيقها باستخدام Scramble
---

# التحقق من التواريخ

يسجّل بورون القاعدتين `boron_date` و`boron_calendar` في Laravel.
يبقى النص الأصلي بعد التحقق. لتحويله إلى تاريخ قبل التخزين، استخدم التقويم والتنسيق نفسيهما.

```php
use Boron\Calendar;
use Boron\Carbon;

$data = $request->validate(['birthday' => 'required|boron_date:hijri,Y/m/d']);
$birthday = Carbon::createFromCalendarFormat(Calendar::Hijri, 'Y/m/d', $data['birthday']);
```

## اختيار التقويم

تستخدم `boron_date` التقويم الافتراضي للتطبيق. لتحديد تقويم ثابت، استخدم `CalendarDateRule::jalali()` أو `hijri()` أو `gregorian()` أو `calendar(Calendar::HijriUmalqura)`.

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

يشترك تاريخا البداية والنهاية في حقل التقويم. أما `birthday` فيقرأ التقويم من `birthday_calendar` بإضافة اللاحقة `_calendar` تلقائيًا. الصيغة المختصرة هي `boron_date:@`. يفشل التحقق إذا غاب الحقل المشار إليه أو كان تقويمه مجهولًا.

## التنسيقات

يمكن إدخال `1445/9/1` أو `1445-09-01` أو `1445.09.01 14:30` دون تحديد تنسيق.
تُقبل الأرقام العربية والفارسية واللاتينية. عند تحديد التنسيق، يجب أن تتطابق الفواصل وعدد الخانات بدقة.
استخدم `Y` لسنة من أربع خانات و`m` و`d` للشهر واليوم بخانتين أو `n` و`j` دون صفر بادئ. أضف `H:i` أو `H:i:s` للوقت. ضع شرطة مائلة عكسية قبل الحرف الثابت مثل `Y-m-d\TH:i:s`.

لقبول أحد تنسيقين استخدم `boron_date:hijri,Y/m/d,d-m-Y` أو `CalendarDateRule::hijri()->format('Y/m/d', 'd-m-Y')`.

## التقويمات المسموح بها

تقبل `CalendarRule::available()` و`boron_calendar` أسماء التقويمات المسجّلة المتاحة بما فيها المخصّصة. تتأثر القائمة بتوفّر إضافة `intl`.
تقتصر `standard()` على الجلالي والهجري والميلادي. استخدم `only()` أو `except()` لتقييد القائمة و`withAliases()` لقبول أسماء بديلة مثل `shamsi`.

تختار `CalendarRule::fromEnum(AppCalendar::class)` جميع حالات التعداد. يستخدم بورون القيمة بعد تحويلها إلى نص، أو اسم الحالة إذا لم يكن لها قيمة. يجب تسجيل التقويم قبل بناء القواعد.

## إنشاء الحقلين معًا

```php
use Boron\Calendar;
use Boron\Laravel\Rules\BoronRules;

return [
    ...BoronRules::date('birthday')->calendars(Calendar::Jalali, Calendar::Hijri)->format('Y/m/d'),
    'events' => ['array'],
    ...BoronRules::date('events.*.starts_at')->standardCalendars()->nullable(),
];
```

الحقلان `birthday` و`birthday_calendar` مطلوبان. لكل حدث، أرسل الحقلين `starts_at` و`starts_at_calendar` معًا أو اتركهما فارغين. استخدم `calendarsFromEnum()` لاختيار التقويمات من تعداد و`rules()` للحصول على مصفوفة.

## التوثيق باستخدام Scramble

عند تثبيت `dedoc/scramble` بالإصدار `^0.13.51` يضيف بورون التقويمات والتنسيقات والأمثلة إلى OpenAPI تلقائيًا. تحمل الخصائص `x-boron-calendar` و`x-boron-calendar-from` و`x-boron-formats` تفاصيل الحقل. يصف النمط شكل النص ويتحقق الخادم من صلاحية التاريخ في التقويم المحدد.
