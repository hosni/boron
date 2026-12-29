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
    $allowed = ['id', 'calendar', 'month', 'day', 'dayOfYear', 'lastWeekday', 'offsetDays',
        'year', 'since', 'memorial', 'featured', 'emoji', 'name', 'description'];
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
            if ($key === 'description' && !array_key_exists($key, $event)) {
                continue;
            }
            if (!is_string($event[$key][$lang] ?? null) || !trim($event[$key][$lang])) {
                throw new InvalidArgumentException("Missing $key.$lang");
            }
        }
    }
    foreach (['month' => 12, 'day' => 31, 'dayOfYear' => 366, 'year' => 9999, 'since' => 9999] as $key => $max) {
        if (array_key_exists($key, $event) && (!is_int($event[$key]) || $event[$key] < 1 || $event[$key] > $max)) {
            throw new InvalidArgumentException("Invalid $key");
        }
    }
    if (isset($event['year']) && (!isset($event['month'], $event['day']) || isset($event['since']))) {
        throw new InvalidArgumentException('A fixed year requires month and day and cannot be combined with since');
    }
    if (count(array_intersect(['day', 'dayOfYear', 'lastWeekday'], array_keys($event))) !== 1
        || isset($event['dayOfYear']) === isset($event['month'])
        || (array_key_exists('lastWeekday', $event) && !in_array($event['lastWeekday'], WEEKDAYS, true))
        || (array_key_exists('offsetDays', $event) && (!isset($event['lastWeekday']) || !is_int($event['offsetDays']) || abs($event['offsetDays']) > 6))) {
        throw new InvalidArgumentException('Expected month + day, dayOfYear, or month + lastWeekday');
    }
    foreach (['featured', 'memorial'] as $key) {
        if (array_key_exists($key, $event) && !is_bool($event[$key])) {
            throw new InvalidArgumentException("Expected a boolean for $key");
        }
    }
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
    if (!$calendar->isValidDate($year, $event['month'], $event['day'])) {
        return null; // Skip leap days in common years.
    }

    return CarbonImmutable::fromCalendar($calendar, $year, $event['month'], $event['day']);
}

function buildEvent(array $event, CarbonImmutable $today): array
{
    validateEvent($event);
    $year = $today->toCalendarDate($event['calendar'])->year;
    $years = range($year - 4, $year + 10);
    $first = $event['year'] ?? $event['since'] ?? null;
    if ($first !== null) {
        $years[] = $first;
    }
    sort($years);
    $dates = [];
    foreach (array_unique($years) as $y) {
        if ($y < ($first ?? 1)) {
            continue;
        }
        $date = occurrence($event, $y);
        if (!$date) {
            continue;
        }
        // Match historical events on anniversaries, but only format the original date.
        if (isset($event['year'])) {
            $event['anniversaries'][] = $date->toDateString();
            if ($y !== $event['year']) {
                continue;
            }
        }
        $formatted = [];
        foreach (CALENDARS as $calendar) {
            foreach (LANGUAGES as $lang) {
                $formatted[$calendar][$lang] = $date->calendarFormat('l j F Y', $calendar, $lang, true);
            }
        }
        $dates[$y] = ['iso' => $date->toDateString(), 'formatted' => $formatted];
    }
    if (!$dates || ($first !== null && !isset($dates[$first]))) {
        throw new InvalidArgumentException('No valid date for this rule or its starting year');
    }

    return $event + ['dates' => $dates];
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
