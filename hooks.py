"""MkDocs hooks for Boron docs.

Local / GitHub Pages: multi-locale build at /, /fa/, /ar/ (English has no /en/ prefix).
Read the Docs: one locale per project — language switcher must jump to /en/, /fa/, /ar/.
"""

from __future__ import annotations

import os


def _on_rtd() -> bool:
    return bool(os.environ.get("READTHEDOCS") or os.environ.get("READTHEDOCS_LANGUAGE"))


def on_config(config):
    plugins = config.plugins
    i18n = plugins.get("i18n")
    if i18n is None:
        return config

    # mkdocs-static-i18n keeps language objects on the plugin config
    languages = getattr(i18n.config, "languages", None)
    if not languages:
        return config

    if _on_rtd():
        fixed = {"en": "/en/", "fa": "/fa/", "ar": "/ar/"}
        for lang in languages:
            locale = lang.get("locale") if isinstance(lang, dict) else getattr(lang, "locale", None)
            if locale in fixed:
                if isinstance(lang, dict):
                    lang["fixed_link"] = fixed[locale]
                else:
                    lang.fixed_link = fixed[locale]

        config["extra"]["alternate"] = [
            {"name": "English", "link": "/en/", "lang": "en"},
            {"name": "فارسی", "link": "/fa/", "lang": "fa"},
            {"name": "العربية", "link": "/ar/", "lang": "ar"},
        ]
    else:
        # Multi-locale site: English lives at /, not /en/
        for lang in languages:
            if isinstance(lang, dict):
                lang.pop("fixed_link", None)
                if hasattr(lang, "pop"):
                    pass
            else:
                if hasattr(lang, "fixed_link"):
                    lang.fixed_link = None

        config["extra"]["alternate"] = [
            {"name": "English", "link": "/", "lang": "en"},
            {"name": "فارسی", "link": "/fa/", "lang": "fa"},
            {"name": "العربية", "link": "/ar/", "lang": "ar"},
        ]

    return config
