# Managing playground occasions

Edit an array in this directory or add a new `*.json` file containing an array.
Remove an object to remove its occasion. The file name only helps organize the
catalog. The picker groups entries by source calendar and puts memorials in a
separate group.

Every occasion needs a stable `id`, an `emoji`, a localized `name` and
`description`, and a source `calendar` of `gregorian`, `jalali` or `hijri`
(Boron's tabular calendar). Enter numbers in that calendar. The generator in
`examples.ts` turns the date rule into PHP and prints all three calendars
in the page language, followed by Persian on English pages or English elsewhere.
Only add a custom date expression to demonstrate a particular API, such as
creating the Unix epoch from a timestamp.

Choose one rule.

| Rule | JSON fields | Example |
| --- | --- | --- |
| Historical date | `"year": 1970, "month": 1, "day": 1` | Unix epoch |
| Historical range | `"year": 1404, "month": 10, "day": 18, "endDay": 19` | January 8 and 9 memorial |
| Annual date | `"month": 1, "day": 1` | Nowruz |
| Annual range | `"month": 10, "day": 4, "endDay": 10` | World Space Week |
| Day of year, starting at 1 | `"dayOfYear": 256` | Programmer's Day |
| Last weekday of a month | `"month": 7, "lastWeekday": "Friday"` | SysAdmin Day |
| Relative to the last weekday | `"month": 12, "lastWeekday": "Wednesday", "offsetDays": -1` | Chaharshanbe Suri |
| Nth weekday of a month | `"month": 11, "nth": 3, "nthWeekday": "Thursday"` | World Philosophy Day |
| Last day of each Hijri month | `"monthly": true` | Last Day of the Hijri Month |

Supply `year` to hide the year picker and pin the example to the original
date. The daily picker still recognizes its anniversary in the source
calendar. Omit `year` for recurring examples with a selectable year.

Use English weekday names from `Sunday` to `Saturday`. Leap days only appear
in years that contain them. `quiet: true` keeps a recurring example out of
nearby suggestions when another occasion is already close.

## How the daily example works

On page load, the browser uses the visitor's local date. An `event` query
parameter wins when it names a known occasion. Otherwise the picker prefers
occasions happening today, including active ranges, then the nearest upcoming
occasions. It shows up to three nearby choices and opens the first one. The
clean URL stays unchanged until the visitor chooses an occasion, year or month.

The Markdown fence `php run occasion` enables the picker. Keep a working PHP
example inside for raw Markdown readers and as a fallback. Use `php run` for a
fixed editor.

## Refresh and test

From the repository root, `npm run docs:dev` and `npm run docs:build` regenerate
the schedule. With the dev server already running, refresh the data using
`php docs/.vitepress/playground/build-occasions.php`. Validation errors include
the file name and zero-based entry index.

The generated schedule covers two years before the build year through twenty
years after it in each source calendar, plus any original years. Only the
example pages load the schedule. PHP WebAssembly loads on the first run.

Run `npm run docs:build && npm run docs:test` to execute the PHP examples,
print the coverage report and exercise the editors in Chrome.
