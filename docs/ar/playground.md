---
title: مختبر بورون
aside: false
---

# مختبر بورون

اختر مناسبة لعرض تاريخها في ثلاثة تقاويم. يمكنك تغيير السنة للمناسبات السنوية. عدّل الكود وشغّله في متصفحك. يُنزّل المتصفح PHP وبورون عند التشغيل الأول.

```php run occasion
use Boron\Calendar;
use Boron\Carbon;

// 🌱 النوروز
$date = Carbon::fromCalendar(
    calendar: Calendar::Jalali,
    year: 1403,
    month: 1,
    day: 1,
    timezone: 'UTC',
);

$calendars = [Calendar::Jalali, Calendar::Gregorian, Calendar::Hijri];

foreach (['ar', 'en'] as $locale) {
    foreach ($calendars as $calendar) {
        echo $date->calendarFormat('l j F Y', $calendar, $locale, true), PHP_EOL;
    }
    echo PHP_EOL;
}
```

جرّب [تحليل الأرقام الفارسية](./guide/creating) أو [إضافة أشهر تقويمية](./guide/arithmetic). يستخدم المختبر توقيت UTC ويعمل بدون Laravel أو إضافة `intl`.
