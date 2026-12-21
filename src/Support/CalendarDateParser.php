<?php

declare(strict_types=1);

namespace Boron\Support;

use Boron\Calendars\CalendarInterface;
use Boron\Exceptions\InvalidCalendarDateException;
use Boron\Exceptions\InvalidFormatException;
use Boron\Exceptions\UnsupportedCalendarRangeException;

/** @internal */
final class CalendarDateParser
{
    private const FLEXIBLE = '~\A\s*(?<year>[0-9]{1,5})\s*(?<separator>[-/.])\s*(?<month>[0-9]{1,2})\s*\k<separator>\s*(?<day>[0-9]{1,2})'
        .'(?:(?:T|\s+)(?<hour>[0-9]{1,2})\s*:\s*(?<minute>[0-9]{1,2})(?:\s*:\s*(?<second>[0-9]{1,2}))?)?\s*\z~u';

    /**
     * Try formats in declaration order. A structural match may still be
     * impossible in this calendar, so keep trying the remaining formats.
     *
     * @param list<CalendarDateFormat> $formats
     *
     * @return array{int,int,int,int,int,int}
     */
    public static function validParts(CalendarInterface $driver, string $value, array $formats): array
    {
        $invalid = null;
        foreach ($formats ?: [null] as $format) {
            $parts = self::parts($value, $format);
            if (null === $parts) {
                continue;
            }

            [$year, $month, $day] = $parts;
            try {
                if ($driver->isValidDate($year, $month, $day)) {
                    return $parts;
                }
                $invalid ??= InvalidCalendarDateException::forDate($driver->getName(), $year, $month, $day);
            } catch (InvalidCalendarDateException|UnsupportedCalendarRangeException $exception) {
                $invalid ??= $exception;
            }
        }

        throw $invalid ?? InvalidFormatException::forValue($value, $driver->getName());
    }

    /** @return array{int,int,int,int,int,int}|null */
    public static function parts(string $value, ?CalendarDateFormat $format = null): ?array
    {
        $latin = Digits::toLatin($value);
        if (null !== $format) {
            $matches = $format->match($latin);
        } elseif (!preg_match(self::FLEXIBLE, $latin, $matches)) {
            return null;
        }

        if (!$matches) {
            return null;
        }

        $hour = (int) ($matches['hour'] ?? 0);
        $minute = (int) ($matches['minute'] ?? 0);
        $second = (int) ($matches['second'] ?? 0);
        if ($hour > 23 || $minute > 59 || $second > 59) {
            return null;
        }

        return [
            (int) $matches['year'], (int) $matches['month'], (int) $matches['day'],
            $hour, $minute, $second,
        ];
    }
}
