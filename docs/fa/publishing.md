---
title: انتشار مستندات
description: انتشار مستندات بورون روی GitHub Pages، پیش‌نمایش محلی و ساخت فهرست ماشین‌خوان.
---

# انتشار مستندات

مستندات عمومی روی [GitHub Pages](https://hosni.github.io/boron/fa/) منتشر می‌شود.
یک درخت VitePress منبع واحد هر سه زبان است.

| زبان | مستندات | آزمایشگاه |
|---|---|---|
| فارسی | [`/boron/fa/`](https://hosni.github.io/boron/fa/) | [`/boron/fa/playground.html`](https://hosni.github.io/boron/fa/playground.html) |
| English | [`/boron/`](https://hosni.github.io/boron/) | [`/boron/playground.html`](https://hosni.github.io/boron/playground.html) |
| العربية | [`/boron/ar/`](https://hosni.github.io/boron/ar/) | [`/boron/ar/playground.html`](https://hosni.github.io/boron/ar/playground.html) |

## پیش‌نمایش محلی

برای ساخت مستندات از Node.js ۲۴، نسخهٔ ۸٫۲ یا بالاتر PHP و Composer ۲ استفاده کنید. پس از تغییر کد PHP، فرمان پیش‌نمایش را دوباره اجرا کنید. برای افزودن مثال قابل‌اجرا، ابتدای بلوک کد را با `php run` مشخص کنید و خروجی را با `echo` نمایش دهید.

```bash
npm install
npm run docs:dev
```

- فارسی: `http://127.0.0.1:5173/boron/fa/`
- انگلیسی: `http://127.0.0.1:5173/boron/`
- عربی: `http://127.0.0.1:5173/boron/ar/`

## GitHub Pages

مستندات عمومی روی GitHub Pages منتشر می‌شود. جزئیات ساخت و استقرار در
[راهنمای انگلیسی انتشار](https://hosni.github.io/boron/publishing.html) آمده است.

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
جزئیات در بخش جمع‌شدهٔ [راهنمای انگلیسی انتشار](https://hosni.github.io/boron/publishing.html).

در Read the Docs، فهرست هر زبان در مسیر همان نسخه منتشر می‌شود، برای نمونه `/fa/latest/llms.txt`.

</details>

## نسخهٔ ماشین‌خوان مستندات

در ساخت نسخهٔ انتشار، فایل `llms.txt`، متن کامل `llms-full.txt` و نسخهٔ Markdown هر صفحه از روی مستندات تولید می‌شوند. فهرست از بخش‌های منوی کنار صفحه در هر زبان پیروی می‌کند.
در GitHub Pages، فهرست فارسی در مسیر `/boron/fa/llms.txt` قرار دارد.
هر صفحهٔ HTML پیوندی به نسخهٔ Markdown و فهرست همان زبان دارد.
