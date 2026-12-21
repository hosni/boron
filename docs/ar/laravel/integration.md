---
title: تكامل Laravel
description: "استخدم بورون مع Laravel ١١–١٣: Date::use تلقائيًا، وnow() وتحويلات Eloquent تُرجع"
---

# تكامل Laravel

[التحقق من التواريخ](validation) · `boron_date` · `boron_calendar` · [Scramble](https://scramble.dedoc.co/?utm_source=github.com/hosni/boron&utm_medium=referral&utm_campaign=boron/carbon)

## الإصدارات المدعومة

| Laravel | Carbon | Boron |
|---|---|---|
| 11 | Carbon 3 | ✅ |
| 12 | Carbon 3 | ✅ |
| 13 | Carbon 3 | ✅ |
| ≤ 10 | Carbon 2 | ❌ |

## ماذا يفعل المزوّد؟

`Boron\Laravel\BoronServiceProvider` يُكتشف تلقائيًا و:

1. يستدعي `Date::use(Boron\Carbon::class)` بحيث تُرجع `now()` و`today()` وواجهة
   `Date` وتحويلات Eloquent `datetime` نوع `Boron\Carbon`
   (`immutable_datetime` → `Boron\CarbonImmutable`).
2. يسجّل قسم **Boron** في `php artisan about`.

إلغاء الاكتشاف:

```json
"extra": {
    "laravel": {
        "dont-discover": ["boron/carbon"]
    }
}
```

## استخدام نموذجي

```php
use Illuminate\Support\Facades\Date;

Date::now()->toJalali();
now()->toCalendarDateString('jalali');
$user->created_at->calendarFormat('Y/m/d', 'jalali', 'fa', true);

$request->validate(['published_at' => 'required|boron_date:jalali']);
$post->published_at = $request->boronDate('published_at');
```

## افتراضي جلالي على مستوى التطبيق

```php
// AppServiceProvider::boot()
\Boron\Carbon::setDefaultCalendar('jalali');
\Boron\Carbon::setDefaultCalendarLocale('fa');
```

## Eloquent

لا يلزم صنف تحويل خاص. مع المزوّد:

- `'datetime'` → `Boron\Carbon`
- `'immutable_datetime'` → `Boron\CarbonImmutable`

تسلسل JSON يبقى بصيغة ISO القياسية في Laravel.

انظر [PHPStan](phpstan) و[Boost](boost).
