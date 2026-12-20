<?php

declare(strict_types=1);

namespace Boron\Support;

/** @internal */
final class CalendarDateParser
{
    private const FLEXIBLE = '~\A\s*(?<year>\d{1,5})\s*[-/.]\s*(?<month>\d{1,2})\s*[-/.]\s*(?<day>\d{1,2})'
        .'(?:[T\s]+(?<hour>\d{1,2})\s*:\s*(?<minute>\d{1,2})(?:\s*:\s*(?<second>\d{1,2}))?)?\s*\z~u';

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

        return [
            (int) $matches['year'], (int) $matches['month'], (int) $matches['day'],
            (int) ($matches['hour'] ?? 0), (int) ($matches['minute'] ?? 0), (int) ($matches['second'] ?? 0),
        ];
    }
}
