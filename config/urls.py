from django.contrib import admin
from django.urls import path, include

import notices

urlpatterns = [
    path('admin/', admin.site.urls),
    path('user/', include("accounts.urls")),
    path('assignment/', include("assignments.urls")),
    path('', include("notices.urls"))
    
]
