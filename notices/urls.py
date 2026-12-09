from django.urls import path
from . import views

urlpatterns = [
    path('notice/', views.NoticeAPIView.as_view())
]
