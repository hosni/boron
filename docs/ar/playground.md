---
title: مختبر بورون
aside: false
---

# مختبر بورون

غيّر التاريخ في المثال واضغط على **تشغيل الكود**. يُنزّل المتصفح PHP وبورون عند التشغيل الأول وينفّذ الكود على جهازك.

```php run
use Boron\Carbon;

$date = Carbon::parse('2024-03-20');

echo $date->toJalali(), PHP_EOL;
echo $date->toHijri(), PHP_EOL;
echo $date->calendarFormat('l j F Y', 'hijri', 'ar', true);
```

جرّب [تحليل الأرقام الفارسية](./guide/creating) أو [إضافة أشهر تقويمية](./guide/arithmetic). يستخدم المختبر توقيت UTC ويعمل بدون Laravel أو إضافة `intl`.
