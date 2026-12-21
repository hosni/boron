<?php

declare(strict_types=1);

namespace Boron\Laravel\Scramble;

use Boron\Laravel\Rules\CalendarRule;
use Dedoc\Scramble\Contracts\RuleTransformer;
use Dedoc\Scramble\Support\Generator\Types\Type;
use Dedoc\Scramble\Support\RuleTransforming\NormalizedRule;
use Dedoc\Scramble\Support\RuleTransforming\RuleTransformerContext;

final class CalendarRuleTransformer implements RuleTransformer
{
    public function shouldHandle(NormalizedRule $rule): bool
    {
        return $rule->is('boron_calendar') || $rule->instanceOf(CalendarRule::class);
    }

    public function toSchema(Type $previous, NormalizedRule $rule, RuleTransformerContext $context): Type
    {
        $names = $rule->is('boron_calendar') ? CalendarRule::available()->names() : $rule->properties()->array('names');
        if (null === $names) {
            return $previous;
        }

        return $previous->enum($previous->enum ? array_values(array_intersect($previous->enum, $names)) : $names);
    }
}
