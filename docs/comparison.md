---
title: What is Boron?
description: Learn how Boron extends Carbon with Jalali, Hijri, and Gregorian calendar arithmetic in PHP and compare it with five date libraries.
---

# What is Boron? {#what-is-boron}

A customer enters **Farvardin 1, 1403**. Your database records March 20, 2024.
When does that customer's billing month end? March 31 is the end of the
Gregorian month. Farvardin runs through **April 19**.

Boron extends [Carbon](./mental-model.md) so you can parse, display, and
calculate dates in the **Jalali, Hijri, and Gregorian calendars**. The same
date can give you the end of March for a financial report and the end of
Farvardin for the customer's invoice.

Boron works in plain PHP and with any framework. Its optional
[Laravel integration](./laravel/integration.md) adds validation rules, request
helpers, and calendar methods on Eloquent dates.

```php
use Boron\CarbonImmutable;

$start = CarbonImmutable::fromJalali(1403, 1, 1);

$start->endOfMonth()->toDateString();          // 2024-03-31
$start->endOfCalendarMonth()->toDateString();  // 2024-04-19
```

## Boron vs Verta {#boron-vs-verta}

**Both packages validate Jalali dates.** The practical difference is how
you select a calendar and work with the date after validation.

| Task | Boron | [Verta 9.3](https://github.com/hekmatinasser/verta/blob/v9.3/src/Laravel/VertaServiceProvider.php) |
|---|---|---|
| Validate Jalali input | `boron_date:jalali,Y/m/d` accepts one or more formats | `jdate` and `jdatetime` accept a [format](https://github.com/hekmatinasser/verta/blob/v9.3/src/Laravel/JalaliValidator.php) |
| Choose the calendar | Fix it in the rule or read it from a validated field | The `jdate` family targets Jalali dates |
| Work with Carbon | `boronDate()` and `boronDateImmutable()` return Carbon 3 subclasses | The `toJalali()` macro returns a `Verta` object with [`toCarbon()`](https://github.com/hekmatinasser/verta/blob/v9.3/src/Verta.php) |
| Check a cutoff date | Compare the extracted dates with Carbon's `lt()` or `gt()` | Dedicated rules include `jdate_before` and `jdate_after` |

::: warning Using Boron and Verta together
We recommend enabling only one Laravel integration at a time. With both
enabled, the return type of `toJalali()` depends on the date object's class.

- `now()->toJalali()` calls Boron's method and returns `Boron\CalendarDate`.
- `Illuminate\Support\Carbon::now()->toJalali()` calls Verta's macro and returns `Hekmatinasser\Verta\Verta`.

PHP gives Boron's declared method precedence over the macro regardless of
provider order. Before switching, review calls that pass a timezone to
`toJalali()` or use Verta methods on its result.
:::

If you use Verta's cutoff rules, keep those checks in your migration plan.
`boron_date` checks the format and calendar validity. A deadline is a
separate condition.

## Boron vs Morilog Jalali {#boron-vs-morilog-jalali}

**Both packages can add a Jalali month.** [Morilog Jalali](https://github.com/morilog/jalali)
uses a dedicated `Jalalian` object for that calculation. Boron lets you do it
directly on the dates returned by [Laravel helpers and Eloquent casts](./laravel/integration.md).

| Task | Boron | [Morilog Jalali 3.5.0](https://github.com/morilog/jalali/blob/v3.5.0/src/Jalalian.php) |
|---|---|---|
| Parse a Jalali string | `Boron\CarbonImmutable::createFromCalendarFormat('jalali', 'Y/m/d', $value)` | `Jalalian::fromFormat('Y/m/d', $value)` |
| Validate input | `boron_date:jalali,Y/m/d` checks the field in Laravel | [`CalendarUtils::checkDate($year, $month, $day)`](https://github.com/morilog/jalali/blob/v3.5.0/src/CalendarUtils.php) checks whether the three values form a valid Jalali date |
| Work with Carbon | `withCalendar('jalali')` sets the active calendar on a Boron date | `Jalalian::fromCarbon($date)` converts from Carbon and `toCarbon()` converts back |
| Add a Jalali month | `addCalendarMonth()` with Jalali active | `addMonths(1)` on a `Jalalian` object |

When migrating a monthly billing cycle from `$jalalian->addMonths(1)`, use
`addCalendarMonth()`. For a subscription starting on **Farvardin 15, 1403**
(April 3, 2024), the next payment falls on **Ordibehesht 15** (May 4).
Carbon's `addMonth()` follows the Gregorian calendar and gives May 3.

## Boron vs GeniusTS Hijri Dates {#boron-vs-geniusts-hijri-dates}

[GeniusTS Hijri Dates](https://github.com/GeniusTS/hijri-dates) converts
between Gregorian and Hijri dates and lets you adjust the result by a number
of days. In Boron, you choose the [Hijri calculation method](./guide/calendars.md)
for each conversion.

For example, **July 7, 2024** falls in different Hijri years depending on the
method. The civil calendar (`hijri`) gives `1445-12-30`. Umm al-Qura
(`hijri-umalqura`) gives `1446-01-01` and requires `ext-intl`.

## Boron vs Alkoumi Laravel Hijri Date {#boron-vs-alkoumi-laravel-hijri-date}

[Alkoumi Laravel Hijri Date](https://github.com/alkoumi/laravel-hijri-date)
provides a Laravel facade for Umm al-Qura conversion and Arabic formatting.
Boron lets you choose the calendar, language, and digits independently on
a Carbon date. This example works in plain PHP with `ext-intl`.

```php
$date = \Boron\CarbonImmutable::parse('2024-03-20');

$date->calendarFormat('j F Y', 'hijri-umalqura', 'ar', true); // ١٠ رمضان ١٤٤٥
```

## Boron vs Fisharebest Calendar {#boron-vs-fisharebest-calendar}

[Fisharebest Calendar](https://packagist.org/packages/fisharebest/calendar)
includes conversions for calendars such as Hebrew and French Republican.
Its conversion methods use Julian Day Numbers.

Boron also uses Julian Day Numbers internally. If you need a calendar beyond
the [built-in drivers](./guide/calendars.md), you can [register a custom
calendar](./guide/custom-calendars.md) once and use it for Carbon date
calculations and Laravel validation.

## From a Laravel request to a billing period

Suppose a customer submits `starts_on=۱۴۰۳/۰۱/۰۱` and `starts_on_calendar=jalali`.
The following declaration validates both fields. It also accepts `hijri` and
`gregorian`, so customers can choose their calendar on the same form.

```php
use Boron\Laravel\Rules\BoronRules;

$request->validate([
    ...BoronRules::date('starts_on')->standardCalendars()->format('Y/m/d'),
]);

$start = $request->boronDateImmutable('starts_on');

$start->toDateString();                       // 2024-03-20
$start->toCalendarDateString('hijri');         // 1445-09-10
$start->endOfCalendarMonth()->toDateString();  // 2024-04-19
```

Displaying the date in Hijri leaves the active calendar unchanged. If the
billing cycle needs to survive a database round trip, store the calendar
identifier alongside the date and restore it with `withCalendar()`.
[Calendar arithmetic](./guide/arithmetic.md) · [Active calendar](./guide/active-calendar.md)

For a fixed Jalali field, `'starts_on' => 'required|boron_date:jalali,Y/m/d'`
is enough. The same `boronDateImmutable()` call reads it. With
[Scramble](https://scramble.dedoc.co/?utm_source=github.com/hosni/boron&utm_medium=referral&utm_campaign=boron/carbon) installed, the paired example
also produces an OpenAPI enum for the calendar and a date pattern, example,
and reference to `starts_on_calendar`.

[Install Boron](./installation.md) · [Validate your first date](./laravel/validation.md) · [Set up PHPStan](./laravel/phpstan.md)
