<?php

declare(strict_types=1);

namespace Boron\Support;

use BackedEnum;
use UnitEnum;

/** @internal */
final class CalendarName
{
    public static function normalize(UnitEnum|string $calendar): string
    {
        $name = match (true) {
            $calendar instanceof BackedEnum => (string) $calendar->value,
            $calendar instanceof UnitEnum => $calendar->name,
            default => $calendar,
        };

        return strtolower(trim($name));
    }

    private function __construct()
    {
    }
}
