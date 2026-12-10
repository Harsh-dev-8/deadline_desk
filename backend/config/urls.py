from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('user/', include("apps.accounts.urls")),
    path('assignment/', include("apps.assignments.urls")),
    path('', include("apps.notices.urls")),
    path("health/", include("apps.core.urls")),
    
]
