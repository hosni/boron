---
title: Boron Playground
aside: false
---

# Boron Playground

Change the date below and click **Run code**. PHP runs in your browser. The first run downloads PHP and Boron.

```php run
use Boron\Carbon;

$date = Carbon::parse('2024-03-20');

echo $date->toJalali(), PHP_EOL;
echo $date->toHijri(), PHP_EOL;
echo $date->calendarFormat('l j F Y', 'jalali', 'fa', true);
```

Try [parsing Persian digits](./guide/creating) or [adding calendar months](./guide/arithmetic). This playground uses UTC and runs without Laravel or `intl`.
