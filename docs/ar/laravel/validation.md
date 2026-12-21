---
title: التحقق من التواريخ
description: التحقق من التواريخ الهجرية والجلالية والميلادية في Laravel وتوثيقها باستخدام Scramble
---

# التحقق من التواريخ

يسجّل بورون القاعدتين `boron_date` و`boron_calendar` في Laravel. يبقى النص الأصلي بعد التحقق، ويمكنك قراءة التاريخ من الطلب نفسه دون تكرار التقويم والتنسيق.

```php
$request->validate([
    'birthday' => 'required|boron_date:jalali,Y/m/d',
]);

$birthday = $request->boronDate('birthday');
$frozen = $request->boronDateImmutable('birthday', timezone: 'Asia/Tehran');
```

تعطي القيمتان `1377/06/30` و`۱۳۷۷/۰۶/۳۰` تاريخ ٢١ سبتمبر ١٩٩٨ مع بقاء التقويم الجلالي نشطًا. تعيد الدالتان `null` إذا غاب الحقل أو كان فارغًا أو كانت قيمته `null`.

## قراءة التاريخ من الطلب

تعمل `boronDate()` و`boronDateImmutable()` على `Request` و`FormRequest` وتعيدان `Boron\Carbon` و`Boron\CarbonImmutable` على الترتيب. أضف السمة الاختيارية التالية للإكمال التلقائي في المحرر. تتطابق المعاملات وأنواع الإرجاع مع الماكرو.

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

تقرأ `$request->boronDate('birthday')` إعدادات التحقق الحالية دون تشغيل `rules()` مجددًا. عند تحديد عدة تنسيقات يختار بورون أول تنسيق يعطي تاريخًا صالحًا.

بعد نجاح `$request->validate()` أو `validateWithBag()` يحتفظ بورون بالقواعد المباشرة للطلب نفسه فقط. عند استخدام مدقق مستقل أو ماكرو مخصص أو قواعد شرطية داخل `validate()`، حدّد المعاملات صراحةً.

```php
use Boron\Calendar;

$date = $request->boronDate(
    key: 'events.0.starts_at',
    calendar: Calendar::Jalali,
    format: ['Y/m/d H:i', 'Y-m-d H:i'],
    timezone: 'Asia/Tehran',
);
```

لكل معامل صريح أولوية على الإعداد المقابل في القاعدة. عند غياب الإعدادات يستخدم بورون التقويم الافتراضي والتحليل المرن. حدّد فهرس العنصر عند قراءة المصفوفات. تقرأ الدالتان المدخلات الحالية، لذا أعد التحقق بعد تعديل الطلب. تؤدي التواريخ والتنسيقات غير الصالحة والتقويمات المجهولة إلى [استثناءات](../guide/exceptions).

## اختيار التقويم

تستخدم `boron_date` التقويم الافتراضي للتطبيق. لتحديد تقويم ثابت، استخدم `CalendarDateRule::jalali()` أو `hijri()` أو `gregorian()` أو `calendar(Calendar::HijriUmalqura)`.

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

يشترك تاريخا البداية والنهاية في حقل التقويم. أما `birthday` فيقرأ التقويم من `birthday_calendar` بإضافة اللاحقة `_calendar` تلقائيًا. الصيغة المختصرة هي `boron_date:@`. يفشل التحقق إذا غاب الحقل المشار إليه أو كان تقويمه مجهولًا.

## التنسيقات

يمكن إدخال `1445/9/1` أو `1445-09-01` أو `1445.09.01 14:30` دون تحديد تنسيق.
استخدم الفاصل نفسه بين السنة والشهر واليوم. افصل الوقت عن التاريخ بمسافة أو بحرف `T` واحد، مثل `1403-01-01T14:30`.

تُقبل الأرقام العربية والفارسية واللاتينية. عند تحديد التنسيق، يجب أن تتطابق الفواصل وعدد الخانات بدقة.
استخدم `Y` لسنة من أربع خانات و`m` و`d` للشهر واليوم بخانتين أو `n` و`j` دون صفر بادئ. أضف `H:i` أو `H:i:s` للوقت. ضع شرطة مائلة عكسية قبل الحرف الثابت مثل `Y-m-d\TH:i:s`.

عند استخدام `n` و`j` معًا، ضع بينهما فاصلًا غير رقمي. استخدم `Y/n/j` أو `Ymd` للتاريخ المختصر. يرفض بورون التنسيق `Ynj` لأن `1403111` قد يعني اليوم الحادي عشر من الشهر الأول أو اليوم الأول من الشهر الحادي عشر.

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
    'events' => [
        'array'
    ],
    ...BoronRules::date('events.*.starts_at')->standardCalendars()->nullable(),
];
```

الحقلان `birthday` و`birthday_calendar` مطلوبان. لكل حدث، أرسل الحقلين `starts_at` و`starts_at_calendar` معًا أو اتركهما فارغين. استخدم `calendarsFromEnum()` لاختيار التقويمات من تعداد و`rules()` للحصول على مصفوفة.

## التوثيق باستخدام Scramble

[Scramble](https://scramble.dedoc.co/?utm_source=github.com/hosni/boron&utm_medium=referral&utm_campaign=boron/carbon) حزمة لـ Laravel تولّد توثيق OpenAPI تلقائيًا من مسارات التطبيق ووحدات التحكم وقواعد التحقق.

عند تثبيت `dedoc/scramble` بالإصدار `^0.13.51` يضيف بورون التقويمات والتنسيقات والأمثلة إلى OpenAPI تلقائيًا. تحمل الخصائص `x-boron-calendar` و`x-boron-calendar-from` و`x-boron-formats` تفاصيل الحقل. يصف النمط شكل النص ويتحقق الخادم من صلاحية التاريخ في التقويم المحدد.
