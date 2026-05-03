import os

from .base import *  # noqa: F403

DEBUG = True

mysql_host = os.environ.get("MYSQL_HOST", "").strip()

if mysql_host:
    DATABASES = {  # noqa: F405
        "default": {
            "ENGINE": "django.db.backends.mysql",
            "NAME": os.environ.get("MYSQL_DATABASE", "english_learning"),
            "USER": os.environ.get("MYSQL_USER", "app"),
            "PASSWORD": os.environ.get("MYSQL_PASSWORD", "app"),
            "HOST": mysql_host,
            "PORT": os.environ.get("MYSQL_PORT", "3306"),
            "OPTIONS": {
                "charset": "utf8mb4",
                "init_command": "SET sql_mode='STRICT_TRANS_TABLES'",
            },
        }
    }
else:
    DATABASES = {  # noqa: F405
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",  # noqa: F405
        }
    }

REST_FRAMEWORK = {**REST_FRAMEWORK, "DEFAULT_RENDERER_CLASSES": ("rest_framework.renderers.JSONRenderer",)}  # noqa: F405
