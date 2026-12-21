<?php

declare(strict_types=1);

namespace Boron\Tests;

use Boron\Calendar;
use Boron\Carbon;
use Boron\CarbonImmutable;
use Boron\Exceptions\InvalidFormatException;
use Boron\Support\CalendarDateFormat;
use InvalidArgumentException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class CalendarDateParserTest extends TestCase
{
    public static function malformedDates(): iterable
    {
        yield ['1403-01/01'];
        yield ['۱۴۰۳/۰۱.۰۱'];
        yield ['1403-01-01TTT12:31'];
        yield ['1403/01/01T T12:31'];
        yield ['1403/01/01 24:00'];
        yield ['1403.01.01 12:60'];
        yield ['1403-1-1T12:30:60'];
    }

    #[DataProvider('malformedDates')]
    public function testFlexibleParsingRejectsMalformedDates(string $value): void
    {
        $this->expectException(InvalidFormatException::class);
        Carbon::parseFromCalendar('jalali', $value);
    }

    public function testFlexibleParsingPreservesSupportedDateAndTimeSeparators(): void
    {
        foreach (['۱۴۰۳/۱/۱T۲۳:۵۹:۵۹', '1403 - 01 - 01 23:59:59', '1403.1.1 23:59:59'] as $value) {
            $date = CarbonImmutable::parseFromCalendar('jalali', $value, 'UTC');
            self::assertSame('2024-03-20 23:59:59', $date->toDateTimeString());
        }
    }

    public function testParsingStrictDatesAndLocalizedTimes(): void
    {
        foreach ([Carbon::class, CarbonImmutable::class] as $class) {
            $date = $class::createFromCalendarFormat(Calendar::Jalali, 'd/m/Y\TH:i:s', '۳۱/۰۲/۱۴۰۳T٢٣:٥٩:٤٥', 'UTC');
            self::assertInstanceOf($class, $date);
            self::assertSame('1403-02-31 23:59:45', $date->toCalendarDateTimeString());
            self::assertSame('UTC', $date->timezoneName);
            self::assertSame('2024-03-20', $class::createFromCalendarFormat('jalali', 'Y.n.j', '1403.1.1')->toDateString());
        }
    }

    public function testSchemaAndParserRespectWidthAndTimeBounds(): void
    {
        $format = new CalendarDateFormat('Y/m/d H:i');
        foreach (['۱۴۰۳/۰۱/۰۱ ۲۳:۱۲' => true, '1403/1/1 02:23' => false, '1403/01/01 24:01' => false] as $value => $valid) {
            self::assertSame($valid, (bool) preg_match('~^'.$format->schemaPattern().'$~u', $value));
        }

        $this->expectException(InvalidFormatException::class);
        Carbon::createFromCalendarFormat('gregorian', 'Y/m/d H:i', '2001/12/12 24:01');
    }

    public static function ambiguousFormats(): iterable
    {
        yield ['Ynj'];
        yield ['jnY'];
        yield ['nYj'];
        yield ['Yn1j'];
    }

    #[DataProvider('ambiguousFormats')]
    public function testUnpaddedFieldsRequireASeparator(string $format): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('separator');
        new CalendarDateFormat($format);
    }

    public function testUnambiguousNumericFormatsRoundTrip(): void
    {
        $date = CarbonImmutable::fromJalali(1403, 1, 11);
        foreach (['Ymd', 'Ynd', 'Ymj', 'Yn-j', 'j/n/Y', 'Yn\Tj'] as $format) {
            $value = $date->calendarFormat($format);
            $parsed = CarbonImmutable::createFromCalendarFormat('jalali', $format, $value);
            self::assertSame('1403-01-11', $parsed->toCalendarDateString());
        }
    }

    public function testUnsupportedTokensAreConfigurationErrors(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new CalendarDateFormat('Y/F/d');
    }
}
