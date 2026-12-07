---
title: مرور کلی API
description: نقاط ورود Boron Carbon، CalendarDate، CalendarRegistry و درایورهای تقویم.
---

# مرور کلی API

بورون لایهٔ نازک تقویم روی Carbon است. این ورودی‌ها را ترجیح دهید:

| نوع | هدف |
|---|---|
| [`Boron\Carbon`](carbon.md) | تاریخ/زمان mutable (ارث از `Carbon\Carbon`) |
| [`Boron\CarbonImmutable`](carbon-immutable.md) | گونهٔ immutable |
| [`Boron\CarbonInterface`](carbon-interface.md) | type-hint برای Carbon آگاه از تقویم |
| [`Boron\CalendarDate`](calendar-date.md) | Y/M/D تغییرناپذیر در یک تقویم |
| [`Boron\CalendarRegistry`](calendar-registry.md) | جستجوی درایور، پیش‌فرض، ثبت |
| [درایورهای تقویم](calendar-drivers.md) | `CalendarInterface` و داخلی‌ها |

بقیه Carbon است — [مستندات Carbon](https://carbon.nesbot.com/docs/).
