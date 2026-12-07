---
title: محركات التقويم
description: واجهة CalendarInterface وأصناف المحركات الحسابية وICU المدمجة.
---

# محركات التقويم

## CalendarInterface

يجب أن يوفّر المحرك التحويل من/إلى رقم اليوم اليولياني وقواعد الكبيسة وأطوال الشهور وأسماء الشهور والتحقق من التاريخ.

## الأصناف المدمجة

| الصنف | الدور |
|---|---|
| `ArithmeticCalendar` | أساس حسابي |
| `GregorianCalendar` | ميلادي استباقي |
| `JalaliCalendar` | جلالي بدورة ٣٣ سنة |
| `PersianAstronomicalCalendar` | جلالي فلكي |
| `HijriCalendar` | إسلامي جدولي |
| `IcuCalendar` | غلاف `IntlCalendar` |

يتطلب `IcuCalendar` وجود `ext-intl`.
