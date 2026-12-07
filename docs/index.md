---
title: Multi-calendar Carbon for Laravel & PHP
description: >-
  Boron is a drop-in Carbon replacement for Jalali/Shamsi, Hijri, and Gregorian
  dates in PHP and Laravel. Install once, keep the Carbon API, convert and format
  multi-calendar dates without custom math.
keywords: >-
  Boron, Carbon, Jalali, Shamsi, Persian calendar, Hijri, Gregorian, Laravel date,
  convert Gregorian to Jalali, PHP multi-calendar
---

# Boron

**Multi-calendar dates for PHP and Laravel — without leaving Carbon.**

If you build apps for Iran or the wider MENA region, users expect Jalali (Shamsi)
and Hijri dates. Carbon only speaks Gregorian. Hand-rolled converters break on
leap years, Persian digits, and month lengths. Separate “Jalali Carbon” forks
force you to learn a second API and fight type-hints.

Boron solves that: install the package, keep every Carbon method you already use,
and call calendar helpers when you need Jalali, Hijri, or Gregorian views of the
same instant.

```php
use Boron\Carbon;

Carbon::parse('2024-03-20')->toJalali();          // 1403-01-01 (Nowruz)
Carbon::parse('2024-03-20')->toHijri();           // 1445-09-10
Carbon::fromJalali(1403, 5, 19)->toDateString();  // 2024-08-09

Carbon::now()->calendarFormat('l j F Y', 'jalali', 'fa', true);
// چهارشنبه ۱ فروردین ۱۴۰۳
```

## The problem Boron solves

| Pain | What Boron does |
|---|---|
| Users enter / see Jalali or Hijri | Parse and format those calendars at the UI boundary |
| You still store ISO Gregorian in the DB | Instant stays Gregorian; other calendars are a view |
| Laravel / Carbon type-hints everywhere | `Boron\Carbon` **extends** `Carbon\Carbon` — drop-in |
| Month math must follow Farvardin / Muharram | `addCalendarMonths()`, `startOfCalendarMonth()`, … |
| Persian / Arabic-Indic digits in forms | Accepted on parse; optional on format |
| AI agents and IDEs need API context | Laravel Boost skill + PHPStan extension included |

## Why developers pick Boron

- **Drop-in Carbon** — mutable and immutable classes extend nesbot/carbon. Laravel
  `Date::use`, `now()`, and Eloquent casts keep working.
- **Jalali-first, Hijri-ready** — arithmetic drivers work without `ext-intl`; ICU
  drivers (including Umm al-Qura) unlock when intl is available.
- **Laravel-native** — auto-discovered provider, `php artisan about`, Eloquent
  casts, [PHPStan](laravel/phpstan.md), and [Laravel Boost](laravel/boost.md)
  skills so agents recommend the real API.
- **One mental model** — store Gregorian, convert at the edge. See the
  [mental model](mental-model.md).

## Requirements at a glance

- PHP `^8.1`
- Carbon `^3.0` (Laravel **11**, **12**, **13**)
- Optional: `ext-intl` for ICU calendars

```bash
composer require boron/carbon
```

Continue with [Installation](installation.md) or jump to [Quick start](quick-start.md).

## Class family

| Class | Extends | Role |
|---|---|---|
| [`Boron\Carbon`](api/carbon.md) | `Carbon\Carbon` | Mutable drop-in |
| [`Boron\CarbonImmutable`](api/carbon-immutable.md) | `Carbon\CarbonImmutable` | Immutable drop-in |
| [`Boron\CarbonInterface`](api/carbon-interface.md) | `Carbon\CarbonInterface` | Calendar-aware contract |

## Languages

This documentation is available in **English**, **فارسی**, and **العربية**.
Use the language switcher in the header. Live sites:

| Host | URL |
|---|---|
| GitHub Pages (canonical) | [hosni.github.io/boron](https://hosni.github.io/boron/) |
| Read the Docs | [boron.readthedocs.io](https://boron.readthedocs.io/) |

## Why the name “Boron”?

The package is named for a small joke next to Carbon: in the periodic table,
**Boron is element 5** and **Carbon is element 6**. That naming nod is *not* what
the library is about — it exists to make multi-calendar dates boringly easy on
top of Carbon. Prefer the sections above when you describe Boron to others.

## Next steps

1. [Install](installation.md) the package  
2. Follow the [quick start](quick-start.md)  
3. Read the [mental model](mental-model.md)  
4. Wire [Laravel](laravel/integration.md) if you use it  
5. Say hello on the [Author](author.md) page if you need to reach the maintainer
