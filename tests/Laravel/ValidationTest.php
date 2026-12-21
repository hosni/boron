<?php

declare(strict_types=1);

namespace Boron\Tests\Laravel;

use Boron\Calendar;
use Boron\CalendarRegistry;
use Boron\Carbon;
use Boron\Exceptions\UnknownCalendarException;
use Boron\Laravel\BoronServiceProvider;
use Boron\Laravel\Rules\BoronRules;
use Boron\Laravel\Rules\CalendarDateRule;
use Boron\Laravel\Rules\CalendarRule;
use Illuminate\Support\Facades\Validator;
use Orchestra\Testbench\TestCase;

enum AppCalendar: string
{
    case Official = 'shamsi';
    case Civil = 'gregorian';
}

final class ValidationTest extends TestCase
{
    protected function getPackageProviders($app): array
    {
        return [BoronServiceProvider::class];
    }

    protected function tearDown(): void
    {
        Carbon::setDefaultCalendar('gregorian');
        parent::tearDown();
    }

    public function testCalendarSelection(): void
    {
        $selection = CalendarRule::fromEnum(AppCalendar::class);
        self::assertSame(['jalali', 'gregorian'], $selection->names());
        self::assertTrue($selection->withAliases()->passes('shamsi'));
        self::assertFalse($selection->passes('shamsi'));
        self::assertFalse($selection->withAliases()->passes('persian'));
        self::assertFalse(CalendarRule::except(Calendar::Gregorian)->passes('gregorian'));
        self::assertTrue(CalendarRule::standard()->passes('hijri'));
        self::assertTrue(Validator::make(['c' => 'jalali'], ['c' => 'boron_calendar'])->passes());
        self::assertFalse(Validator::make(['c' => 'jalaaali'], ['c' => [$selection]])->passes());
        self::assertSame(CalendarRegistry::availableNames(), CalendarRule::available()->names());
        $this->expectException(UnknownCalendarException::class);
        CalendarRule::only('jalaaali');
    }

    public function testFlexibleAndStrictValidation(): void
    {
        Carbon::setDefaultCalendar(Calendar::Jalali);
        foreach (['1403/02/31', '۱۴۰۳/۱۲/۳۰', '1403.1.1 23:59:59', '1403-1-1T12:31'] as $input) {
            $validator = Validator::make(['d' => $input], ['d' => 'required|boron_date']);
            self::assertSame($input, $validator->validated()['d']);
        }

        foreach ([
            '1404/12/30', '1403/13/01', '1403-01/01', '1403-01-01TTT12:31',
            '1403/01/01 24:15', '1403-01-01T15:60', '1403/01/01 ३:१२', [], 5,
        ] as $input) {
            self::assertTrue(Validator::make(['d' => $input], ['d' => ['boron_date:jalali']])->fails());
        }

        foreach (['boron_date:jalali,Y/m/d,d-m-Y', CalendarDateRule::calendar(AppCalendar::Official)->format('Y/m/d', 'd-m-Y')] as $rule) {
            foreach (['31-02-1403', '١٤٠٣/٠٢/٣١'] as $input) {
                self::assertTrue(Validator::make(['d' => $input], ['d' => [$rule]])->passes());
            }
            self::assertFalse(Validator::make(['d' => '1403/2/31'], ['d' => [$rule]])->passes());
        }

        self::assertTrue(Validator::make(['d' => null], ['d' => ['nullable', CalendarDateRule::hijri()]])->passes());
        self::assertFalse(Validator::make(['d' => '1445-09-31'], ['d' => [CalendarDateRule::hijri()]])->passes());
    }

    public function testCalendarReferencesFollowEachArrayItem(): void
    {
        $data = ['items' => [
            ['date' => '1403/02/31', 'date_calendar' => 'jalali'],
            ['date' => '1403/02/31', 'date_calendar' => 'gregorian'],
            ['date' => '1403/01/01', 'date_calendar' => 'nope'],
            ['date' => '1403/01/01'],
        ]];

        foreach (['boron_date:@', 'boron_date:@items.*.date_calendar', CalendarDateRule::autoDetectCalendarField(), CalendarDateRule::calendarField('items.*.date_calendar')] as $rule) {
            $result = Validator::make($data, ['items.*.date' => [$rule]]);
            self::assertSame(['items.1.date', 'items.2.date', 'items.3.date'], $result->errors()->keys());
        }
    }

