---
title: ما هو بورون؟
description: تعرّف على كيفية استخدام بورون مع Carbon لحساب التواريخ الجلالية والهجرية والميلادية، وقارنه بخمس مكتبات أخرى في PHP.
---

# ما هو بورون؟ {#what-is-boron}

بدأ اشتراك أحد العملاء في **الأول من فروردين ١٤٠٣**. سجّلت قاعدة البيانات تاريخ البداية في ٢٠ مارس ٢٠٢٤. في أي يوم تصدر فاتورة نهاية الشهر؟ ينتهي الشهر الميلادي في ٣١ مارس، بينما ينتهي شهر فروردين في **١٩ أبريل**.

يضيف بورون إلى [Carbon](./mental-model.md) إمكانية قراءة التواريخ وعرضها وإجراء الحسابات عليها وفق **التقاويم الجلالي والهجري والميلادي**. فمن تاريخ بدء الاشتراك نفسه، يمكنك حساب نهاية مارس للتقرير المالي ونهاية فروردين لفاتورة العميل.

يعمل بورون مع PHP مباشرةً أو مع أي إطار عمل. ويتيح لك [التكامل مع Laravel](./laravel/integration.md) التحقق من التواريخ وقراءتها من الطلب وإجراء الحسابات التقويمية على تواريخ Eloquent.

```php
use Boron\CarbonImmutable;

$start = CarbonImmutable::fromJalali(1403, 1, 1);

$start->endOfMonth()->toDateString();          // 2024-03-31
$start->endOfCalendarMonth()->toDateString();  // 2024-04-19
```

## بورون مقابل Verta {#boron-vs-verta}

**تدعم المكتبتان التحقق من التواريخ الجلالية.** يظهر الفرق عند اختيار التقويم واستخدام التاريخ بعد التحقق منه.

