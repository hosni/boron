---
title: PHPStan
description: >-
  فعّل امتداد PHPStan في بورون حتى تعرض Date:: وnow() وتواريخ Eloquent دوال
  toJalali وcalendarFormat لأساليب التحليل الساكن.
---

# PHPStan

`Date::use(Boron\Carbon::class)` يغيّر **وقت التشغيل فقط**. PHPStan ما زال يقرأ
وسوم `@method` في Laravel التي تقول `Illuminate\Support\Carbon`، فيبدو
`Date::parse()->toJalali()` كأنه دالة مفقودة.

بورون يشحن امتداد PHPStan يقوم بـ:

1. كتابة أنواع مصانع `Date::*` و`now()` / `today()` كـ `Boron\Carbon`.
2. إظهار واجهة التقويم على `Illuminate\Support\Carbon` و`Carbon\CarbonImmutable`.
3. إضافة مصانع التقويم على واجهة Date: `fromJalali()` و`fromHijri()` وغيرها.

## التثبيت

مع [`phpstan/extension-installer`](https://github.com/phpstan/extension-installer)
يُضمَّن الامتداد تلقائيًا. وإلا أضف إلى `phpstan.neon`:

```neon
includes:
    - vendor/boron/carbon/extension.neon
```

## ما لا يتغيّر

`Date::use()` **لا** يستبدل `Illuminate\Support\Carbon::parse()` أو
`Carbon\Carbon::parse()`. استخدم `Date::` أو `now()` أو Eloquent أو `Boron\Carbon`.
