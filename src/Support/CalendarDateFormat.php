<?php

declare(strict_types=1);

namespace Boron\Support;

use InvalidArgumentException;

/** A numeric date format shared by the parser and OpenAPI exporter.
 * @internal
 */
final class CalendarDateFormat
{
    private const TOKENS = [
        'Y' => ['year', '[0-9]{4}'],
        'm' => ['month', '[0-9]{2}'],
        'n' => ['month', '[1-9][0-9]?'],
        'd' => ['day', '[0-9]{2}'],
        'j' => ['day', '[1-9][0-9]?'],
        'H' => ['hour', '(?:[01][0-9]|2[0-3])'],
        'i' => ['minute', '[0-5][0-9]'],
        's' => ['second', '[0-5][0-9]'],
    ];

    private string $pattern = '';
    private string $schemaPattern = '';

    public function __construct(public readonly string $format)
    {
        $seen = [];
        $escaped = false;
        $hasUnpaddedToken = false;
        foreach (str_split($format) as $char) {
            if (!$escaped && '\\' === $char) {
                $escaped = true;
                continue;
            }

            if (!$escaped && isset(self::TOKENS[$char])) {
                [$field, $regex] = self::TOKENS[$char];
                if (isset($seen[$field])) {
                    throw new InvalidArgumentException("Duplicate $field in calendar format '$format'.");
                }

                // A run of digits can have only one variable-width component.
                // Even a fixed-width year between n and j leaves nYj ambiguous.
                if ('n' === $char || 'j' === $char) {
                    if ($hasUnpaddedToken) {
                        throw new InvalidArgumentException("Use a non-numeric separator between n and j in calendar format '$format'.");
                    }
                    $hasUnpaddedToken = true;
                }

                $seen[$field] = true;
                $this->pattern .= "(?<$field>$regex)";
                $this->schemaPattern .= strtr($regex, [
                    '[0-9]' => '[0-9۰-۹٠-٩]', '[1-9]' => '[1-9۱-۹١-٩]',
                    '[01]' => '[01۰۱٠١]', '2[0-3]' => '[2۲٢][0-3۰-۳٠-٣]',
                    '[0-5]' => '[0-5۰-۵٠-٥]',
                ]);
                continue;
            }

            if (!$escaped && preg_match('/[a-zA-Z]/', $char)) {
                throw new InvalidArgumentException("Unsupported calendar format token '$char'.");
            }

            $escaped = false;
            if (!str_contains('0123456789', $char)) {
                $hasUnpaddedToken = false;
            }
            $this->pattern .= preg_quote($char, '~');
            $this->schemaPattern .= str_contains('\\^$.|?*+()[]{}', $char) ? '\\'.$char : $char;
        }

        if ($escaped || !isset($seen['year'], $seen['month'], $seen['day'])
            || isset($seen['hour']) !== isset($seen['minute']) || (isset($seen['second']) && !isset($seen['minute']))) {
            throw new InvalidArgumentException("Expected a complete date and optional H:i or H:i:s in '$format'.");
        }
    }

    public function schemaPattern(): string
    {
        return $this->schemaPattern;
    }

    /** @return array<int|string, string>|null */
    public function match(string $latin): ?array
    {
        return preg_match('~\A'.$this->pattern.'\z~u', $latin, $matches) ? $matches : null;
    }
}
