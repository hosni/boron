---
title: التقويمات
description: >-
  محركات الجلالي والهجري والميلادي وICU المدمجة في بورون — بما فيها أسماء شمسي
  وأم القرى — وكيف يعمل التحويل عبر رقم اليوم اليولياني.
---

# التقويمات

يوفّر بورون محركات حسابية (PHP خالص) وICU (`ext-intl`). سجّل محركات مخصصة عبر
[`CalendarRegistry`](../api/calendar-registry.md).

## المحركات المدمجة

| الاسم | الأسماء المستعارة | المحرك | ملاحظات |
|---|---|---|---|
| `gregorian` | `miladi` | حسابي | ميلادي استباقي |
| `jalali` | `persian`, `shamsi` | حسابي | دورة ٣٣ سنة متوافقة مع ICU |
| `jalali-astronomical` | `persian-astronomical` | حسابي | جدول date-object الفلكي |
| `hijri` | `islamic`, `arabic` | حسابي | إسلامي جدولي (مدني) |
| `jalali-intl` | — | ICU | يحتاج `ext-intl` |
| `hijri-intl` | — | ICU | إسلامي مدني ICU |
| `hijri-umalqura` | — | ICU | أم القرى السعودية |
| `hijri-astronomical` | — | ICU | ICU `islamic` |
| `gregorian-intl` | — | ICU | ميلادي ICU (استباقي قسرًا) |

```php
use Boron\CalendarRegistry;

CalendarRegistry::names();
CalendarRegistry::has('jalali');
CalendarRegistry::get('shamsi');
```

## اختيار المحرك

- **`jalali`** — الافتراضي للتطبيقات الإيرانية؛ يطابق ICU يومًا بيوم في المدى الحديث.
- **`jalali-astronomical`** — نقل أمين لجدول date-object؛ قد يختلف يومًا حول بعض السنوات الكبيسة التاريخية.
- **`hijri`** — مدني جدولي؛ قد يختلف ±١ يوم عن تقويمات الرؤية.
- **`hijri-umalqura`** — للقواعد الرسمية السعودية / الدينية (يحتاج intl).

## المدى المدعوم

السنة **١** من كل تقويم فصاعدًا. التواريخ الميلادية قبل ٦٢٢م لا تُعبَّر في الجلالي/الهجري
وترمي [`UnsupportedCalendarRangeException`](exceptions.md).

## كيف يعمل التحويل

كل التقويمات تتحدث **رقم اليوم اليولياني** (JDN المدني). التحويل A → B:

1. `A.toJulianDayNumber(y, m, d)`
2. `B.fromJulianDayNumber(jdn)`
