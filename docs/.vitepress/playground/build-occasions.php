<?php

declare(strict_types=1);

use Boron\CalendarRegistry;
use Boron\CarbonImmutable;

$loader = require __DIR__.'/vendor/autoload.php';
$loader->addPsr4('Boron\\', __DIR__.'/../../../src');
date_default_timezone_set('UTC');

const CALENDARS = ['gregorian', 'jalali', 'hijri'];
const LANGUAGES = ['en', 'fa', 'ar'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function validateEvent(array $event): void
{
    $allowed = [
        'id', 'calendar', 'month', 'day', 'endMonth', 'endDay', 'dayOfYear',
        'lastWeekday', 'offsetDays', 'nth', 'nthWeekday', 'monthly', 'quiet',
        'year', 'since', 'memorial', 'featured', 'emoji', 'name', 'description',
    ];
    if ($unknown = array_diff(array_keys($event), $allowed)) {
        throw new InvalidArgumentException('Unknown fields: '.implode(', ', $unknown));
    }
    if (!is_string($event['id'] ?? null) || !preg_match('/^[a-z0-9-]+$/D', $event['id'])
        || !in_array($event['calendar'] ?? null, CALENDARS, true)
        || !is_string($event['emoji'] ?? null) || !trim($event['emoji'])) {
        throw new InvalidArgumentException('Expected id, calendar and emoji');
    }
    foreach (LANGUAGES as $lang) {
        foreach (['name', 'description'] as $key) {
            if (!is_string($event[$key][$lang] ?? null) || !trim($event[$key][$lang])) {
                throw new InvalidArgumentException("Missing $key.$lang");
            }
        }
    }
    foreach (['month' => 12, 'day' => 31, 'endMonth' => 12, 'endDay' => 31, 'dayOfYear' => 366, 'year' => 9999, 'since' => 9999, 'nth' => 5] as $key => $max) {
        if (array_key_exists($key, $event) && (!is_int($event[$key]) || $event[$key] < 1 || $event[$key] > $max)) {
            throw new InvalidArgumentException("Invalid $key");
        }
    }
    foreach (['featured', 'memorial', 'monthly', 'quiet'] as $key) {
        if (array_key_exists($key, $event) && !is_bool($event[$key])) {
            throw new InvalidArgumentException("Expected a boolean for $key");
        }
    }
    if (isset($event['year']) && (!isset($event['month'], $event['day']) || isset($event['since']))) {
        throw new InvalidArgumentException('A fixed year requires month and day and cannot be combined with since');
    }
    if (!empty($event['monthly'])) {
        if ($event['calendar'] !== 'hijri' || isset($event['year'], $event['month'], $event['day'], $event['dayOfYear'], $event['lastWeekday'], $event['nthWeekday'])) {
            throw new InvalidArgumentException('A monthly event belongs to the Hijri calendar and has no fixed day rule');
        }

        return;
    }
    $rules = (int) isset($event['day']) + (int) isset($event['dayOfYear']) + (int) isset($event['lastWeekday']) + (int) isset($event['nthWeekday']);
    if ($rules !== 1) {
        throw new InvalidArgumentException('Expected month + day, dayOfYear, month + lastWeekday, or month + nthWeekday');
    }
    if (isset($event['dayOfYear']) && isset($event['month'])) {
        throw new InvalidArgumentException('dayOfYear cannot be combined with month');
    }
    if (!isset($event['dayOfYear']) && !isset($event['month'])) {
        throw new InvalidArgumentException('This rule requires month');
    }
    if (array_key_exists('lastWeekday', $event) && (!isset($event['month']) || !in_array($event['lastWeekday'], WEEKDAYS, true))) {
        throw new InvalidArgumentException('lastWeekday requires month and an English weekday name');
    }
    if (array_key_exists('offsetDays', $event) && (!isset($event['lastWeekday']) || !is_int($event['offsetDays']) || abs($event['offsetDays']) > 6)) {
        throw new InvalidArgumentException('offsetDays requires lastWeekday and must be between -6 and 6');
    }
    if (array_key_exists('nthWeekday', $event) && (!isset($event['month'], $event['nth']) || !in_array($event['nthWeekday'], WEEKDAYS, true))) {
        throw new InvalidArgumentException('nthWeekday requires month, nth and an English weekday name');
    }
    if (isset($event['endDay']) && !isset($event['day'])) {
        throw new InvalidArgumentException('A date range requires month and day');
    }
    if (isset($event['endMonth']) && !isset($event['endDay'])) {
        throw new InvalidArgumentException('endMonth requires endDay');
    }
}

function formatDate(CarbonImmutable $date): array
{
    $formatted = [];
    foreach (CALENDARS as $calendar) {
        foreach (LANGUAGES as $lang) {
            $formatted[$calendar][$lang] = $date->calendarFormat('l j F Y', $calendar, $lang, true);
        }
    }

    return ['iso' => $date->toDateString(), 'formatted' => $formatted];
}

function occurrence(array $event, int $year): ?CarbonImmutable
{
    $calendar = CalendarRegistry::get($event['calendar']);
    if (isset($event['dayOfYear'])) {
        if ($event['dayOfYear'] > $calendar->daysInYear($year)) {
            return null;
        }

        return CarbonImmutable::fromCalendar($calendar, $year)->addDays($event['dayOfYear'] - 1);
    }
    if (isset($event['lastWeekday'])) {
        // previous() is exclusive. Start on the first day of the next month.
        return CarbonImmutable::fromCalendar($calendar, $year, $event['month'])
            ->endOfCalendarMonth()->addDay()
            ->previous(array_search($event['lastWeekday'], WEEKDAYS, true))
            ->addDays($event['offsetDays'] ?? 0);
    }
    if (isset($event['nthWeekday'])) {
        $start = CarbonImmutable::fromCalendar($calendar, $year, $event['month'], 1);
        $weekday = array_search($event['nthWeekday'], WEEKDAYS, true);
        $first = $start->dayOfWeek === $weekday ? $start : $start->next($weekday);

        return $first->addWeeks($event['nth'] - 1);
    }
    if (!$calendar->isValidDate($year, $event['month'], $event['day'])) {
        return null; // Skip leap days in common years.
    }

    return CarbonImmutable::fromCalendar($calendar, $year, $event['month'], $event['day']);
}

function rangeEnd(array $event, int $year, CarbonImmutable $start): ?CarbonImmutable
{
    if (!isset($event['endDay'])) {
        return null;
    }
    $calendar = CalendarRegistry::get($event['calendar']);
    $month = $event['endMonth'] ?? $event['month'];
    if (!$calendar->isValidDate($year, $month, $event['endDay'])) {
        throw new InvalidArgumentException('Invalid range end');
    }
    $end = CarbonImmutable::fromCalendar($calendar, $year, $month, $event['endDay']);
    if ($end->lt($start)) {
        throw new InvalidArgumentException('Range end precedes the start');
    }

    return $end;
}

function yearWindow(CarbonImmutable $today, string $calendar): array
{
    $year = $today->toCalendarDate($calendar)->year;

    return range($year - 2, $year + 20);
}

function buildMonthly(array $event, CarbonImmutable $today): array
{
    $years = yearWindow($today, $event['calendar']);
    $months = [];
    $dates = [];
    foreach ($years as $year) {
        $months[$year] = [];
        foreach (range(1, 12) as $month) {
            $date = CarbonImmutable::fromCalendar($event['calendar'], $year, $month, 1)->endOfCalendarMonth();
            $entry = formatDate($date) + ['day' => $date->toCalendarDate($event['calendar'])->day];
            $months[$year][$month] = $entry;
            $dates[$year.'-'.str_pad((string) $month, 2, '0', STR_PAD_LEFT)] = $entry;
        }
    }

    return $event + ['months' => $months, 'dates' => $dates];
}

function buildEvent(array $event, CarbonImmutable $today): array
{
    validateEvent($event);
    if (!empty($event['monthly'])) {
        return buildMonthly($event, $today);
    }
    $years = yearWindow($today, $event['calendar']);
    $first = $event['year'] ?? $event['since'] ?? null;
    if ($first !== null) {
        $years[] = $first;
    }
    sort($years);
    $dates = [];
    $windows = [];
    foreach (array_unique($years) as $y) {
        if ($y < ($first ?? 1)) {
            continue;
        }
        $date = occurrence($event, $y);
        if (!$date) {
            continue;
        }
        $end = rangeEnd($event, $y, $date);
        $window = ['start' => $date->toDateString(), 'end' => ($end ?? $date)->toDateString()];
        // Match historical events on anniversaries, but only format the original date.
        if (isset($event['year'])) {
            $event['anniversaries'][] = $window['start'];
            if ($window['end'] !== $window['start']) {
                $event['anniversaries'][] = $window['end'];
            }
            $windows[] = $window;
            if ($y !== $event['year']) {
                continue;
            }
        }
        $entry = formatDate($date);
        if ($end) {
            $entry['end'] = $end->toDateString();
            $entry['endFormatted'] = formatDate($end)['formatted'];
        }
        $dates[$y] = $entry;
        if (!isset($event['year'])) {
            $windows[] = $window;
        }
    }
    if (!$dates || ($first !== null && !isset($dates[$first]))) {
        throw new InvalidArgumentException('No valid date for this rule or its starting year');
    }
    if (isset($event['anniversaries'])) {
        $event['anniversaries'] = array_values(array_unique($event['anniversaries']));
        sort($event['anniversaries']);
    }

    return $event + ['dates' => $dates, 'windows' => $windows];
}

$today = CarbonImmutable::today();
$events = [];
foreach (glob(__DIR__.'/occasions/*.json') as $file) {
    $index = 0;
    try {
        $entries = json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR);
        if (!is_array($entries) || !array_is_list($entries)) {
            throw new InvalidArgumentException('Expected a JSON array');
        }
        foreach ($entries as $index => $entry) {
            $event = buildEvent($entry, $today);
            if (isset($events[$event['id']])) {
                throw new InvalidArgumentException('Duplicate id: '.$event['id']);
            }
            $events[$event['id']] = $event;
        }
    } catch (Throwable $e) {
        throw new RuntimeException(basename($file)."[$index]: ".$e->getMessage(), previous: $e);
    }
}
file_put_contents(__DIR__.'/generated/occasions.json', json_encode([
    'today' => $today->toDateString(), 'events' => array_values($events),
], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
