---
title: نظرة عامة على API
description: نقاط الدخول لـ Boron Carbon وCalendarDate وCalendarRegistry ومحركات التقويم.
---

# نظرة عامة على API

بورون طبقة تقويم رقيقة فوق Carbon. فضّل نقاط الدخول هذه:

| النوع | الغرض |
|---|---|
| [`Boron\Carbon`](carbon.md) | تاريخ/وقت قابل للتغيير (يمتد من `Carbon\Carbon`) |
| [`Boron\CarbonImmutable`](carbon-immutable.md) | المتغير غير القابل للتغيير |
| [`Boron\CarbonInterface`](carbon-interface.md) | تلميح نوع لـ Carbon الواعي بالتقويم |
| [`Boron\CalendarDate`](calendar-date.md) | سنة/شهر/يوم غير قابل للتغيير في تقويم واحد |
| [`Boron\CalendarRegistry`](calendar-registry.md) | البحث عن المحركات والافتراضيات والتسجيل |
| [محركات التقويم](calendar-drivers.md) | `CalendarInterface` والمدمجة |

كل شيء آخر هو Carbon — انظر [وثائق Carbon](https://carbon.nesbot.com/docs/).
