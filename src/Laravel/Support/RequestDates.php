<?php

declare(strict_types=1);

namespace Boron\Laravel\Support;

use Boron\CalendarRegistry;
use Boron\Calendars\CalendarInterface;
use Boron\Carbon;
use Boron\CarbonImmutable;
use Boron\Exceptions\InvalidFormatException;
use Boron\Laravel\Rules\CalendarDateRule;
use Boron\Support\CalendarDateFormat;
use Boron\Support\CalendarDateParser;
use DateTimeZone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Validation\InvokableValidationRule;
use Illuminate\Validation\ValidationRuleParser;
use Illuminate\Validation\Validator;
use InvalidArgumentException;
use UnitEnum;
use WeakMap;

/** @internal */
final class RequestDates
{
    /** @param array<array-key, mixed> $rules */
    private static function find(array $rules): CalendarDateRule|string|null
    {
        foreach ($rules as $rule) {
            if ($rule instanceof InvokableValidationRule) {
                $rule = $rule->invokable();
            }
            if ($rule instanceof CalendarDateRule) {
                return (clone $rule)->setData([]);
            }
            if (is_string($rule) && preg_match('/^boron_date(?::|$)/i', $rule)) {
                return $rule;
            }
        }

        return null;
    }

    /** @var WeakMap<Request, array<array-key, CalendarDateRule|string>> */
    private WeakMap $inline;

    public function __construct()
    {
        $this->inline = new WeakMap();
    }

    /**
     * Keep only date declarations. In particular, a DataAwareRule can hold
     * the entire input, so detach it before keeping it for later reads.
     *
     * @param array<array-key, mixed> $rules
     * @param array<array-key, mixed> $validated
     */
    public function remember(Request $request, array $rules, array $validated): void
    {
        $dates = $this->inline[$request] ?? [];
        $declarations = [];
        $hasDates = (bool) $dates;
        foreach ($rules as $attribute => $declaration) {
            $rule = self::find(is_string($declaration) ? explode('|', $declaration) : Arr::wrap($declaration));
            $declarations[$attribute] = Arr::wrap($rule);
            $hasDates = $hasDates || null !== $rule;
        }

        if (!$hasDates) {
            return;
        }

        // Let Laravel merge overlapping wildcards and concrete keys. Keep empty
        // declarations for precedence, without compiling application rules twice.
        $expanded = (new ValidationRuleParser($validated))->explode($declarations);
        foreach ($expanded->rules as $key => $rulesForKey) {
            unset($dates[$key]);
            $rule = self::find($rulesForKey);
            if (null !== $rule && Arr::has($validated, $key)) {
                $dates[$key] = $rule;
            }
        }

        $this->inline[$request] = $dates;
    }

    /**
     * @template T of Carbon|CarbonImmutable
     *
     * @param class-string<T>          $class
     * @param list<string>|string|null $format
     *
     * @return T|null
     */
    public function read(
        Request $request,
        string $class,
        string $key,
        CalendarInterface|UnitEnum|string|null $calendar,
        array|string|null $format,
        DateTimeZone|string|null $timezone,
    ): Carbon|CarbonImmutable|null {
        $value = $request->input($key);
        if (null === $value || (is_string($value) && '' === trim($value))) {
            return null;
        }

        $rule = $this->ruleFor($request, $key);
        $driver = null === $calendar
            ? ($rule?->resolveCalendar($key, $request->all()) ?? CalendarRegistry::getDefaultCalendar())
            : CalendarRegistry::resolve($calendar);

        if (!is_string($value)) {
            throw new InvalidFormatException("Expected a date string for \"$key\".");
        }

        if ([] === $format) {
            throw new InvalidArgumentException('Provide at least one date format.');
        }

        $formats = null === $format
            ? ($rule?->formats() ?? [])
            : array_map(static fn (string $item) => new CalendarDateFormat($item), (array) $format);

        $parts = CalendarDateParser::validParts($driver, $value, $formats);

        return $class::fromCalendar($driver, ...$parts, timezone: $timezone);
    }

    private function ruleFor(Request $request, string $key): ?CalendarDateRule
    {
        $rule = $this->inline[$request][$key] ?? null;
        if (null === $rule && $request instanceof FormRequest) {
            // The validator is protected. Only read the existing instance:
            // calling getValidatorInstance() could execute rules() again.
            $validator = (function () {
                return $this->validator;
            })->call($request);
            if ($validator instanceof Validator) {
                $rule = self::find($validator->getRules()[$key] ?? []);
            }
        }

        if (is_string($rule)) {
            [, $parameters] = ValidationRuleParser::parse($rule);

            return CalendarDateRule::fromParameters($parameters);
        }

        return $rule;
    }
}