| المهمة | بورون | [Verta 9.3](https://github.com/hekmatinasser/verta/blob/v9.3/src/Laravel/VertaServiceProvider.php) |
|---|---|---|
| التحقق من تاريخ جلالي | تقبل `boron_date:jalali,Y/m/d` تنسيقًا واحدًا أو عدة تنسيقات | تدعم `jdate` و`jdatetime` [تحديد التنسيق](https://github.com/hekmatinasser/verta/blob/v9.3/src/Laravel/JalaliValidator.php) |
| اختيار التقويم | حدّده في القاعدة أو اقرأه من حقل آخر يخضع للتحقق | تختص قواعد `jdate` بالتقويم الجلالي |
| التعامل مع Carbon | تعيد `boronDate()` و`boronDateImmutable()` كائنات ترث من أصناف Carbon 3 | يعيد ماكرو `toJalali()` كائن `Verta` يمكنك تحويله باستخدام [`toCarbon()`](https://github.com/hekmatinasser/verta/blob/v9.3/src/Verta.php) |
| التحقق من موعد نهائي | قارن التاريخين بعد قراءتهما باستخدام `lt()` أو `gt()` في Carbon | توجد قواعد مخصّصة مثل `jdate_before` و`jdate_after` |

::: warning استخدام بورون وVerta معًا
نوصي بتفعيل تكامل مكتبة واحدة فقط مع Laravel. عند تفعيل المكتبتين معًا، يعتمد نوع القيمة التي تعيدها `toJalali()` على صنف كائن التاريخ.

- يستدعي `now()->toJalali()` دالة بورون ويعيد كائنًا من نوع `Boron\CalendarDate`.
- يستدعي `Illuminate\Support\Carbon::now()->toJalali()` ماكرو Verta ويعيد كائنًا من نوع `Hekmatinasser\Verta\Verta`.

تعطي PHP الأولوية للدالة التي يعرّفها بورون على الماكرو مهما كان ترتيب تسجيل مزوّدي الخدمة. قبل الانتقال إلى بورون، راجع المواضع التي تمرّر فيها منطقة زمنية إلى `toJalali()` أو تستدعي دوال Verta على الكائن الذي تعيده.
:::

عند الانتقال من Verta إلى بورون، راجع شروط المواعيد النهائية. تتحقق `boron_date` من التنسيق وصلاحية التاريخ في التقويم المختار. أما التأكد من أن التاريخ يسبق موعدًا محددًا فيحتاج إلى مقارنة منفصلة.

## بورون مقابل Morilog Jalali {#boron-vs-morilog-jalali}

**تتيح لك كلتا المكتبتين إضافة شهر جلالي إلى التاريخ.**
في [Morilog Jalali](https://github.com/morilog/jalali) تُجري العملية على كائن من نوع `Jalalian`.
وفي بورون يمكنك إجراؤها مباشرةً على التواريخ التي تعيدها [دوال Laravel وحقول التاريخ في Eloquent](./laravel/integration.md).

| المهمة | بورون | [Morilog Jalali 3.5.0](https://github.com/morilog/jalali/blob/v3.5.0/src/Jalalian.php) |
|---|---|---|
| قراءة تاريخ جلالي من نص | `Boron\CarbonImmutable::createFromCalendarFormat('jalali', 'Y/m/d', $value)` | `Jalalian::fromFormat('Y/m/d', $value)` |
| التحقق من المدخلات | تتحقق قاعدة `boron_date:jalali,Y/m/d` من قيمة الحقل في Laravel | تستقبل [`CalendarUtils::checkDate($year, $month, $day)`](https://github.com/morilog/jalali/blob/v3.5.0/src/CalendarUtils.php) السنة والشهر واليوم كلًّا على حدة وتتحقق من صحة التاريخ |
| التعامل مع Carbon | يفعّل `withCalendar('jalali')` التقويم الجلالي على تاريخ بورون | يحوّل `Jalalian::fromCarbon($date)` تاريخ Carbon إلى `Jalalian` ويعيده `toCarbon()` إلى Carbon |
| إضافة شهر جلالي | `addCalendarMonth()` عند تفعيل التقويم الجلالي | `addMonths(1)` على كائن `Jalalian` |

إذا كنت تستخدم `$jalalian->addMonths(1)` لحساب موعد الدفع الشهري، فاستخدم `addCalendarMonth()` عند الانتقال إلى بورون.
إذا بدأ الاشتراك في **١٥ فروردين ١٤٠٣** (٣ أبريل ٢٠٢٤)، يحين موعد الدفعة التالية في **١٥ أرديبهشت** (٤ مايو).
تعتمد دالة `addMonth()` في Carbon على التقويم الميلادي، فتُرجع ٣ مايو.

## بورون مقابل GeniusTS Hijri Dates {#boron-vs-geniusts-hijri-dates}

تتيح لك مكتبة [GeniusTS Hijri Dates](https://github.com/GeniusTS/hijri-dates) التحويل بين التاريخين الميلادي والهجري وتعديل النتيجة بتقديمها أو تأخيرها بعدد من الأيام. في بورون يمكنك اختيار [طريقة حساب التاريخ الهجري](./guide/calendars.md) لكل عملية تحويل.

مثلًا، يوافق **٧ يوليو ٢٠٢٤** آخر يوم من عام ١٤٤٥ (`1445-12-30`) في التقويم الهجري المدني (`hijri`). ويوافق اليوم نفسه أول يوم من عام ١٤٤٦ (`1446-01-01`) في تقويم أم القرى (`hijri-umalqura`) الذي يتطلب إضافة `intl`.

## بورون مقابل Alkoumi Laravel Hijri Date {#boron-vs-alkoumi-laravel-hijri-date}

توفّر مكتبة [Alkoumi Laravel Hijri Date](https://github.com/alkoumi/laravel-hijri-date) واجهة Laravel للتحويل إلى تقويم أم القرى وعرض التاريخ بالعربية. في بورون يمكنك اختيار التقويم واللغة وشكل الأرقام كلًّا على حدة عند تنسيق تاريخ Carbon. يعمل المثال التالي في PHP مباشرةً مع إضافة `intl`.

```php
$date = \Boron\CarbonImmutable::parse('2024-03-20');

$date->calendarFormat('j F Y', 'hijri-umalqura', 'ar', true); // ١٠ رمضان ١٤٤٥
```

## بورون مقابل Fisharebest Calendar {#boron-vs-fisharebest-calendar}

تستخدم مكتبة [Fisharebest Calendar](https://packagist.org/packages/fisharebest/calendar) أرقام الأيام اليوليانية لتحويل التواريخ في تقاويم منها التقويم العبري والتقويم الجمهوري الفرنسي.

يستخدم بورون أيضًا أرقام الأيام اليوليانية داخليًا. إذا احتجت إلى تقويم خارج [قائمة التقاويم المدمجة](./guide/calendars.md)، يمكنك [تسجيل تقويم مخصّص](./guide/custom-calendars.md) مرة واحدة واستخدامه في حسابات Carbon والتحقق من المدخلات في Laravel.

## من طلب Laravel إلى فاتورة نهاية الشهر

لنفترض أن العميل أدخل `۱۴۰۳/۰۱/۰۱` في حقل `starts_on` واختار `jalali` في حقل `starts_on_calendar`. يتحقق الكود التالي من الحقلين معًا. ويستطيع العميل اختيار التقويم الهجري أو الميلادي في النموذج نفسه.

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

يبقى التقويم الجلالي نشطًا بعد عرض التاريخ بالهجري. إذا كنت ستصدر الفاتورة لاحقًا، فاحفظ معرّف التقويم مع التاريخ في قاعدة البيانات، ثم أعد تفعيله عند قراءة التاريخ باستخدام `withCalendar()`.
[الحسابات التقويمية](./guide/arithmetic.md) · [التقويم النشط](./guide/active-calendar.md)

إذا كان تاريخ البداية جلاليًا دائمًا، تكفي القاعدة `'starts_on' => 'required|boron_date:jalali,Y/m/d'`. ويمكنك قراءة التاريخ بالدالة نفسها `boronDateImmutable()`. عند تثبيت [Scramble](https://scramble.dedoc.co/?utm_source=github.com/hosni/boron&utm_medium=referral&utm_campaign=boron/carbon) يضيف بورون إلى توثيق OpenAPI في المثال ذي الحقلين قائمة التقويمات المسموح بها ونمط التاريخ ومثالًا عليه ومرجعًا إلى `starts_on_calendar`.

[تثبيت بورون](./installation.md) · [التحقق من التواريخ](./laravel/validation.md) · [إعداد PHPStan](./laravel/phpstan.md)
