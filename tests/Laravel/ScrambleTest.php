<?php

declare(strict_types=1);

namespace Boron\Tests\Laravel;

use Boron\Laravel\BoronServiceProvider;
use Boron\Laravel\Rules\BoronRules;
use Boron\Laravel\Rules\CalendarDateRule;
use Dedoc\Scramble\Generator;
use Dedoc\Scramble\Scramble;
use Dedoc\Scramble\ScrambleServiceProvider;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\Rule;
use Orchestra\Testbench\TestCase;

final class ScrambleTest extends TestCase
{
    protected function getPackageProviders($app): array
    {
        return [BoronServiceProvider::class, ScrambleServiceProvider::class];
    }

    public function testOpenApiForInlineAndPairedFields(): void
    {
        Route::post('api/events', [EventController::class, 'store']);
        Route::post('api/meetings', [EventController::class, 'meeting']);

        foreach ([Scramble::configure(), Scramble::registerApi('second')] as $config) {
            $spec = app(Generator::class)->generate($config)->spec();
            $schema = $spec['paths']['/events']['post']['requestBody']['content']['application/json']['schema'];
            $props = $schema['properties'];
            self::assertContains('birthday', $schema['required']);
            self::assertSame(['jalali', 'hijri', 'gregorian'], $props['birthday_calendar']['enum']);
            self::assertSame('birthday_calendar', $props['birthday']['x-boron-calendar-from']);
            self::assertStringContainsString('hijri', $props['birthday']['description']);
            self::assertSame(['1403/01/01'], $props['birthday']['examples']);
            self::assertSame(['string', 'null'], $props['day']['type']);
            self::assertSame('jalali', $props['day']['x-boron-calendar']);
            self::assertSame(['Y/m/d', 'd-m-Y'], $props['day']['x-boron-formats']);
            self::assertMatchesRegularExpression('~'.$props['day']['pattern'].'~u', '۰۱-۰۱-۱۴۰۳');
            self::assertContains('jalali', $props['choice']['enum']);

            $meeting = $spec['components']['schemas']['MeetingRequest']['properties'];
            self::assertSame('calendar', $meeting['starts']['x-boron-calendar-from']);
            self::assertStringContainsString('gregorian', $meeting['starts']['description']);
            self::assertSame(['2024-03-20'], $meeting['starts']['examples']);
            self::assertSame('Custom date.', $meeting['custom']['description']);
        }
    }
}

final class EventController
{
    public function store(Request $request): void
    {
        $request->validate([
            'day' => 'nullable|boron_date:shamsi,Y/m/d,d-m-Y',
            'choice' => 'required|boron_calendar',
            ...BoronRules::date('birthday')->standardCalendars()->format('Y/m/d'),
        ]);
    }

    public function meeting(MeetingRequest $request): void
    {
    }
}

final class MeetingRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'starts' => [CalendarDateRule::calendarField('calendar')->format('Y-m-d')],
            'calendar' => [Rule::in(['gregorian', 'jalali'])],
            /** Custom date. */
            'custom' => [CalendarDateRule::hijri()],
        ];
    }
}
