import type { Language, Occasion } from './occasions'

const persian = (value: string | number) => String(value).replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])

function header(event: Occasion, lang: Language) {
  const comment = (text: string) => '// ' + text.replace(/[\r\n]/g, ' ').replaceAll('?>', '')
  return `use Boron\\Calendar;
use Boron\\Carbon;

${comment(`${event.emoji} ${event.name[lang]}`)}${lang === 'en' ? '\n' + comment(event.name.fa) : ''}`
}

function show(date = '$date') {
  return `foreach ([Calendar::Jalali, Calendar::Gregorian, Calendar::Hijri] as $calendar) {
    echo ${date}->calendarFormat('Y-m-d', $calendar), '  ',
        ${date}->calendarFormat('l j F Y', $calendar, 'en'), PHP_EOL;
}`
}

const examples: Record<string, (event: Occasion, year: string, month: string, lang: Language) => string> = {
  nowruz: (_e, year) => `$date = Carbon::fromJalali(
    year: ${year},
    month: 1,
    day: 1,
    timezone: 'UTC',
);

echo $date->toDateString(), PHP_EOL;
${show()}`,

  'nature-day': (_e, year) => `$nowruz = Carbon::fromJalali(
    year: ${year},
    month: 1,
    day: 1,
    timezone: 'UTC',
);
$date = $nowruz->copy()->addDays(12);

echo 'Nowruz  ', $nowruz->toDateString(), PHP_EOL;
echo 'Sizdah  ', $date->toDateString(), PHP_EOL;
${show()}`,

  'persian-gulf': (_e, year) => `$date = Carbon::parseFromCalendar(
    calendar: Calendar::Jalali,
    value: '${persian(year)}/۰۲/۱۰',
    timezone: 'UTC',
);

echo $date->toJalali(), PHP_EOL;
${show()}`,

  ferdowsi: (_e, year) => `$date = Carbon::fromJalali(
    year: ${year},
    month: 2,
    day: 25,
    timezone: 'UTC',
);

echo $date->calendarFormat('l j F Y', Calendar::Jalali, 'fa', true), PHP_EOL;
echo $date->calendarFormat('j F Y', Calendar::Jalali, 'en'), PHP_EOL;
${show()}`,

  khayyam: (_e, year) => `$date = Carbon::fromJalali(
    year: ${year},
    month: 2,
    day: 28,
    timezone: 'UTC',
);

echo 'Jalali     ', $date->toJalali(), PHP_EOL;
echo 'Gregorian  ', $date->toGregorianDate(), PHP_EOL;
echo 'Hijri      ', $date->toHijri(), PHP_EOL;
${show()}`,

  yalda: (_e, year) => `$azar = Carbon::fromJalali(
    year: ${year},
    month: 9,
    day: 1,
    timezone: 'UTC',
);
$date = $azar->copy()->endOfCalendarMonth();

echo 'Azar has ', $azar->calendarDaysInMonth(), ' days', PHP_EOL;
echo 'Yalda is ', $date->calendarFormat('j F', Calendar::Jalali, 'en'), PHP_EOL;
${show()}`,

  'chaharshanbe-suri': (_e, year) => `$lastDay = Carbon::fromJalali(
    year: ${year},
    month: 12,
    day: 1,
    timezone: 'UTC',
)->endOfCalendarMonth();
$wednesday = $lastDay->isWednesday()
    ? $lastDay->copy()
    : $lastDay->copy()->previous(Carbon::WEDNESDAY);
$date = $wednesday->copy()->subDay();

echo 'Last day of the year  ', $lastDay->calendarFormat('l j F', Calendar::Jalali, 'en'), PHP_EOL;
echo 'Last Wednesday        ', $wednesday->calendarFormat('l j F', Calendar::Jalali, 'en'), PHP_EOL;
echo 'Chaharshanbe Suri     ', $date->calendarFormat('l j F', Calendar::Jalali, 'en'), PHP_EOL;
${show()}`,

  'jalali-leap-day': (_e, year) => `$esfand = Carbon::fromJalali(
    year: ${year},
    month: 12,
    day: 1,
    timezone: 'UTC',
);

echo 'Leap year: ', $esfand->isCalendarLeapYear() ? 'yes' : 'no', PHP_EOL;
echo 'Esfand has ', $esfand->calendarDaysInMonth(), ' days', PHP_EOL;

if ($esfand->isCalendarLeapYear()) {
    $date = Carbon::fromJalali(${year}, 12, 30, timezone: 'UTC');
${show().replace(/^/gm, '    ')}
} else {
    echo 'Esfand 30 does not exist this year.', PHP_EOL;
}`,

  'new-year': (_e, year) => `$date = Carbon::create(
    year: ${year},
    month: 1,
    day: 1,
    timezone: 'UTC',
);

echo $date->calendarFormat('l j F Y', Calendar::Gregorian, 'en'), PHP_EOL;
${show()}`,

  valentines: (_e, year) => `$date = Carbon::createFromFormat(
    format: 'Y-m-d',
    time: '${year}-02-14',
    timezone: 'UTC',
);

echo $date->calendarFormat('l j F Y', Calendar::Gregorian, 'en'), PHP_EOL;
${show()}`,

  'gregorian-leap-day': (_e, year) => `$february = Carbon::create(
    year: ${year},
    month: 2,
    day: 1,
    timezone: 'UTC',
);

echo ${year}, ' is ', $february->isLeapYear() ? 'a leap year' : 'not a leap year', PHP_EOL;
echo 'February has ', $february->daysInMonth, ' days', PHP_EOL;

if ($february->isLeapYear()) {
    $date = Carbon::create(${year}, 2, 29, timezone: 'UTC');
${show().replace(/^/gm, '    ')}
} else {
    echo 'February 29 does not exist this year.', PHP_EOL;
}`,

  pi: (_e, year) => `$date = Carbon::create(
    year: ${year},
    month: 3,
    day: 14,
    timezone: 'UTC',
);

echo $date->format('m/d'), '  ', $date->format('F j'), PHP_EOL;
echo $date->calendarFormat('Y/m/d', Calendar::Jalali, 'fa', true), PHP_EOL;
${show()}`,

  mirzakhani: (_e, year) => `$date = Carbon::create(
    year: ${year},
    month: 5,
    day: 12,
    timezone: 'UTC',
);

foreach (['en', 'fa', 'ar'] as $locale) {
    echo $date->calendarFormat('l j F Y', Calendar::Gregorian, $locale, true), PHP_EOL;
}
${show()}`,

  'middle-day': (_e, year) => `$start = Carbon::create(
    year: ${year},
    month: 1,
    day: 1,
    timezone: 'UTC',
);
$date = $start->copy()->addDays(182);

echo 'Day ', $date->dayOfYear, ' of ', ${year}, PHP_EOL;
if ($start->isLeapYear()) {
    echo 'Leap year: day 183 is the first of two middle days.', PHP_EOL;
    echo 'The other middle day is ', $date->copy()->addDay()->toDateString(), PHP_EOL;
}
${show()}`,

  photography: (_e, year) => `$exif = '${year}:08:19 14:30:00';
$date = Carbon::createFromFormat(
    format: 'Y:m:d H:i:s',
    time: $exif,
    timezone: 'UTC',
);

echo 'EXIF  ', $exif, PHP_EOL;
echo 'ISO   ', $date->toDateTimeString(), PHP_EOL;
${show()}`,

  'space-week': (_e, year) => `$start = Carbon::create(
    year: ${year},
    month: 10,
    day: 4,
    timezone: 'UTC',
);
$end = Carbon::create(
    year: ${year},
    month: 10,
    day: 10,
    timezone: 'UTC',
);

echo 'World Space Week is inclusive:', PHP_EOL;
foreach ($start->toPeriod($end) as $day) {
    echo $day->toDateString(), '  ', $day->calendarFormat('j F', Calendar::Jalali, 'en'), PHP_EOL;
}
echo $start->diffInDays($end) + 1, ' days', PHP_EOL;
${show('$start')}`,

  halloween: (_e, year) => `$october = Carbon::create(
    year: ${year},
    month: 10,
    day: 1,
    timezone: 'UTC',
);
$date = $october->copy()->endOfMonth();

echo 'October has ', $october->daysInMonth, ' days', PHP_EOL;
${show()}`,

  'philosophy-day': (_e, year) => `$november = Carbon::create(
    year: ${year},
    month: 11,
    day: 1,
    timezone: 'UTC',
);
$firstThursday = $november->isThursday()
    ? $november->copy()
    : $november->copy()->next(Carbon::THURSDAY);
$date = $firstThursday->copy()->addWeeks(2);

echo 'Third Thursday of November: ', $date->toDateString(), PHP_EOL;
${show()}`,

  'human-rights': (_e, year) => `$date = Carbon::parse('${year}-12-10', 'UTC');

echo $date->calendarFormat('l j F Y', Calendar::Gregorian, 'en'), PHP_EOL;
${show()}`,

  christmas: (_e, year) => `$date = Carbon::create(
    year: ${year},
    month: 12,
    day: 25,
    timezone: 'UTC',
);

echo $date->calendarFormat('l j F Y', Calendar::Gregorian, 'en'), PHP_EOL;
echo $date->calendarFormat('l j F Y', Calendar::Jalali, 'fa', true), PHP_EOL;
${show()}`,

  'new-years-eve': (_e, year) => `$date = Carbon::create(
    year: ${year},
    month: 12,
    day: 31,
    timezone: 'UTC',
);
$next = $date->copy()->addDay();

echo $date->toDateString(), ' -> ', $next->toDateString(), PHP_EOL;
${show()}
echo PHP_EOL;
${show('$next')}`,

  'unix-epoch': () => `$date = Carbon::createFromTimestamp(0, 'UTC');

echo 'Timestamp  ', $date->getTimestamp(), PHP_EOL;
echo 'UTC        ', $date->toDateTimeString(), PHP_EOL;
${show()}`,

  web: () => `$date = Carbon::parse('1993-04-30', 'UTC');

echo $date->toDateString(), PHP_EOL;
echo $date->diffInYears(Carbon::parse('2023-04-30', 'UTC')), ' years later', PHP_EOL;
${show()}`,

  php: () => `$released = Carbon::create(
    year: 1995,
    month: 6,
    day: 8,
    timezone: 'UTC',
);
$later = $released->copy()->addYears(30);

echo $released->toDateString(), PHP_EOL;
echo '30 years later: ', $later->toDateString(), PHP_EOL;
echo $released->diffInDays($later), ' days', PHP_EOL;
${show('$released')}`,

  sysadmin: (_e, year) => `$july = Carbon::create(
    year: ${year},
    month: 7,
    day: 1,
    timezone: 'UTC',
)->endOfMonth();
$date = $july->isFriday() ? $july->copy() : $july->copy()->previous(Carbon::FRIDAY);

echo 'Last day of July  ', $july->calendarFormat('l j F', Calendar::Gregorian, 'en'), PHP_EOL;
echo 'SysAdmin Day      ', $date->toDateString(), PHP_EOL;
${show()}`,

  'programmers-day': (_e, year) => `$start = Carbon::create(
    year: ${year},
    month: 1,
    day: 1,
    timezone: 'UTC',
);
$date = $start->copy()->addDays(255);

echo 'Day ', $date->dayOfYear, ' of ', ${year}, PHP_EOL;
echo $start->isLeapYear() ? 'Leap year: 12 September' : 'Common year: 13 September', PHP_EOL;
${show()}`,

  'hijri-month-end': (_e, year, month) => `$start = Carbon::fromHijri(
    year: ${year},
    month: ${month || '1'},
    day: 1,
    timezone: 'UTC',
);
$date = $start->copy()->endOfCalendarMonth();

echo 'Tabular Hijri month length: ', $start->calendarDaysInMonth(), PHP_EOL;
echo 'This civil calendar can differ from observational dates and Umm al-Qura.', PHP_EOL;
${show()}`,

  'sanchi-sinking': () => `$date = Carbon::fromJalali(
    year: 1396,
    month: 10,
    day: 24,
    timezone: 'UTC',
);

echo $date->toJalali(), PHP_EOL;
${show()}`,

  ps752: () => `$date = Carbon::fromJalali(
    year: 1398,
    month: 10,
    day: 18,
    timezone: 'UTC',
);

echo $date->toJalali(), PHP_EOL;
${show()}`,

  'mahsa-amini': () => `$date = Carbon::fromJalali(
    year: 1401,
    month: 6,
    day: 25,
    timezone: 'UTC',
);

echo $date->toJalali(), PHP_EOL;
${show()}`,

  'january-2026-memorial': () => `$first = Carbon::fromJalali(
    year: 1404,
    month: 10,
    day: 18,
    timezone: 'UTC',
);
$second = Carbon::fromJalali(
    year: 1404,
    month: 10,
    day: 19,
    timezone: 'UTC',
);

echo $first->diffInDays($second) + 1, ' days', PHP_EOL;
${show('$first')}
echo PHP_EOL;
${show('$second')}`,
}

export function exampleCode(event: Occasion, year: string, lang: Language, month = '') {
  const body = examples[event.id]
  if (!body) {
    throw new Error('Missing example for ' + event.id)
  }
  return `${header(event, lang)}
${body(event, year, month, lang)}`
}
