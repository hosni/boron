<?php

declare(strict_types=1);

namespace Boron\Laravel\Concerns;

use Boron\Calendars\CalendarInterface;
use Boron\Carbon;
use Boron\CarbonImmutable;
use Boron\Laravel\Support\RequestDates;
use DateTimeZone;
use Illuminate\Http\Request;
use UnitEnum;

/**
 * Native declarations for autocomplete on custom Laravel requests.
 *
 * @phpstan-require-extends Request
 */
trait InteractsWithCalendarDates
{
    /** @param list<string>|string|null $format */
    public function boronDate(
        string $key,
        CalendarInterface|UnitEnum|string|null $calendar = null,
        array|string|null $format = null,
        DateTimeZone|string|null $timezone = null,
    ): ?Carbon {
        return app(RequestDates::class)->read($this, Carbon::class, $key, $calendar, $format, $timezone);
    }

    /** @param list<string>|string|null $format */
    public function boronDateImmutable(
        string $key,
        CalendarInterface|UnitEnum|string|null $calendar = null,
        array|string|null $format = null,
        DateTimeZone|string|null $timezone = null,
    ): ?CarbonImmutable {
        return app(RequestDates::class)->read($this, CarbonImmutable::class, $key, $calendar, $format, $timezone);
    }
}
