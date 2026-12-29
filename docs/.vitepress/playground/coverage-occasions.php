<?php

declare(strict_types=1);

use Boron\CalendarRegistry;
use Boron\CarbonImmutable;

$loader = require __DIR__.'/vendor/autoload.php';
$loader->addPsr4('Boron\\', __DIR__.'/../../../src');
date_default_timezone_set('UTC');

$schedule = json_decode(file_get_contents(__DIR__.'/generated/occasions.json'), true, flags: JSON_THROW_ON_ERROR);
$events = $schedule['events'];
$startYear = (int) substr($schedule['today'], 0, 4);
$from = CarbonImmutable::create($startYear, 1, 1);
$to = CarbonImmutable::create($startYear + 19, 12, 31);

function weekdayIndex(string $name): int
{
    return array_search($name, ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], true);
}

function recompute(array $event, int $year): ?array
{
    $calendar = CalendarRegistry::get($event['calendar']);
    if (!empty($event['monthly'])) {
        return null;
    }
    if (isset($event['dayOfYear'])) {
        $date = CarbonImmutable::fromCalendar($calendar, $year)->addDays($event['dayOfYear'] - 1);
    } elseif (isset($event['lastWeekday'])) {
        $date = CarbonImmutable::fromCalendar($calendar, $year, $event['month'])
            ->endOfCalendarMonth()->addDay()
            ->previous(weekdayIndex($event['lastWeekday']))
            ->addDays($event['offsetDays'] ?? 0);
    } elseif (isset($event['nthWeekday'])) {
        $start = CarbonImmutable::fromCalendar($calendar, $year, $event['month'], 1);
        $weekday = weekdayIndex($event['nthWeekday']);
        $first = $start->dayOfWeek === $weekday ? $start : $start->next($weekday);
        $date = $first->addWeeks($event['nth'] - 1);
    } elseif (!$calendar->isValidDate($year, $event['month'], $event['day'])) {
        return null;
    } else {
        $date = CarbonImmutable::fromCalendar($calendar, $year, $event['month'], $event['day']);
    }
    $end = isset($event['endDay'])
        ? CarbonImmutable::fromCalendar($calendar, $year, $event['endMonth'] ?? $event['month'], $event['endDay'])
        : $date;

    return [$date->toDateString(), $end->toDateString()];
}

$mismatches = [];
foreach ($events as $event) {
    if (!empty($event['monthly'])) {
        foreach ($event['months'] as $year => $months) {
            foreach ($months as $month => $preview) {
                $iso = CarbonImmutable::fromCalendar('hijri', (int) $year, (int) $month, 1)
                    ->endOfCalendarMonth()->toDateString();
                if ($iso !== $preview['iso']) {
                    $mismatches[] = $event['id']." $year-$month {$preview['iso']} != $iso";
                }
            }
        }
        continue;
    }
    foreach ($event['dates'] as $year => $preview) {
        $computed = recompute($event, (int) $year);
        if (!$computed || $computed[0] !== $preview['iso'] || ($preview['end'] ?? $preview['iso']) !== $computed[1]) {
            $mismatches[] = $event['id']." $year ".$preview['iso'].' != '.($computed[0] ?? 'null');
        }
    }
}

function coveredDays(array $events, CarbonImmutable $from, CarbonImmutable $to, bool $includeQuiet, bool $includeHistorical): array
{
    $covered = [];
    foreach ($events as $event) {
        if (!$includeQuiet && !empty($event['quiet'])) {
            continue;
        }
        if (!$includeHistorical && isset($event['year'])) {
            continue;
        }
        $windows = $event['windows'] ?? [];
        if (!empty($event['monthly'])) {
            foreach ($event['months'] as $months) {
                foreach ($months as $preview) {
                    $windows[] = ['start' => $preview['iso'], 'end' => $preview['iso']];
                }
            }
        }
        foreach ($windows as $window) {
            $day = CarbonImmutable::parse($window['start']);
            $end = CarbonImmutable::parse($window['end']);
            while ($day->lte($end)) {
                if ($day->betweenIncluded($from, $to)) {
                    $covered[$day->toDateString()] = true;
                }
                $day = $day->addDay();
            }
        }
    }

    return $covered;
}

function gapReport(array $covered, CarbonImmutable $from, CarbonImmutable $to): array
{
    $largest = ['days' => 0, 'after' => null, 'before' => null];
    $gap = 0;
    $gapStart = null;
    $lastCovered = null;
    $months = [];
    for ($day = $from; $day->lte($to); $day = $day->addDay()) {
        $iso = $day->toDateString();
        $month = $day->format('Y-m');
        $months[$month] ??= 0;
        if (isset($covered[$iso])) {
            $months[$month]++;
            if ($gap > $largest['days']) {
                $largest = ['days' => $gap, 'after' => $lastCovered, 'before' => $iso];
            }
            $gap = 0;
            $gapStart = null;
            $lastCovered = $iso;
            continue;
        }
        $gap++;
        $gapStart ??= $iso;
    }
    $sparse = [];
    foreach ($months as $month => $count) {
        $monthStart = CarbonImmutable::parse($month.'-01');
        $monthEnd = $monthStart->endOfMonth();
        if ($count === 0 && $monthStart->gte($from) && $monthEnd->lte($to)) {
            $sparse[] = $month;
        }
    }

    return [$largest, $sparse];
}

function printReport(string $title, array $events, CarbonImmutable $from, CarbonImmutable $to, bool $quiet, bool $historical): void
{
    $covered = coveredDays($events, $from, $to, $quiet, $historical);
    [$largest, $sparse] = gapReport($covered, $from, $to);
    echo $title, PHP_EOL;
    echo '  covered days: ', count($covered), PHP_EOL;
    echo '  largest gap: ', $largest['days'], ' days';
    if ($largest['days']) {
        echo ' after ', $largest['after'], ' and before ', $largest['before'];
    }
    echo PHP_EOL;
    echo '  months with no occurrence: ', $sparse ? implode(', ', $sparse) : 'none', PHP_EOL;
}

if ($mismatches) {
    fwrite(STDERR, "Browser schedule disagrees with Boron:\n".implode("\n", $mismatches)."\n");
    exit(1);
}

echo 'Coverage window: ', $from->toDateString(), ' to ', $to->toDateString(), ' (20 Gregorian years)', PHP_EOL;
echo 'Schedule matches Boron for every generated occurrence.', PHP_EOL;
printReport('All events, including Hijri month-end and historical anniversaries', $events, $from, $to, true, true);
printReport('Without the recurring Hijri month-end example', $events, $from, $to, false, true);
printReport('Without historical anniversaries', $events, $from, $to, true, false);
printReport('Annual cultural, scientific and calculated events only', $events, $from, $to, false, false);

$jalaliStart = CarbonImmutable::fromJalali(CarbonImmutable::parse($schedule['today'])->toJalali()->year, 1, 1);
$jalaliEnd = $jalaliStart->addCalendarYears(20)->subDay();
printReport('Twenty Jalali years from '.$jalaliStart->toJalali(), $events, $jalaliStart, $jalaliEnd, true, true);

$hijriStart = CarbonImmutable::fromHijri(CarbonImmutable::parse($schedule['today'])->toHijri()->year, 1, 1);
$hijriEnd = $hijriStart->addCalendarYears(20)->subDay();
printReport('Twenty tabular Hijri years from '.$hijriStart->toHijri(), $events, $hijriStart, $hijriEnd, true, true);
