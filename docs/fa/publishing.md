---
title: مستندات
description: پیش‌نمایش و انتشار مستندات بورون، و افزودن مثال قابل اجرا یا مناسبتی.
---

# مستندات

مستندات عمومی روی [GitHub Pages](https://hosni.github.io/boron/fa/) منتشر می‌شود.
یک درخت VitePress منبع واحد هر سه زبان است.

| زبان | مستندات | آزمایشگاه |
|---|---|---|
| فارسی | [`/boron/fa/`](https://hosni.github.io/boron/fa/) | [`/boron/fa/playground.html`](https://hosni.github.io/boron/fa/playground.html) |
| English | [`/boron/`](https://hosni.github.io/boron/) | [`/boron/playground.html`](https://hosni.github.io/boron/playground.html) |
| العربية | [`/boron/ar/`](https://hosni.github.io/boron/ar/) | [`/boron/ar/playground.html`](https://hosni.github.io/boron/ar/playground.html) |

## پیش‌نمایش محلی

برای ساخت مستندات از Node.js ۲۴، نسخهٔ ۸٫۲ یا بالاتر PHP و Composer ۲ استفاده کنید. پس از تغییر کد PHP، فرمان پیش‌نمایش را دوباره اجرا کنید. بعد از ساخت، با Chrome نصب‌شده `npm run docs:test` را اجرا کنید.

```bash
npm install
npm run docs:dev
```

- فارسی: `http://127.0.0.1:5173/boron/fa/`
- انگلیسی: `http://127.0.0.1:5173/boron/`
- عربی: `http://127.0.0.1:5173/boron/ar/`

## افزودن مثال

دو نوع مثال قابل اجرا وجود دارد.

### مثال ثابت PHP

ابتدای بلوک کد را با `php run` مشخص کنید و خروجی را با `echo` نمایش دهید. صفحه یک ویرایشگر با اجرا، توقف، بازنشانی و کپی نشان می‌دهد. PHP و بورون در اولین اجرا دانلود می‌شوند.

````md
```php run
use Boron\Carbon;

echo Carbon::now()->toDateTimeString(), PHP_EOL;
```
````

این روش برای قطعه‌کدی است که باید در هر بازدید ثابت بماند.

### مثال مناسبتی

ابتدای بلوک کد را با `php run occasion` مشخص کنید. آزمایشگاه انتخابگر مناسبت را نشان می‌دهد و کد ویرایشگر را با مثال ساخته‌شده برای همان مناسبت عوض می‌کند. داخل بلوک یک نمونهٔ PHP قابل اجرا بگذارید. خوانندهٔ Markdown خام و اولین نمایش صفحه از همین نمونه استفاده می‌کنند.

````md
```php run occasion
use Boron\Calendar;
use Boron\Carbon;

$date = Carbon::fromJalali(1403, 1, 1, timezone: 'UTC');
echo $date->toDateString(), PHP_EOL;
```
````

همین نشانه روی هر صفحهٔ مستندات، در انگلیسی، فارسی و عربی کار می‌کند.

### افزودن مناسبت

مثال مناسبتی از فهرست مناسبت‌ها می‌آید، نه از نمونهٔ داخل Markdown.

1. یک شیء به فایل JSON در `docs/.vitepress/playground/occasions/` اضافه کنید، یا یک فایل `*.json` تازه با آرایه‌ای از این شیءها بسازید.
2. برای آن `id` پایدار، `emoji`، تقویم مبدأ، و `name` و `description` سه‌زبانه بگذارید.
3. یکی از قاعده‌های تاریخ را انتخاب کنید؛ مثل `month` و `day`، یا `dayOfYear`، یا `lastWeekday`، یا `nthWeekday`، یا `year` تاریخی، یا `monthly` برای آخرین روز هر ماه قمری.
4. کد PHP به‌طور خودکار از روی قاعدهٔ تاریخ ساخته می‌شود. فقط اگر می‌خواهید روش خاصی مثل خواندن زمان یونیکس را نشان دهید، `docs/.vitepress/playground/examples.ts` را ویرایش کنید.
5. برنامهٔ تاریخ‌ها را دوباره بسازید و تست مستندات را اجرا کنید.

```json
{
  "id": "nowruz",
  "calendar": "jalali",
  "month": 1,
  "day": 1,
  "emoji": "🌱",
  "name": { "en": "Nowruz", "fa": "نوروز", "ar": "النوروز" },
  "description": {
    "en": "A new year begins with spring in the Persian calendar.",
    "fa": "سال نو با بهار در تقویم ایرانی آغاز می‌شود.",
    "ar": "تبدأ سنة جديدة مع الربيع في التقويم الفارسي."
  }
}
```

مثال هر تاریخ را در سه تقویم نشان می‌دهد. در صفحهٔ انگلیسی، خروجی اول انگلیسی و بعد فارسی است. در صفحه‌های فارسی و عربی، تاریخ‌ها ابتدا به زبان صفحه و سپس به انگلیسی چاپ می‌شوند.

```bash
php docs/.vitepress/playground/build-occasions.php
npm run docs:build
npm run docs:test
```

فیلد `year` انتخاب سال را پنهان می‌کند و مثال را روی تاریخ اصلی نگه می‌دارد. روز کبیسه فقط در سال‌هایی ظاهر می‌شود که آن روز را دارند. `quiet: true` مثال تکرارشونده را وقتی مناسبت دیگری نزدیک است از پیشنهادهای نزدیک کنار می‌گذارد. یادبودها باید لحن سوگ داشته باشند و انتخاب سال نداشته باشند.

همهٔ قاعده‌های تاریخ در `docs/.vitepress/playground/occasions/README.md` آمده است.

## GitHub Pages

مستندات عمومی روی GitHub Pages منتشر می‌شود. جزئیات ساخت و استقرار در
[صفحهٔ انگلیسی مستندات](https://hosni.github.io/boron/publishing.html) آمده است.

<details>
<summary>آینهٔ Read the Docs</summary>

همین درخت VitePress می‌تواند به‌صورت آینهٔ نسخه‌دار روی Read the Docs هم منتشر شود:

| زبان | نشانی |
|---|---|
| فارسی | [`/fa/latest/`](https://boron.readthedocs.io/fa/latest/) |
| English | [`/en/latest/`](https://boron.readthedocs.io/en/latest/) |
| العربية | [`/ar/latest/`](https://boron.readthedocs.io/ar/latest/) |

برای `/fa/latest/` باید در RTD **یک پروژه به ازای هر زبان** بسازید و پروژه‌های
فارسی و عربی را به‌عنوان Translation به پروژهٔ اصلی انگلیسی وصل کنید.
جزئیات در بخش جمع‌شدهٔ [صفحهٔ انگلیسی مستندات](https://hosni.github.io/boron/publishing.html).

در Read the Docs، فهرست هر زبان در مسیر همان نسخه منتشر می‌شود، برای نمونه `/fa/latest/llms.txt`.

</details>

## نسخهٔ ماشین‌خوان مستندات

در ساخت نسخهٔ انتشار، فایل `llms.txt`، متن کامل `llms-full.txt` و نسخهٔ Markdown هر صفحه از روی مستندات تولید می‌شوند. فهرست از بخش‌های منوی کنار صفحه در هر زبان پیروی می‌کند.
در GitHub Pages، فهرست فارسی در مسیر `/boron/fa/llms.txt` قرار دارد.
هر صفحهٔ HTML پیوندی به نسخهٔ Markdown و فهرست همان زبان دارد.
