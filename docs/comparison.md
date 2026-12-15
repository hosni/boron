---
title: Why choose Boron?
description: See where Boron's Carbon-native API has the edge for Jalali and Hijri dates in PHP and Laravel.
---

# Why choose Boron?

**Use one Carbon API for dates your users enter, see, and calculate in different calendars.** Boron is the stronger choice when the same application needs Jalali and lunar Hijri dates, or when calendar rules belong in billing, reporting, and other business logic. Both mutable and immutable date classes extend Carbon 3, so you can use them wherever the corresponding Carbon types are accepted. [Carbon compatibility](./mental-model.md)

## One date from form input to month-end reporting

Accept a Jalali date, get its Gregorian value for storage, display the same day in lunar Hijri, and calculate the last day of the Jalali month from the same object. The date was created with Jalali as its active calendar, so the month boundary follows Jalali rules.

```php
use Boron\CarbonImmutable;

$date = CarbonImmutable::parseFromCalendar('jalali', '1403/01/01');

$date->toDateString();                      // 2024-03-20
$date->toCalendarDateString('hijri');        // 1445-09-10
$date->endOfCalendarMonth()->toDateString(); // 2024-04-19
```

Boron also accepts Persian and Arabic-Indic digits. For Laravel apps, the auto-discovered service provider brings these methods to the Date facade, `now()`, `today()`, and Eloquent date casts. The PHPStan extension makes the calendar API visible to static analysis. [Date input](./guide/creating.md) · [Calendar arithmetic](./guide/arithmetic.md) · [Laravel integration](./laravel/integration.md) · [PHPStan](./laravel/phpstan.md)

## Where Boron has the edge

- **Morilog Jalali.** Boron gives you Jalali and lunar Hijri operations on the Carbon date you already use in application code. Morilog's dedicated `Jalalian` class and conversion helpers suit an application that models Jalali dates separately. [Morilog Jalali](https://github.com/morilog/jalali)
- **Verta.** Boron is the better fit when dates from Laravel's helpers and Eloquent need the same calendar methods for Jalali and lunar Hijri, including month boundaries. Verta's strengths are its Jalali helpers and Laravel request validation rules. [Verta](https://github.com/hekmatinasser/verta)
- **GeniusTS Hijri Dates.** Boron gives you the same API for Jalali, civil Hijri, and Umm al-Qura. Select the calendar driver where the business rule calls for it. GeniusTS offers a configurable day offset for applications that need that behavior. [GeniusTS Hijri Dates](https://github.com/GeniusTS/hijri-dates) · [Boron calendar drivers](./guide/calendars.md)
- **Alkoumi Laravel Hijri Date.** Boron makes Umm al-Qura available as a driver alongside Jalali and civil Hijri, with the same methods for date creation, formatting, and month arithmetic. Select `hijri-umalqura` with PHP's `intl` extension. Boron's `toHijri()` uses civil Hijri. Alkoumi offers a dedicated Laravel facade for Umm al-Qura conversion and Arabic formatting. [Alkoumi Laravel Hijri Date](https://github.com/alkoumi/laravel-hijri-date) · [Boron calendar drivers](./guide/calendars.md)
- **Fisharebest Calendar.** Boron integrates calendar conversion, localized formatting, and period calculations directly into Carbon date-time objects. Fisharebest is a better fit when you need lower-level Julian Day Number operations or built-in calendars such as Hebrew and French Republican. [Fisharebest Calendar](https://packagist.org/packages/fisharebest/calendar) · [Boron calendar conversion](./guide/converting.md)

[Install Boron](./installation.md) · [Try the quick start](./quick-start.md)
