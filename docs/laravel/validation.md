---
title: Calendar validation
description: Validate Jalali, Hijri and Gregorian dates in Laravel with Boron and document them in Scramble.
---

# Calendar validation

Boron registers `boron_date` and `boron_calendar` through its Laravel provider.
For example, `۱۴۰۳/۰۲/۳۱` is a valid Jalali date. Laravel keeps the original
string in the validated data, so parse it with the same calendar and format
before storing the instant.

```php
use Boron\Calendar;
use Boron\Carbon;

$data = $request->validate([
    'birthday' => 'required|boron_date:jalali,Y/m/d',
]);

$birthday = Carbon::createFromCalendarFormat(Calendar::Jalali, 'Y/m/d', $data['birthday']);
```

## Choose the calendar

| String rule | Fluent equivalent |
|---|---|
| `boron_date` | `CalendarDateRule::calendar()` uses the application default |
| `boron_date:jalali` | `CalendarDateRule::jalali()` |
| `boron_date:hijri` | `CalendarDateRule::hijri()` |
| `boron_date:gregorian` | `CalendarDateRule::gregorian()` |
| `boron_date:hijri-umalqura` | `CalendarDateRule::calendar(Calendar::HijriUmalqura)` |
| `boron_date:@calendar` | `CalendarDateRule::calendarField('calendar')` |
| `boron_date:@` | `CalendarDateRule::autoDetectCalendarField()` |

Use a shared field when several dates use the same calendar.
With automatic discovery, `birthday` reads `birthday_calendar`.
Boron never guesses the calendar from the year. A missing or unknown
reference fails date validation. Validate the selector separately to
restrict which drivers clients can choose.

```php
use Boron\Laravel\Rules\CalendarDateRule;
use Boron\Laravel\Rules\CalendarRule;

return [
    'calendar' => ['required', CalendarRule::standard()],
    'start' => ['required', CalendarDateRule::calendarField('calendar')->format('Y-m-d')],
    'end' => 'nullable|boron_date:@calendar,Y-m-d',
    'birthday_calendar' => 'required|boron_calendar',
    'birthday' => ['required', CalendarDateRule::autoDetectCalendarField()],
];
```

## Formats

Without a format, validation accepts the year-first syntax of
[parseFromCalendar](../guide/creating), including `1403-1-1`, `1403/01/01`
and `1403.01.01 14:30:00`. Invalid times such as `24:30` fail.
Latin, Persian and Arabic-Indic digits work in both modes.

With a format, separators, padding and the entire input must match.
Use `Y` for four digits, `m` and `d` for padded month and day, `n` and `j`
for unpadded values. Include all three date components. Optionally add
`H:i` or `H:i:s` and escape literal letters with a backslash, as in `Y-m-d\TH:i:s`.
Unsupported tokens and invalid format definitions raise configuration errors.

```php
'day' => 'required|boron_date:jalali,Y/m/d,d-m-Y',
'other' => [CalendarDateRule::jalali()->format('Y/m/d', 'd-m-Y')],
```

Any listed format can pass. Choose unambiguous alternatives if the result
will be parsed later. Use one explicit format with `createFromCalendarFormat()`.

## Allowed calendars

- `CalendarRule::available()` or `boron_calendar` accepts usable registered names, including custom drivers. The list depends on the environment and installed ICU support.
- `CalendarRule::standard()` accepts `jalali`, `hijri` and `gregorian`.
- `CalendarRule::only(Calendar::Jalali, Calendar::Hijri)` restricts the list.
- `CalendarRule::except(Calendar::Gregorian)` excludes selected drivers.
- `CalendarRule::fromEnum(AppCalendar::class)` uses every case in your enum.

Calendar selectors expect exact canonical strings. Chain `->withAliases()`
to also accept aliases like `shamsi`. The original input stays unchanged.
Use an explicit list for an API that must stay stable across deployments.

```php
enum AppCalendar: string
{
    case Official = 'jalali';
    case Civil = 'gregorian';
}
```

Boron accepts any `UnitEnum` in calendar arguments. Backed cases use their
value as a string, pure cases use their name. The identifier must resolve
to a registered calendar. Register custom drivers before building the rules.

## Generate both fields

```php
use Boron\Laravel\Rules\BoronRules;

return [
    ...BoronRules::date('birthday')->calendarsFromEnum(AppCalendar::class)->format('Y/m/d'),
    'events' => ['array'],
    ...BoronRules::date('events.*.starts_at')->standardCalendars()->nullable(),
];
```

The first pair requires `birthday` and `birthday_calendar`. Each event
can omit both fields or send `starts_at` and `starts_at_calendar` together.
An explicit reference like `events.*.calendar` reads the same item.
The builder defaults to `required()` and all available calendars.
Use `->calendars(Calendar::Jalali, Calendar::Hijri)` for a fixed selection.
Call `->rules()` for a plain array.

## Scramble

With `dedoc/scramble` `^0.13.51` installed, Boron automatically documents
string and fluent rules. Dates are strings with a description, examples
when possible, and a pattern for explicit formats. The pattern describes
the shape. The server checks month lengths and leap years.

Look for `x-boron-calendar` or `x-boron-calendar-from` and `x-boron-formats`.
Selectors expose an enum. If Scramble cannot evaluate a dynamic expression,
some details may be unavailable. Rebuild cached API documentation after
changing your registered calendars.