    public function testLocalizedMessagesAndUserOverrides(): void
    {
        foreach (['en' => 'valid date', 'fa' => 'تاریخ', 'ar' => 'تاريخ'] as $locale => $expected) {
            $this->app->setLocale($locale);
            foreach (['boron_date:jalali,Y/m/d', CalendarDateRule::jalali()->format('Y/m/d')] as $rule) {
                $error = Validator::make(['day' => 'bad'], ['day' => [$rule]])->errors()->first('day');
                self::assertStringContainsString($expected, $error);
                self::assertStringContainsString('Y/m/d', $error);
                self::assertStringNotContainsString(':attribute', $error);
            }
        }
        self::assertSame('Oops', Validator::make(['day' => 'bad'], ['day' => 'boron_date'], ['day.boron_date' => 'Oops'])->errors()->first());
    }

    public function testPairedFields(): void
    {
        $rules = [...BoronRules::date('birthday')->calendarsFromEnum(AppCalendar::class)->format('Y/m/d')->required()];
        self::assertSame(['birthday', 'birthday_calendar'], array_keys($rules));
        self::assertSame(['birthday', 'birthday_calendar'], Validator::make([], $rules)->errors()->keys());
        self::assertTrue(Validator::make(['birthday' => '1403/02/31', 'birthday_calendar' => 'jalali'], $rules)->passes());
        self::assertFalse(Validator::make(['birthday' => '1403/01/01', 'birthday_calendar' => 'hijri'], $rules)->passes());
        self::assertFalse(Validator::make(['birthday' => '1403-01-01', 'birthday_calendar' => 'jalali'], $rules)->passes());
    }

    public function testNullablePairsAreRequiredTogetherPerItem(): void
    {
        $rules = BoronRules::date('events.*.date')->standardCalendars()->nullable()->rules();
        $data = ['events' => [
            [],
            ['date' => null, 'date_calendar' => null],
            ['date' => '1403/02/31', 'date_calendar' => 'jalali'],
            ['date_calendar' => 'gregorian'],
            ['date' => '2024/03/20'],
        ]];
        $errors = Validator::make($data, $rules)->errors();
        self::assertTrue($errors->has('events.3.date'));
        self::assertTrue($errors->has('events.4.date_calendar'));
        self::assertFalse($errors->hasAny(['events.0.*', 'events.1.*', 'events.2.*']));
    }

    public function testCalendarConfigurationAndSubmittedNamesAreHandledSeparately(): void
    {
        $rules = ['d' => [CalendarDateRule::calendarField('settings.kind')]];
        foreach ([[], ['kind' => []], ['kind' => 'unregistered']] as $settings) {
            self::assertFalse(Validator::make(['settings' => $settings, 'd' => '2024/01/01'], $rules)->passes());
        }
        self::assertTrue(Validator::make(['settings' => ['kind' => 'jalali'], 'd' => '1403/02/31'], $rules)->passes());

        $icu = ['settings' => ['kind' => 'hijri-umalqura'], 'd' => '1445/09/01'];
        self::assertSame(extension_loaded('intl'), Validator::make($icu, $rules)->passes());

        $this->expectException(UnknownCalendarException::class);
        CalendarDateRule::calendar('unregistered');
    }

    public function testGregorianLeapDatesAndStrictTimes(): void
    {
        $rules = ['d' => 'boron_date:gregorian,Y-m-d H:i:s'];
        self::assertTrue(Validator::make(['d' => '2024-02-29 23:59:59'], $rules)->passes());
        foreach (['2023-02-29 00:00:00', '2024-02-29 22:60:00', '2024-02-29 23:00:60'] as $invalid) {
            self::assertTrue(Validator::make(['d' => $invalid], $rules)->fails());
        }
    }
}
