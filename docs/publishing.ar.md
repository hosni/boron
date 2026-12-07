---
title: نشر المستندات
description: >-
  انشر وثائق بورون على hosni.github.io/boron وRead the Docs بالإنجليزية والفارسية
  والعربية مع عنوان canonical واحد لتحسين محركات البحث.
---

# نشر المستندات

يمكن أن تعيش وثائق بورون على **مضيفين** في الوقت نفسه. هذا مقبول للمرايا طالما ترى
محركات البحث **عنوانًا canonical واحدًا**.

| المضيف | الدور | الرابط |
|---|---|---|
| GitHub Pages | الوثائق العامة الأساسية | [https://hosni.github.io/boron/](https://hosni.github.io/boron/) |
| Read the Docs | مرآة بإصدارات (`/en/`، `/fa/`، `/ar/`) | [https://boron.readthedocs.io/](https://boron.readthedocs.io/) |

يشير `composer.json` → `support.docs` إلى موقع GitHub Pages. كل صفحة HTML تصدر
`<link rel="canonical">` من `site_url` في MkDocs حتى لا تتنافس النسخ المكررة.

## المعاينة المحلية (مطلوبة قبل النشر العام)

```bash
python3 -m venv .venv-docs
source .venv-docs/bin/activate
pip install -r docs/requirements.txt
mkdocs serve
```

افتح:

- الإنجليزية: `http://127.0.0.1:8000/`
- الفارسية: `http://127.0.0.1:8000/fa/`
- العربية: `http://127.0.0.1:8000/ar/`

بناء ثابت:

```bash
mkdocs build
```

محاكاة بناء لغة واحدة لـ RTD:

```bash
READTHEDOCS_LANGUAGE=en mkdocs build -d site-en
READTHEDOCS_LANGUAGE=fa mkdocs build -d site-fa
READTHEDOCS_LANGUAGE=ar mkdocs build -d site-ar
```

## GitHub Pages

سير العمل في `.github/workflows/docs.yml` يبني بـ:

```bash
SITE_URL=https://hosni.github.io/boron/ mkdocs build
```

ثم ينشر مجلد `site/`. فعّل **Pages** في إعدادات المستودع بمصدر GitHub Actions.
لأن الموقع يُخدم تحت `/boron/` يجب أن يتضمن `SITE_URL` هذا المسار.

## Read the Docs

الإنجليزية والفارسية والعربية مشاريع RTD **منفصلة** مربوطة كترجمات:

| اللغة | الرابط |
|---|---|
| English | https://boron.readthedocs.io/en/latest/ |
| فارسی | https://boron.readthedocs.io/fa/latest/ |
| العربية | https://boron.readthedocs.io/ar/latest/ |

ما زال MkDocs يستخدم `mkdocs.yml` واحدًا وملفات لاحقة (`*.fa.md`، `*.ar.md`).
على RTD تجعل `READTHEDOCS_LANGUAGE` الإضافة تبني **تلك اللغة فقط** في جذر الموقع.

### إعداد لمرة واحدة

1. استورد `hosni/boron` كمشروع إنجليزي أب (`boron`).
2. استورد المستودع نفسه فارسيًا (`boron-fa`).
3. استورد مرة أخرى عربيًا (`boron-ar`).
4. في المشروع الأب → **Translations** اربط `boron-fa` و`boron-ar`.

## ما الذي يُبنى؟

| الملف | الغرض |
|---|---|
| `.readthedocs.yaml` | نظام التشغيل وPython ومسار MkDocs |
| `mkdocs.yml` | البنية والسمة والترجمة والتنقل |
| `docs/requirements.txt` | اعتمادات التوثيق |
| `docs/**/*.md` | المحتوى |
| `docs/overrides/main.html` | SEO وJSON-LD وإضافات RTD |
| `docs/llms.txt` | ملخص قابل للقراءة آليًا لزواحف الذكاء |
