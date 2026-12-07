---
title: API overview
---

# API overview

Boron is a thin calendar layer on Carbon. Prefer these entry points:

| Type | Purpose |
|---|---|
| [`Boron\Carbon`](carbon) | Mutable date/time (extends `Carbon\Carbon`) |
| [`Boron\CarbonImmutable`](carbon-immutable) | Immutable variant |
| [`Boron\CarbonInterface`](carbon-interface) | Type-hint for calendar-aware Carbon |
| [`Boron\CalendarDate`](calendar-date) | Immutable Y/M/D in one calendar |
| [`Boron\CalendarRegistry`](calendar-registry) | Driver lookup, defaults, registration |
| [Calendar drivers](calendar-drivers) | `CalendarInterface` and built-ins |

Everything else is Carbon - see the
[Carbon documentation](https://carbon.nesbot.com/docs/).
