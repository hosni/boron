---
title: Installation
description: >-
  Install boron/carbon with Composer for PHP 8.1+ and Carbon 3 / Laravel 11–13.
  Optional ext-intl unlocks ICU Jalali and Hijri drivers including Umm al-Qura.
keywords: install Boron Carbon, composer require boron/carbon, Laravel Jalali package
---

# Installation

```bash
composer require boron/carbon
```

No service-provider registration is required in Laravel — the package is
auto-discovered and calls `Date::use(Boron\Carbon::class)` for you.

## Requirements

| Requirement | Constraint |
|---|---|
| PHP | `^8.1` |
| [nesbot/carbon](https://carbon.nesbot.com/) | `^3.0` |
| `ext-intl` | Optional — unlocks ICU drivers (`*-intl`, `hijri-umalqura`) |

!!! tip "Laravel versions"
    Boron needs Carbon 3. That means **Laravel 11, 12, and 13**. Laravel 10 and
    below pin Carbon 2 and cannot use this package.

## Optional: intl

Without `ext-intl`, the arithmetic drivers (`gregorian`, `jalali`, `hijri`,
`jalali-astronomical`) work fine. Install the extension when you need:

- ICU drivers (`jalali-intl`, `hijri-intl`, `hijri-umalqura`, …)
- Localized month names for arbitrary locales via ICU

Composer advertises this under `suggest`:

```json
"suggest": {
    "ext-intl": "Enables the ICU-backed calendar drivers ..."
}
```

## Verify

```php
use Boron\Carbon;

echo Carbon::fromJalali(1403, 1, 1)->toDateString(); // 2024-03-20
```

In a Laravel app, after install:

```bash
php artisan about
```

You should see a **Boron** section with version, date class, calendars, and ICU
status.

## Next

- [Quick start](quick-start.md) — convert, parse, and format in a few lines  
- [Laravel integration](laravel/integration.md) — casts, defaults, helpers
