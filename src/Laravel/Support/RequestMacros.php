<?php

declare(strict_types=1);

namespace Boron\Laravel\Support;

use Boron\Calendars\CalendarInterface;
use Boron\Carbon;
use Boron\CarbonImmutable;
use Boron\Laravel\Concerns\InteractsWithCalendarDates;
use Closure;
use DateTimeZone;
use Illuminate\Foundation\Providers\FoundationServiceProvider;
use Illuminate\Http\Request;
use ReflectionFunction;
use UnitEnum;

/** @internal Access Laravel's protected macro registry without replacing custom validators. */
final class RequestMacros extends Request
{
    // PHPStan reflects these same native signatures for the request macros.
    use InteractsWithCalendarDates;

    public static function register(): void
    {
        Request::macro('boronDate', function (
            string $key,
            CalendarInterface|UnitEnum|string|null $calendar = null,
            array|string|null $format = null,
            DateTimeZone|string|null $timezone = null,
        ): ?Carbon {
            return app(RequestDates::class)->read($this, Carbon::class, $key, $calendar, $format, $timezone);
        });

        Request::macro('boronDateImmutable', function (
            string $key,
            CalendarInterface|UnitEnum|string|null $calendar = null,
            array|string|null $format = null,
            DateTimeZone|string|null $timezone = null,
        ): ?CarbonImmutable {
            return app(RequestDates::class)->read($this, CarbonImmutable::class, $key, $calendar, $format, $timezone);
        });

        // Laravel's inline validate() returns the data and discards the validator.
        // Delegate the original call intact, including Precognition and messages.
        $validate = self::$macros['validate'] ?? null;
        if (!$validate instanceof Closure || FoundationServiceProvider::class !== (new ReflectionFunction($validate))->getClosureScopeClass()?->getName()) {
            return;
        }

        Request::macro('validate', function (array $rules, ...$params) use ($validate) {
            $validated = $validate->call($this, $rules, ...$params);
            app(RequestDates::class)->remember($this, $rules, $validated);

            return $validated;
        });
    }
}
