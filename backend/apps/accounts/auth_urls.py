from django.urls import path
from .auth_views import RequestMagicLinkView, VerifyMagicLinkView, GoogleLoginView, RefreshView, LogoutView

urlpatterns = [
    path("login/", RequestMagicLinkView.as_view()),
    path("verify-magic-link/", VerifyMagicLinkView.as_view()),
    path("refresh/", RefreshView.as_view()),
    path("logout/", LogoutView.as_view()),
    path("google/", GoogleLoginView.as_view()),
]
