<?php

declare(strict_types=1);

namespace Boron\Tests\Laravel;

use Boron\Calendar;
use Boron\Carbon;
use Boron\CarbonImmutable;
use Boron\Exceptions\InvalidCalendarDateException;
use Boron\Exceptions\InvalidFormatException;
use Boron\Exceptions\UnknownCalendarException;
use Boron\Laravel\BoronServiceProvider;
use Boron\Laravel\Concerns\InteractsWithCalendarDates;
use Boron\Laravel\Rules\BoronRules;
use Boron\Laravel\Rules\CalendarDateRule;
use DateTimeZone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Orchestra\Testbench\TestCase;
use ReflectionFunction;
use ReflectionMethod;
use ReflectionProperty;

final class RequestDatesTest extends TestCase
{
    protected function getPackageProviders($app): array
    {
        return [BoronServiceProvider::class];
    }

    public function testTheMacroAndTraitSignaturesMatch(): void
    {
        $macros = (new ReflectionProperty(Request::class, 'macros'))->getValue();
        foreach (['boronDate', 'boronDateImmutable'] as $method) {
            $macro = new ReflectionFunction($macros[$method]);
            $native = new ReflectionMethod(TypedDateRequest::class, $method);
            self::assertSame((string) $native->getReturnType(), (string) $macro->getReturnType());
            self::assertSame(array_map('strval', $native->getParameters()), array_map('strval', $macro->getParameters()));
        }
    }

    public function testInlineRulesAndNamedArguments(): void
    {
        foreach ([Request::class, TypedDateRequest::class] as $class) {
            foreach (['1377/06/30', '۱۳۷۷/۰۶/۳۰', '١٣٧٧/٠٦/٣٠'] as $input) {
                $request = $class::create('/', 'POST', ['dob' => $input]);
                self::assertSame(['dob' => $input], $request->validate(['dob' => 'required|boron_date:jalali,Y/m/d']));
                $date = $request->boronDate(key: 'dob', timezone: 'Asia/Tehran');
                self::assertInstanceOf(Carbon::class, $date);
                self::assertSame('Asia/Tehran', $date->timezoneName);
                self::assertSame('1998-09-21', $date->toDateString());
                self::assertSame('jalali', $date->calendarName);
                $date->addDay();
                $immutable = $request->boronDateImmutable('dob', timezone: new DateTimeZone('UTC'));
                self::assertInstanceOf(CarbonImmutable::class, $immutable);
                self::assertSame('1377-06-30', $immutable->toCalendarDateString());
                self::assertSame($input, $request->input('dob'));
            }
        }
    }

    public function testBothKindsOfFormRequestUseTheExistingValidatorOnce(): void
    {
        foreach ([DateForm::class, TypedDateForm::class] as $class) {
            $request = $class::create('/', 'POST', self::payload());
            $request->setContainer($this->app);
            $request->validateResolved();
            self::assertSame('1998-09-21', $request->inPassedValidation);
            $this->checkDates($request);
            self::assertSame(1, $request->calls);
        }
    }

    public function testInlineAndBagValidationForNestedRules(): void
    {
        $request = Request::create('/', 'POST', self::payload());
        $request->validateWithBag('dates', DateForm::declarations());
        $this->checkDates($request);
    }

    public function testLiteralDottedKeysCannotOverrideNestedCalendarFields(): void
    {
        $data = self::payload();
        $data['events'][0]['day'] = '1403/01/01';
        $data['events.0.day_calendar'] = 'gregorian';
        $data['events.0.day'] = '2020/01/01';

        foreach ([Request::class, TypedDateForm::class] as $class) {
            $request = $class::create('/', 'POST', [], [], [], ['CONTENT_TYPE' => 'application/json'], json_encode($data, JSON_THROW_ON_ERROR));
            if ($request instanceof FormRequest) {
                $request->setContainer($this->app);
                $request->validateResolved();
                $validated = $request->validated();
            } else {
                $validated = $request->validate(DateForm::declarations());
            }

            self::assertSame('jalali', $validated['events'][0]['day_calendar']);
            self::assertSame('jalali', $request->boronDate('events.0.day')->calendarName);
            self::assertSame('2024-03-20', $request->boronDateImmutable('events.0.day')->toDateString());
        }
    }

    public function testIsolationAndRevalidation(): void
    {
        $one = Request::create('/', 'POST', ['date' => '1403/01/01', 'other' => 'x']);
        $two = Request::create('/', 'POST', $one->all());
        $one->validate(['date' => 'boron_date:jalali']);
        $one->validate(['other' => 'string']);
        Validator::make($one->all(), ['date' => 'boron_date:hijri'])->validate();
        self::assertSame('gregorian', $two->boronDate('date')->calendarName);
        self::assertSame('jalali', $one->boronDate('date')->calendarName);
        try {
            $one->validate(['date' => 'boron_date:hijri', 'missing' => 'required'], ['missing.required' => 'Oops']);
            self::fail('Expected validation failure');
        } catch (ValidationException $exception) {
            self::assertSame(['Oops'], $exception->errors()['missing']);
        }
        self::assertSame('jalali', $one->boronDate('date')->calendarName);
        $one->validate(['date' => CalendarDateRule::hijri()]);
        self::assertSame('hijri', $one->boronDate('date')->calendarName);
        $one->validate(['date' => 'string']);
        self::assertSame('gregorian', $one->boronDate('date')->calendarName);
    }

