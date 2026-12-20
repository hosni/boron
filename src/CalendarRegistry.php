<?php

declare(strict_types=1);

namespace Boron;

use Boron\Calendars\CalendarInterface;
use Boron\Calendars\GregorianCalendar;
use Boron\Calendars\HijriCalendar;
use Boron\Calendars\IcuCalendar;
use Boron\Calendars\JalaliCalendar;
use Boron\Calendars\PersianAstronomicalCalendar;
use Boron\Exceptions\IntlExtensionNotLoadedException;
use Boron\Exceptions\UnknownCalendarException;
use Boron\Support\CalendarName;
use Closure;
use UnitEnum;

/**
 * Central registry of calendar drivers.
 *
 * Calendars are registered lazily (as factories) and resolved by name or
 * alias. You can register your own calendars:
 *
 *     CalendarRegistry::register('buddhist', static fn () => new IcuCalendar('buddhist'));
 */
final class CalendarRegistry
{
    /** @var array<string, Closure(): CalendarInterface> */
    private static array $factories = [];

    /** @var array<string, CalendarInterface> */
    private static array $instances = [];

    /** @var array<string, string> alias => canonical name */
    private static array $aliases = [];

    private static bool $bootstrapped = false;

    private static CalendarInterface|string $defaultCalendar = 'gregorian';

    private static string $defaultLocale = 'en';

    /**
     * Default calendar used by Boron instances that don't set one explicitly.
     */
    public static function setDefaultCalendar(string|UnitEnum|CalendarInterface $calendar): void
    {
        if (\is_string($calendar) || $calendar instanceof UnitEnum) {
            // Resolve eagerly so invalid names fail fast.
            $calendar = self::get($calendar);
        }

        self::$defaultCalendar = $calendar;
    }

    public static function getDefaultCalendar(): CalendarInterface
    {
        return self::resolve(self::$defaultCalendar);
    }

    /**
     * Default locale used for month names ("en", "fa", "ar", ...).
     */
    public static function setDefaultLocale(string $locale): void
    {
        self::$defaultLocale = $locale;
    }

    public static function getDefaultLocale(): string
    {
        return self::$defaultLocale;
    }

    /**
     * @param Closure(): CalendarInterface $factory
     * @param list<string|UnitEnum>        $aliases
     */
    public static function register(string|UnitEnum $name, Closure|CalendarInterface $factory, array $aliases = []): void
    {
        self::bootstrap();

        $name = CalendarName::normalize($name);

        if ($factory instanceof CalendarInterface) {
            self::$instances[$name] = $factory;
        } else {
            self::$factories[$name] = $factory;
            unset(self::$instances[$name]);
        }

        foreach ($aliases as $alias) {
            self::$aliases[CalendarName::normalize($alias)] = $name;
        }
    }

    public static function get(string|UnitEnum $name): CalendarInterface
    {
        $key = self::canonicalName($name);

        if (isset(self::$instances[$key])) {
            return self::$instances[$key];
        }

        if (!isset(self::$factories[$key])) {
            throw UnknownCalendarException::forName($key, self::names());
        }

        return self::$instances[$key] = (self::$factories[$key])();
    }

    public static function resolve(string|UnitEnum|CalendarInterface $calendar): CalendarInterface
    {
        return $calendar instanceof CalendarInterface ? $calendar : self::get($calendar);
    }

    public static function has(string|UnitEnum $name): bool
    {
        $key = self::canonicalName($name);

        return isset(self::$instances[$key]) || isset(self::$factories[$key]);
    }

    /**
     * @return list<string> canonical names of the registered calendars
     */
    public static function names(): array
    {
        self::bootstrap();

        return array_map('strval', array_values(array_unique([
            ...array_keys(self::$factories),
            ...array_keys(self::$instances),
        ])));
    }

    public static function gregorian(): GregorianCalendar
    {
        $calendar = self::get(Calendar::Gregorian);
        if (!$calendar instanceof GregorianCalendar) {
            throw new \LogicException('The gregorian driver must extend GregorianCalendar.');
        }

        return $calendar;
    }

    /** @return list<string> */
    public static function availableNames(): array
    {
        return array_values(array_filter(self::names(), static function (string $name): bool {
            try {
                self::get($name);

                return true;
            } catch (IntlExtensionNotLoadedException|UnknownCalendarException) {
                return false;
            }
        }));
    }

    /** @return array<string, string> alias => registered name */
    public static function aliases(): array
    {
        self::bootstrap();

        return self::$aliases;
    }

    public static function canonicalName(string|UnitEnum $name): string
    {
        self::bootstrap();
        $key = CalendarName::normalize($name);

        return self::$aliases[$key] ?? $key;
    }

    private static function bootstrap(): void
    {
        if (self::$bootstrapped) {
            return;
        }

        self::$bootstrapped = true;

        self::register(Calendar::Gregorian, static fn () => new GregorianCalendar(), ['miladi', 'gregory']);

        self::register(
            Calendar::Jalali,
            static fn () => new JalaliCalendar(),
            ['persian', 'shamsi', 'solar-hijri', 'jalaali'],
        );

        self::register(
            Calendar::JalaliAstronomical,
            static fn () => new PersianAstronomicalCalendar(),
            ['persian-astronomical'],
        );

        self::register(
            Calendar::Hijri,
            static fn () => new HijriCalendar(),
            ['islamic', 'arabic', 'lunar-hijri', 'ghamari', 'islamic-tabular'],
        );

        // ICU-backed drivers (require ext-intl; they fail lazily on resolve).
        self::register(
            Calendar::JalaliIntl,
            static fn () => new IcuCalendar('persian', 'jalali-intl'),
            ['persian-intl', 'shamsi-intl'],
        );

        self::register(
            Calendar::HijriIntl,
            static fn () => new IcuCalendar('islamic-civil', 'hijri-intl'),
            ['islamic-civil'],
        );

        self::register(
            Calendar::HijriUmalqura,
            static fn () => new IcuCalendar('islamic-umalqura', 'hijri-umalqura'),
            ['islamic-umalqura', 'umalqura'],
        );

        self::register(
            Calendar::HijriAstronomical,
            static fn () => new IcuCalendar('islamic', 'hijri-astronomical'),
            ['islamic-astronomical'],
        );

        self::register(
            Calendar::GregorianIntl,
            static fn () => new IcuCalendar('gregorian', 'gregorian-intl'),
        );
    }

    private function __construct()
    {
    }
}
