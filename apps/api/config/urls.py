from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/auth/", include("djoser.urls")),
    path("api/v1/auth/", include("accounts.auth_urls")),
    path("api/v1/accounts/", include("accounts.user_urls")),
    path("api/v1/admin/", include("accounts.admin_urls")),
    path("api/v1/", include("learning.urls")),
]
