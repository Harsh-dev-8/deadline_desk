from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include("apps.accounts.auth_urls")),
    path('api/', include("apps.notices.urls")),
    path("health/", include("apps.core.urls")),
    
]
