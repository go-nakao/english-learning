from django.urls import path

from .views import HealthView

urlpatterns = [
    path("learning/health/", HealthView.as_view(), name="learning-health"),
]
