---
title: الاستثناءات
description: >-
  أنواع استثناءات بورون للتقويمات المجهولة والتواريخ الجلالي/الهجري غير الصالحة
  وإدخال التحليل السيئ والمدى غير المدعوم وغياب ext-intl.
---

# الاستثناءات

كل استثناءات بورون تنفّذ `Boron\Exceptions\BoronException`.

| الاستثناء | متى |
|---|---|
| `UnknownCalendarException` | اسم تقويم مجهول |
| `InvalidCalendarDateException` | سنة/شهر/يوم غير صالح |
| `UnsupportedCalendarRangeException` | قبل السنة ١ للتقويم الهدف |
| `InvalidFormatException` | فشل `parseFromCalendar()` |
| `IntlExtensionNotLoadedException` | طلب محرك ICU بدون `ext-intl` |

```php
use Boron\Carbon;
use Boron\Exceptions\InvalidFormatException;

try {
    $date = Carbon::parseFromCalendar('jalali', $request->input('date'));
} catch (InvalidFormatException $e) {
    // أعد خطأ تحقق للمستخدم
}
```
