---
title: مرور کلی API
description: نقاط ورود Boron Carbon، CalendarDate، CalendarRegistry و درایورهای تقویم.
---

# مرور کلی API

بورون لایهٔ نازک تقویم روی Carbon است. این ورودی‌ها را ترجیح دهید:

| نوع | هدف |
|---|---|
| [`Boron\Carbon`](carbon) | تاریخ/زمان mutable (ارث از `Carbon\Carbon`) |
| [`Boron\CarbonImmutable`](carbon-immutable) | گونهٔ immutable |
| [`Boron\CarbonInterface`](carbon-interface) | type-hint برای Carbon آگاه از تقویم |
| [`Boron\CalendarDate`](calendar-date) | Y/M/D تغییرناپذیر در یک تقویم |
| [`Boron\CalendarRegistry`](calendar-registry) | جستجوی درایور، پیش‌فرض، ثبت |
| [درایورهای تقویم](calendar-drivers) | `CalendarInterface` و داخلی‌ها |

بقیه Carbon است — [مستندات Carbon](https://carbon.nesbot.com/docs/).
