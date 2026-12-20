<?php

declare(strict_types=1);

namespace Boron\Laravel\Scramble;

use Boron\CalendarRegistry;
use Boron\CarbonImmutable;
use Boron\Exceptions\BoronException;
use Boron\Laravel\Rules\CalendarDateRule;
use Boron\Support\CalendarDateFormat;
use Dedoc\Scramble\Contracts\AllRulesSchemasTransformer;
use Dedoc\Scramble\Contracts\RuleTransformer;
use Dedoc\Scramble\Support\Generator\Types\Type;
use Dedoc\Scramble\Support\RuleTransforming\NormalizedRule;
use Dedoc\Scramble\Support\RuleTransforming\RuleTransformerContext;
use Dedoc\Scramble\Support\RuleTransforming\SchemaBag;

final class BoronDateRuleTransformer implements RuleTransformer, AllRulesSchemasTransformer
{
    public function shouldHandle(NormalizedRule $rule): bool
    {
        return $rule->is('boron_date') || $rule->instanceOf(CalendarDateRule::class);
    }

    public function toSchema(Type $previous, NormalizedRule $rule, RuleTransformerContext $context): Type
    {
        $date = $rule->is('boron_date') ? CalendarDateRule::fromParameters($rule->getParameters()) : $rule->getRule();
        if ($date instanceof CalendarDateRule) {
            $calendar = $date->calendarName();
            $field = $date->fieldFor($context->field);
            $formats = $date->formats();
        } else {
            // Static recovery may only know a subset of the rule's properties.
            $properties = $rule->properties();
            $calendar = $properties->string('calendar');
            $field = $properties->boolean('automatic') ? $context->field.'_calendar' : $properties->string('field');
            $formats = [];
        }

        $description = 'A valid date';
        if (null !== $field) {
            $previous->setExtensionProperty('boron-calendar-from', $field);
            $description .= " using the calendar selected in $field";
        } elseif (null !== $calendar) {
            $previous->setExtensionProperty('boron-calendar', $calendar);
            $description .= " in the $calendar calendar";
        }

        if ($formats) {
            $names = array_column($formats, 'format');
            $previous->setExtensionProperty('boron-formats', $names);
            $description .= ' matching '.implode(' or ', $names);
            if (null === $previous->pattern) {
                $patterns = array_map(static fn (CalendarDateFormat $format) => $format->schemaPattern(), $formats);
                $previous->pattern('^(?:'.implode('|', $patterns).')$');
            }
        }

        if (null !== $calendar) {
            $this->addExample($previous, $calendar);
        }

        return $previous->setDescription(trim($previous->description.' '.$description.'.'));
    }

    public function transformAll(SchemaBag $schemaBag, NormalizedRule $rule, RuleTransformerContext $context): void
    {
        $date = $schemaBag->get($context->field);
        $field = $date?->getExtensionProperty('boron-calendar-from');
        if (!is_string($field) || !$date) {
            return;
        }

        $choices = array_filter($schemaBag->get($field)?->enum ?? [], 'is_string');
        if ($choices) {
            $date->setDescription($date->description.' Allowed calendars include '.implode(', ', $choices).'.');
            $this->addExample($date, reset($choices));
        }
    }

    private function addExample(Type $schema, string $calendar): void
    {
        if ($schema->examples || !CalendarRegistry::has($calendar)) {
            return;
        }

        try {
            $format = $schema->getExtensionProperty('boron-formats')[0] ?? 'Y-m-d';
            $example = CarbonImmutable::create(2024, 3, 20, 14, 30, 0, 'UTC')->calendarFormat($format, $calendar);
            $schema->examples([$example]);
        } catch (BoronException) {
            // A custom calendar may not cover the reference date.
        }
    }
}
