<?php

declare(strict_types=1);

namespace Boron\Tests;

use Boron\CalendarRegistry;
use Boron\Calendars\CalendarInterface;
use Boron\Calendars\JalaliCalendar;
use Boron\Exceptions\UnknownCalendarException;
use PHPUnit\Framework\TestCase;

final class CalendarRegistryTest extends TestCase
{
    protected function tearDown(): void
    {
        CalendarRegistry::setDefaultCalendar('gregorian');
    }

    public function testBuiltInCalendars(): void
    {
        foreach (['gregorian', 'jalali', 'jalali-astronomical', 'hijri'] as $name) {
            self::assertInstanceOf(CalendarInterface::class, CalendarRegistry::get($name));
        }
    }

    public function testAliases(): void
    {
        self::assertFalse(CalendarRegistry::has('persian'));
        self::assertArrayNotHasKey('persian-astronomical', CalendarRegistry::aliases());
        self::assertSame(CalendarRegistry::get('jalali'), CalendarRegistry::get('shamsi'));
        self::assertSame(CalendarRegistry::get('jalali'), CalendarRegistry::get('Jalali'));
        self::assertSame(CalendarRegistry::get('hijri'), CalendarRegistry::get('islamic'));
        self::assertSame(CalendarRegistry::get('hijri'), CalendarRegistry::get('arabic'));
    }

    public function testInstancesAreSingletons(): void
    {
        self::assertSame(CalendarRegistry::get('jalali'), CalendarRegistry::get('jalali'));
    }

    public function testUnknownCalendarThrows(): void
    {
        self::assertFalse(CalendarRegistry::has('klingon'));

        $this->expectException(UnknownCalendarException::class);
        CalendarRegistry::get('klingon');
    }

    public function testCustomRegistration(): void
    {
        CalendarRegistry::register('my-jalali', static fn () => new JalaliCalendar(), ['kh']);

        self::assertTrue(CalendarRegistry::has('my-jalali'));
        self::assertSame(CalendarRegistry::get('my-jalali'), CalendarRegistry::get('kh'));
    }

    public function testCalendarEnumInputs(): void
    {
        foreach (\Boron\Calendar::cases() as $case) {
            self::assertTrue(CalendarRegistry::has($case));
        }

        CalendarRegistry::register(NumericCalendar::Fiscal, new JalaliCalendar());
        self::assertContains('42', CalendarRegistry::availableNames());
        self::assertSame(CalendarRegistry::get('42'), CalendarRegistry::get(NumericCalendar::Fiscal));
        self::assertSame('jalali', CalendarRegistry::canonicalName(BusinessCalendar::Official));
        $date = \Boron\Carbon::fromCalendar(BusinessCalendar::Official, 1403);
        self::assertSame('2024-03-20', $date->toCalendarDateString(PureCalendar::Gregorian));
        self::assertSame('1403-01-01', $date->withCalendar(\Boron\Calendar::Jalali)->toCalendarDateString());
        self::assertSame(extension_loaded('intl'), in_array('jalali-intl', CalendarRegistry::availableNames(), true));
    }

    public function testDefaultCalendar(): void
    {
        self::assertSame('gregorian', CalendarRegistry::getDefaultCalendar()->getName());

        CalendarRegistry::setDefaultCalendar('jalali');

        self::assertSame('jalali', CalendarRegistry::getDefaultCalendar()->getName());
    }
}

enum BusinessCalendar: string
{
    case Official = 'shamsi';
}

enum PureCalendar
{
    case Gregorian;
}

enum NumericCalendar: int
{
    case Fiscal = 42;
}
