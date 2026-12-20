<?php

declare(strict_types=1);

namespace Boron\Tests;

use Boron\Calendar;
use Boron\Carbon;
use Boron\CarbonImmutable;
use Boron\Exceptions\InvalidFormatException;
use Boron\Support\CalendarDateFormat;
use PHPUnit\Framework\TestCase;

final class CalendarDateParserTest extends TestCase
{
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

    public function testUnsupportedTokensAreConfigurationErrors(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        new CalendarDateFormat('Y/F/d');
    }
}
