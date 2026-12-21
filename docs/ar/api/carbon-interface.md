---
title: Boron\\CarbonInterface
description: "عقد Carbon الواعي بالتقويم: المصانع والتحويل والتنسيق والحساب."
---

# Boron\\CarbonInterface

يمتد من واجهة Carbon ويضيف واجهة التقويمات المتعددة. لمّح لهذا النوع عندما تحتاج دوال التقويم؛ ولمّح `\Carbon\CarbonInterface` عندما يكفي أي Carbon.

يشمل الإعداد والإنشاء والتقويم النشط والتحويل والمعدِّلات والحدود والتنسيق — انظر الصفحة الإنجليزية المقابلة للتوقيعات الكاملة أو المصدر.

## قراءة التاريخ بتنسيق محدّد

إذا كنت تنفّذ الواجهة مباشرةً، فأضف الدالة التالية واقبل `UnitEnum` في كل معامل يحدّد التقويم.

```php
public static function createFromCalendarFormat(
    CalendarInterface|UnitEnum|string $calendar,
    string $format,
    string $value,
    DateTimeZone|string|null $timezone = null,
): static;
```
