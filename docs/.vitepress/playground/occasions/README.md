# Managing playground occasions

Edit an array in this directory or add a new `*.json` file containing an array.
Remove an object to remove its occasion. The file name only helps organize the
catalog. The picker groups entries by source calendar and puts memorials in a
separate group.

For example, a file for a team anniversary could contain this entry.

```json
[
  {
    "id": "team-anniversary",
    "calendar": "jalali",
    "month": 2,
    "day": 5,
    "since": 1402,
    "emoji": "🎂",
    "name": {
      "en": "Team anniversary",
      "fa": "سالگرد تشکیل تیم",
      "ar": "ذكرى تأسيس الفريق"
    }
  }
]
```

Use a unique `id` with lowercase ASCII letters, digits and hyphens. Supply an
`emoji`, a `name` in all three languages and a source `calendar` of `gregorian`,
`jalali` or `hijri` (Boron’s tabular calendar). Enter numbers in that calendar.
Boron calculates the other dates and formats all the weekdays and months.

Choose exactly one rule.

| Rule | JSON fields | Example |
| --- | --- | --- |
| Historical date | `"year": 1970, "month": 1, "day": 1` | Unix epoch in the Gregorian calendar |
| Annual date | `"month": 1, "day": 1` | Nowruz in the Jalali calendar |
| Day of year, starting at 1 | `"dayOfYear": 256` | Programmer’s Day in the Gregorian calendar |
| Last weekday of a month | `"month": 7, "lastWeekday": "Friday"` | SysAdmin Day in July |
| Relative to the last weekday | `"month": 12, "lastWeekday": "Wednesday", "offsetDays": -1` | The evening before the last Wednesday of Esfand |

Supply `year` to hide the year picker and pin the example to the original
date. The daily picker still recognizes its anniversary in the source
calendar. Omit `year` for recurring examples with a selectable year.

Use English weekday names from `Sunday` to `Saturday`. The optional offset is
between −6 and 6 days. Leap days only appear in years that contain them.

Optional fields control how the example appears.

- `description` adds a short note with the same language keys as `name`.
- `since` sets the first valid year of a recurring rule and includes it in
  the year picker. It cannot be combined with `year`.
- `memorial: true` gives the occasion priority on the anniversary, excludes it
  from upcoming and rotating suggestions and opens the original year if supplied.
- `featured: true` adds a shortcut alongside regular examples.

## How the daily example works

On page load, the browser uses the visitor’s local date. Today's occasions
come first, with memorials ahead of other events. Ties remain selectable. On
other days the picker looks up to seven days ahead for the nearest regular
occasion, then falls back to a daily rotation shared across all languages.
Annual examples open the next occurrence, including today. Choosing an
occasion or year replaces the editor contents and clears the previous result.

The Markdown fence `php run occasion` enables the picker. Keep a working PHP
example inside for raw Markdown readers and as a fallback. Use `php run` for a
fixed editor. The page language comes first, followed by Persian on English
pages and English on Persian and Arabic pages.

## Refresh and test

From the repository root, `npm run docs:dev` and `npm run docs:build` regenerate
the schedule. With the dev server already running, refresh the data using
`php docs/.vitepress/playground/build-occasions.php`. Validation errors include
the file name and zero-based entry index.

The generated schedule covers four years before the build year through ten
years after it in each source calendar, plus any original years. Only the
example pages load the schedule. PHP WebAssembly loads on the first run.

Run `npm run docs:build && npm run docs:test` to compare the PHP examples
against their previews and exercise the editors in Chrome.
