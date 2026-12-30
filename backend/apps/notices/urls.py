from django.urls import path
from . import views

urlpatterns = [
    path('notice/', views.NoticeAPIView.as_view()),
    path('notice/<int:notice_id>/description/', views.NoticeDescriptionAPIView.as_view()),
    path('alert/', views.EmailAlertCreateAPIView.as_view()),
    path('myAlert/', views.EmailAlertListAPIView.as_view()),
    path('deleteAlert/<int:pk>/', views.EmailAlertDeleteAPIView.as_view()),
    path("contact/", views.ContactAPIView.as_view()),
    path("deadlines/", views.DeadlineAPIView.as_view()),
]
