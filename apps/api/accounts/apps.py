from django.apps import AppConfig


def _ensure_site(sender, **kwargs):
    from django.conf import settings
    from django.contrib.sites.models import Site

    djoser_settings = getattr(settings, "DJOSER", {})
    site_name = djoser_settings.get("EMAIL_FRONTEND_SITE_NAME", "English Learning")

    Site.objects.update_or_create(
        pk=settings.SITE_ID,
        defaults={
            "domain": settings.FRONTEND_PUBLIC_HOST,
            "name": site_name,
        },
    )


class AccountsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "accounts"

    def ready(self):
        from django.apps import apps as django_apps
        from django.db.models.signals import post_migrate

        sites_app = django_apps.get_app_config("sites")
        post_migrate.connect(_ensure_site, sender=sites_app)