    public function testOverlappingWildcardsKeepTheEffectiveDateRule(): void
    {
        foreach (['boron_date:jalali,d/m/Y', CalendarDateRule::jalali()->format('d/m/Y')] as $rule) {
            $request = Request::create('/', 'POST', ['events' => [['day' => '01/01/1403']]]);
            $calls = 0;
            $request->validate([
                'events.*.day' => [$rule],
                'events.0.*' => ['required', function () use (&$calls) {
                    ++$calls;
                }],
            ]);

            self::assertSame('2024-03-20', $request->boronDate('events.0.day')->toDateString());
            self::assertSame('jalali', $request->boronDateImmutable('events.0.day')->calendarName);
            self::assertSame(1, $calls);
        }
    }

    public function testConcreteRulesAndRevalidationFollowLaravelWildcardPrecedence(): void
    {
        $request = Request::create('/', 'POST', ['events' => [
            ['day' => '1403/01/01'],
            ['day' => '1403/01/02'],
        ]]);
        $request->validate([
            'events.*.day' => 'boron_date:jalali',
            'events.0.day' => 'required',
        ]);
        self::assertSame('gregorian', $request->boronDate('events.0.day')->calendarName);
        self::assertSame('jalali', $request->boronDate('events.1.day')->calendarName);

        $request->validate(['events.*.day' => 'string']);
        self::assertSame('gregorian', $request->boronDate('events.1.day')->calendarName);
    }

    public function testExplicitArgumentsAndMissingInput(): void
    {
        $request = Request::create('/', 'POST', ['blank' => '  ', 'nil' => null, 'd' => '31/02/1403', 't' => '1403/01/01 24:01']);
        foreach (['absent', 'blank', 'nil'] as $key) {
            self::assertNull($request->boronDate($key));
            self::assertNull($request->boronDateImmutable($key));
        }
        $date = $request->boronDate('d', Calendar::Jalali, ['m/d/Y', 'd/m/Y']);
        self::assertSame('1403-02-31', $date->toCalendarDateString());
        $this->expectException(InvalidFormatException::class);
        $request->boronDate('t', 'jalali');
    }

    public function testInvalidDateIsNotNormalized(): void
    {
        $request = Request::create('/', 'POST', ['date' => '1404/12/30']);
        $this->expectException(InvalidCalendarDateException::class);
        $request->boronDateImmutable('date', 'jalali');
    }

    public function testChangesToSelectorCannotSilentlyFallBackToTheDefault(): void
    {
        $request = Request::create('/', 'POST', ['date' => '1403/01/01', 'cal' => 'jalali']);
        $request->validate(['date' => 'boron_date:@cal']);
        $request->merge(['cal' => 'bogus']);
        $this->expectException(UnknownCalendarException::class);
        $request->boronDate('date');
    }

    private static function payload(): array
    {
        return [
            'dob' => '۳۰/۰۶/۱۳۷۷',
            'calendar' => 'gregorian',
            'meeting' => '20-03-2024 12:30',
            'events' => [
                ['day' => '1403/02/31', 'day_calendar' => 'jalali'],
                ['day' => '2024/02/29', 'day_calendar' => 'gregorian'],
            ],
        ];
    }

    private function checkDates(Request $request): void
    {
        self::assertSame('1998-09-21', $request->boronDate('dob')->toDateString());
        self::assertSame('2024-03-20 12:30:00', $request->boronDateImmutable('meeting')->toDateTimeString());
        self::assertSame('jalali', $request->boronDate('events.0.day')->calendarName);
        self::assertSame('gregorian', $request->boronDate('events.1.day')->calendarName);
        self::assertSame('gregorian', $request->boronDate('dob', calendar: Calendar::Gregorian)->calendarName);
        $request->merge(['dob' => '1377-06-30']);
        self::assertSame('1998-09-21', $request->boronDate('dob', format: 'Y-m-d')->toDateString());
    }
}

final class TypedDateRequest extends Request
{
    use InteractsWithCalendarDates;
}

class DateForm extends FormRequest
{
    public int $calls = 0;
    public string $inPassedValidation;

    public static function declarations(): array
    {
        return [
            'dob' => 'required|boron_date:jalali,Y/m/d,d/m/Y',
            'calendar' => 'boron_calendar',
            'meeting' => [CalendarDateRule::calendarField('calendar')->format('d-m-Y H:i')],
            ...BoronRules::date('events.*.day')->standardCalendars()->format('Y/m/d'),
        ];
    }

    public function rules(): array
    {
        ++$this->calls;

        return self::declarations();
    }

    protected function passedValidation(): void
    {
        $this->inPassedValidation = $this->boronDate('dob')->toDateString();
    }
}

final class TypedDateForm extends DateForm
{
    use InteractsWithCalendarDates;
}
