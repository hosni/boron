<?php

declare(strict_types=1);

namespace Boron\Laravel\Rules;

use Boron\Calendar;
use Boron\CalendarRegistry;
use Boron\Calendars\CalendarInterface;
use Boron\Exceptions\IntlExtensionNotLoadedException;
use Boron\Exceptions\InvalidCalendarDateException;
use Boron\Exceptions\InvalidFormatException;
use Boron\Exceptions\UnknownCalendarException;
use Boron\Exceptions\UnsupportedCalendarRangeException;
use Boron\Support\CalendarDateFormat;
use Boron\Support\CalendarDateParser;
use Closure;
use Illuminate\Contracts\Validation\DataAwareRule;
use Illuminate\Contracts\Validation\ValidationRule;
use InvalidArgumentException;
use UnitEnum;

final class CalendarDateRule implements ValidationRule, DataAwareRule
{
    public static function calendar(CalendarInterface|UnitEnum|string|null $calendar = null): self
    {
        if (null === $calendar || $calendar instanceof CalendarInterface) {
            return new self($calendar);
        }

        CalendarRegistry::get($calendar);

        return new self(CalendarRegistry::canonicalName($calendar));
    }

    public static function jalali(): self
    {
        return self::calendar(Calendar::Jalali);
    }

    public static function hijri(): self
    {
        return self::calendar(Calendar::Hijri);
    }

    public static function gregorian(): self
    {
        return self::calendar(Calendar::Gregorian);
    }

    public static function calendarField(string $field): self
    {
        if ('' === trim($field)) {
            throw new InvalidArgumentException('A calendar field name is required.');
        }

        return new self(field: $field);
    }

    public static function autoDetectCalendarField(): self
    {
        return new self(automatic: true);
    }

    /** @internal Laravel string syntax, shared with Scramble. */
    public static function fromParameters(array $parameters): self
    {
        $name = array_shift($parameters);
        $rule = match (true) {
            '@' === $name => self::autoDetectCalendarField(),
            str_starts_with($name ?? '', '@') => self::calendarField(substr($name, 1)),
            default => self::calendar($name),
        };

        return $parameters ? $rule->format(...$parameters) : $rule;
    }
    private array $data = [];

    /** @var list<CalendarDateFormat> */
    private array $formats = [];

    private function __construct(
        private readonly CalendarInterface|string|null $calendar = null,
        private readonly ?string $field = null,
        private readonly bool $automatic = false,
    ) {
    }

    public function format(string $first, string ...$others): self
    {
        $rule = clone $this;
        $rule->formats = array_map(static fn (string $format) => new CalendarDateFormat($format), [$first, ...$others]);

        return $rule;
    }

    public function setData(array $data): static
    {
        $this->data = $data;

        return $this;
    }

    public function fieldFor(string $attribute): ?string
    {
        if ($this->automatic) {
            return $attribute.'_calendar';
        }

        if (null === $this->field || !str_contains($this->field, '*')) {
            return $this->field;
        }

        $segments = explode('.', $this->field);
        $path = explode('.', $attribute);
        foreach ($segments as $index => $segment) {
            if ('*' === $segment) {
                $segments[$index] = $path[$index] ?? '*';
            }
        }

        return implode('.', $segments);
    }

    /** @return list<CalendarDateFormat> */
    public function formats(): array
    {
        return $this->formats;
    }

    public function calendarName(): ?string
    {
        if ($this->automatic || null !== $this->field) {
            return null;
        }

        return is_string($this->calendar) ? $this->calendar : ($this->calendar ?? CalendarRegistry::getDefaultCalendar())->getName();
    }

    public function passes(string $attribute, mixed $value): bool
    {
        if (!is_string($value)) {
            return false;
        }

        try {
            $driver = $this->resolveCalendar($attribute, $this->data);
            CalendarDateParser::validParts($driver, $value, $this->formats);

            return true;
        } catch (InvalidFormatException|InvalidCalendarDateException|UnsupportedCalendarRangeException $exception) {
            return false;
        } catch (UnknownCalendarException|IntlExtensionNotLoadedException $exception) {
            if (null === $this->fieldFor($attribute)) {
                throw $exception;
            }

            return false;
        }
    }

    public function message(string $attribute): string
    {
        $calendar = $this->calendarName() ?? $this->fieldFor($attribute);

        return trans($this->formats ? 'boron::validation.format' : 'boron::validation.date', [
            'calendar' => $calendar,
            'formats' => implode(', ', array_column($this->formats, 'format')),
        ]);
    }

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (!$this->passes($attribute, $value)) {
            $fail($this->message($attribute));
        }
    }

    /** @internal Resolve the same selector for validation and extraction. */
    public function resolveCalendar(string $attribute, array $data): CalendarInterface
    {
        $field = $this->fieldFor($attribute);
        if (null === $field) {
            return null === $this->calendar ? CalendarRegistry::getDefaultCalendar() : CalendarRegistry::resolve($this->calendar);
        }

        // Laravel escapes literal dots during validation. Walk the same nested
        // path on raw request data so a top-level dotted key cannot shadow it.
        $value = $data;
        foreach (explode('.', $field) as $segment) {
            $value = is_array($value) ? ($value[$segment] ?? null) : null;
        }

        if (!is_string($value)) {
            throw new UnknownCalendarException("Missing or invalid calendar field \"$field\".");
        }

        return CalendarRegistry::get($value);
    }
}
