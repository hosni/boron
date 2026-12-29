---
title: آزمایشگاه بورون
aside: false
---

# آزمایشگاه بورون

یک مناسبت انتخاب کنید تا تاریخ آن را در سه تقویم ببینید. برای مناسبت‌های سالانه می‌توانید سال را هم تغییر دهید. کد را در مرورگر ویرایش و اجرا کنید. در اولین اجرا، مرورگر PHP و بورون را دانلود می‌کند.

```php run occasion
use Boron\Calendar;
use Boron\Carbon;

// 🌱 نوروز
$date = Carbon::fromCalendar(
    calendar: Calendar::Jalali,
    year: 1403,
    month: 1,
    day: 1,
    timezone: 'UTC',
);

$calendars = [Calendar::Jalali, Calendar::Gregorian, Calendar::Hijri];

foreach (['fa', 'en'] as $locale) {
    foreach ($calendars as $calendar) {
        echo $date->calendarFormat('l j F Y', $calendar, $locale, true), PHP_EOL;
    }
    echo PHP_EOL;
}
```

می‌توانید [تاریخ با ارقام فارسی](./guide/creating) یا [جمع ماه‌های تقویمی](./guide/arithmetic) را هم امتحان کنید. منطقهٔ زمانی پیش‌فرض UTC است. لاراول و افزونهٔ `intl` در این محیط در دسترس نیستند.
