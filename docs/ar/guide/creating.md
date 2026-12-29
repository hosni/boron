---
title: الإنشاء والتحليل
description: أنشئ نِسخ Carbon من مكوّنات جلالي أو هجري وحلّل سلاسل المستخدم بأرقام فارسية
---

# الإنشاء والتحليل

[التحقق من التواريخ](../laravel/validation) · `createFromCalendarFormat()`

## من مكوّنات التقويم

```php
use Boron\Carbon;

Carbon::fromJalali(1403, 1, 1);
Carbon::fromHijri(1445, 9, 10, 20, 30);
Carbon::fromCalendar('hijri-umalqura', 1445, 9, 1);
Carbon::fromJalali(1403, 1, 1, 0, 0, 0, 'Asia/Tehran');
```

النسخ المنشأة هكذا تُبقي ذلك التقويم **نشطًا**.

## تحليل السلاسل

`parseFromCalendar()` يقبل `Y/m/d` و`Y-m-d` و`Y.m.d` ووقتًا اختياريًا وأرقامًا فارسية/عربية:

```php run
use Boron\Carbon;

echo Carbon::parseFromCalendar('jalali', '1403/01/01')->toDateTimeString(), PHP_EOL;
echo Carbon::parseFromCalendar('jalali', '1403-1-1 14:30')->toDateTimeString(), PHP_EOL;
echo Carbon::parseFromCalendar('jalali', '۱۴۰۳/۰۱/۰۱')->toDateTimeString(), PHP_EOL;
```

الإدخال السيئ يرمي [`InvalidFormatException`](exceptions).

## من Carbon / DateTime العادي

كل مصانع Carbon ما زالت تعمل: `now()`، `parse()`، `createFromTimestamp()`، `instance()`.
