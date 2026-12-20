<?php

declare(strict_types=1);

namespace Boron\Laravel\Rules;

use Boron\Calendars\CalendarInterface;
use IteratorAggregate;
use Traversable;
use UnitEnum;

/**
 * Generate the date and its companion calendar as ordinary Laravel rules.
 *
 * @implements IteratorAggregate<string, list<string|CalendarRule|CalendarDateRule>>
 */
final class BoronRules implements IteratorAggregate
{
    public static function date(string $attribute): self
    {
        return new self($attribute);
    }
    private CalendarDateRule $dateRule;
    private ?CalendarRule $calendarRule = null;
    private bool $required = true;

    private function __construct(private readonly string $attribute)
    {
        $this->dateRule = CalendarDateRule::autoDetectCalendarField();
    }

    public function format(string $first, string ...$others): self
    {
        $this->dateRule = $this->dateRule->format($first, ...$others);

        return $this;
    }

    public function calendars(string|UnitEnum|CalendarInterface ...$calendars): self
    {
        $this->calendarRule = CalendarRule::only(...$calendars);

        return $this;
    }

    /** @param class-string<UnitEnum> $enum */
    public function calendarsFromEnum(string $enum): self
    {
        $this->calendarRule = CalendarRule::fromEnum($enum);

        return $this;
    }

    public function standardCalendars(): self
    {
        $this->calendarRule = CalendarRule::standard();

        return $this;
    }

    public function required(): self
    {
        $this->required = true;

        return $this;
    }

    public function nullable(): self
    {
        $this->required = false;

        return $this;
    }

    /** @return array<string, list<string|CalendarRule|CalendarDateRule>> */
    public function rules(): array
    {
        $date = $this->attribute;
        $calendar = $date.'_calendar';

        return [
            $date => [...$this->presence($calendar), $this->dateRule],
            $calendar => [...$this->presence($date), $this->calendarRule ?? CalendarRule::available()],
        ];
    }

    public function getIterator(): Traversable
    {
        yield from $this->rules();
    }

    /** @return list<string> */
    private function presence(string $other): array
    {
        return $this->required ? ['required'] : ['nullable', 'required_with:'.$other];
    }
}
