---
title: آزمایشگاه بورون
aside: false
---

# آزمایشگاه بورون

تاریخ را در کد زیر تغییر دهید و روی **اجرای کد** بزنید. مرورگر در اولین اجرا PHP و بورون را دانلود می‌کند و کد را روی دستگاه شما اجرا می‌کند.

```php run
use Boron\Carbon;

$date = Carbon::parse('2024-03-20');

echo $date->toJalali(), PHP_EOL;
echo $date->toHijri(), PHP_EOL;
echo $date->calendarFormat('l j F Y', 'jalali', 'fa', true);
```

می‌توانید [تاریخ با ارقام فارسی](./guide/creating) یا [جمع ماه‌های تقویمی](./guide/arithmetic) را هم امتحان کنید. منطقهٔ زمانی پیش‌فرض UTC است. لاراول و افزونهٔ `intl` در این محیط در دسترس نیستند.
