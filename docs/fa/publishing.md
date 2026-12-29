---
title: انتشار مستندات
description: انتشار مستندات بورون روی GitHub Pages و Read the Docs با نشانی‌های /en/latest و /fa/latest.
---

# انتشار مستندات

| میزبان | انگلیسی | فارسی | عربی |
|---|---|---|---|
| [GitHub Pages](https://hosni.github.io/boron/) | `/boron/` | `/boron/fa/` | `/boron/ar/` |
| [Read the Docs](https://boron.readthedocs.io/) | `/en/latest/` | `/fa/latest/` | `/ar/latest/` |

برای `/fa/latest/` باید در RTD **یک پروژه به ازای هر زبان** بسازید و پروژه‌های
فارسی و عربی را به‌عنوان Translation به پروژهٔ اصلی (انگلیسی) وصل کنید.
جزئیات در [راهنمای انگلیسی انتشار](https://hosni.github.io/boron/publishing.html).

## پیش‌نمایش محلی

برای ساخت مستندات از Node.js 24، نسخهٔ ۸٫۲ یا بالاتر PHP و Composer 2 استفاده کنید. پس از تغییر کد PHP، فرمان پیش‌نمایش را دوباره اجرا کنید. برای افزودن مثال قابل‌اجرا، ابتدای بلوک کد را با `php run` مشخص کنید و خروجی را با `echo` نمایش دهید.

```bash
npm install
npm run docs:dev
```

- انگلیسی: `http://127.0.0.1:5173/boron/`
- فارسی: `http://127.0.0.1:5173/boron/fa/`
- عربی: `http://127.0.0.1:5173/boron/ar/`

## نسخهٔ ماشین‌خوان مستندات

در ساخت نسخهٔ انتشار، فایل `llms.txt`، متن کامل `llms-full.txt` و نسخهٔ Markdown هر صفحه از روی مستندات تولید می‌شوند. فهرست از بخش‌های منوی کنار صفحه در هر زبان پیروی می‌کند.
در GitHub Pages، فهرست فارسی در مسیر `/boron/fa/llms.txt` قرار دارد. در Read the Docs، فهرست هر زبان در مسیر همان نسخه منتشر می‌شود، برای نمونه `/fa/latest/llms.txt`.
هر صفحهٔ HTML پیوندی به نسخهٔ Markdown و فهرست همان زبان دارد.
