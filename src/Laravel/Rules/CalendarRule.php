<?php

declare(strict_types=1);

namespace Boron\Laravel\Rules;

use Boron\Calendar;
use Boron\CalendarRegistry;
use Boron\Calendars\CalendarInterface;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use InvalidArgumentException;
use UnitEnum;

final class CalendarRule implements ValidationRule
{
    public static function available(): self
    {
        return new self(CalendarRegistry::availableNames());
    }

    public static function standard(): self
    {
        return self::only(Calendar::Jalali, Calendar::Hijri, Calendar::Gregorian);
    }

    public static function only(CalendarInterface|UnitEnum|string ...$calendars): self
    {
        if (!$calendars) {
            throw new InvalidArgumentException('Select at least one calendar.');
        }

        $names = [];
        foreach ($calendars as $calendar) {
            $name = $calendar instanceof CalendarInterface ? $calendar->getName() : $calendar;
            CalendarRegistry::get($name);
            $names[] = CalendarRegistry::canonicalName($name);
        }

        return new self(array_values(array_unique($names)));
    }

    public static function except(CalendarInterface|UnitEnum|string ...$calendars): self
    {
        return new self(array_values(array_diff(CalendarRegistry::availableNames(), self::only(...$calendars)->names)));
    }

    /** @param class-string<UnitEnum> $enum */
    public static function fromEnum(string $enum): self
    {
        return self::only(...$enum::cases());
    }

    /** @param list<string> $names */
    private function __construct(private readonly array $names)
    {
    }

    public function withAliases(): self
    {
        $names = $this->names;
        foreach (CalendarRegistry::aliases() as $alias => $name) {
            if (in_array($name, $this->names, true)) {
                $names[] = (string) $alias;
            }
        }

        return new self(array_values(array_unique($names)));
    }

    /** @return list<string> */
    public function names(): array
    {
        return $this->names;
    }

    public function passes(mixed $value): bool
    {
        return is_string($value) && in_array($value, $this->names, true);
    }

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (!$this->passes($value)) {
            $fail('boron::validation.calendar')->translate();
        }
    }
}
