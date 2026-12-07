---
title: PHPStan
description: >-
  افزونهٔ PHPStan بورون را فعال کنید تا Date::، now() و تاریخ‌های Eloquent متدهای
  toJalali و calendarFormat را در تحلیل ایستا نشان دهند.
---

# PHPStan

`Date::use(Boron\Carbon::class)` فقط **runtime** را عوض می‌کند. PHPStan هنوز
برچسب‌های `@method` لاراول را می‌خواند که `Illuminate\Support\Carbon` می‌گویند؛
پس `Date::parse()->toJalali()` مثل متد گم‌شده به نظر می‌رسد.

بورون افزونهٔ PHPStan می‌فرستد که:

۱. factoryهای `Date::*` و `now()` / `today()` را `Boron\Carbon` تایپ می‌کند.
۲. API تقویم را روی `Illuminate\Support\Carbon` و `Carbon\CarbonImmutable` نشان می‌دهد.
۳. factoryهای تقویم را به facadeی Date اضافه می‌کند.

اگر [`phpstan/extension-installer`](https://github.com/phpstan/extension-installer)
دارید، افزونه خودکار اضافه می‌شود. وگرنه در `phpstan.neon`:

```neon
includes:
    - vendor/boron/carbon/extension.neon
```

`Date::use()` جایگزین `Illuminate\Support\Carbon::parse()` نمی‌شود. از `Date::`،
`now()`، Eloquent یا `Boron\Carbon` استفاده کنید.
