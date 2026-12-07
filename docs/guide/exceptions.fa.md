---
title: استثناها
description: >-
  انواع استثنای بورون برای تقویم ناشناخته، تاریخ جلالی/هجری نامعتبر، ورودی پارس بد،
  بازهٔ پشتیبانی‌نشده و نبود ext-intl.
---

# استثناها

همهٔ استثناهای بورون اینترفیس `Boron\Exceptions\BoronException` را پیاده می‌کنند.

| استثنا | زمان |
|---|---|
| `UnknownCalendarException` | نام تقویم ناشناخته |
| `InvalidCalendarDateException` | سال/ماه/روز نامعتبر |
| `UnsupportedCalendarRangeException` | قبل از سال ۱ تقویم مقصد |
| `InvalidFormatException` | شکست `parseFromCalendar()` |
| `IntlExtensionNotLoadedException` | درخواست درایور ICU بدون `ext-intl` |

```php
use Boron\Carbon;
use Boron\Exceptions\InvalidFormatException;

try {
    $date = Carbon::parseFromCalendar('jalali', $request->input('date'));
} catch (InvalidFormatException $e) {
    // خطای اعتبارسنجی به کاربر برگردانید
}
```
