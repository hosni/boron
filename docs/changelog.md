---
title: Changelog
description: Where to find Boron release notes and documentation history.
---

# Changelog

## Unreleased

Boron now supports [Laravel validation](./laravel/validation.md), request date
extraction, and automatic OpenAPI documentation through Scramble.

### Breaking changes

- Replace `persian` with `jalali` and `persian-astronomical` with `jalali-astronomical` in your code, configuration, and stored calendar identifiers. The `fa` locale and Persian digits still work.
- If you implement `Boron\CarbonInterface` directly, add `createFromCalendarFormat()` and accept `UnitEnum` in calendar parameters. Check the [updated signatures](./api/carbon-interface.md) for any methods you override.
- `parseFromCalendar()` now rejects mixed date separators, repeated `T` markers, and out-of-range times such as `24:00`. Use `1403-01-01T12:30` or `1403/01/01 12:30`.

## Release history

All notable package changes are tracked in
[GitHub releases](https://github.com/hosni/boron/releases) and the
[commit history](https://github.com/hosni/boron/commits/master).

This documentation rewrite adds English, Persian, and Arabic sites with SEO and
AI-oriented discovery pages. Until `v1.0.0`, APIs may still change.
