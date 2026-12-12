"""
Test file: Auth views (apps.accounts.auth_views)

Endpoints covered:
    1. POST /api/auth/login/            -> RequestMagicLinkView
    2. POST /api/auth/verify-magic-link/ -> VerifyMagicLinkView
    3. POST /api/auth/google/           -> GoogleLoginView
    4. POST /api/auth/refresh/          -> RefreshView
    5. POST /api/auth/logout/           -> LogoutView
"""
from datetime import timedelta
from unittest.mock import patch

import pytest
from django.conf import settings
from django.utils import timezone
from rest_framework.test import APIClient
from rest_framework_simplejwt.exceptions import AuthenticationFailed
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken

from apps.accounts.auth_views import get_token_for_user
from apps.accounts.models import MagicLinkToken, User

LOGIN_URL = "/api/auth/login/"
VERIFY_MAGIC_LINK_URL = "/api/auth/verify-magic-link/"
GOOGLE_LOGIN_URL = "/api/auth/google/"
REFRESH_URL = "/api/auth/refresh/"
LOGOUT_URL = "/api/auth/logout/"


@pytest.fixture
def api_client():
    return APIClient()

# ---------------------------------------------------------------------------
# 1. RequestMagicLinkView - POST /api/auth/login/
# ---------------------------------------------------------------------------

# Test: test_request_magic_link_valid_email_sends_mail_and_creates_token
# Description: POSTing a valid email returns 200, creates a MagicLinkToken
#              for that email, and sends exactly one sign-in mail containing
#              the magic link (send_mail mocked).
@pytest.mark.django_db
def test_request_magic_link_valid_email_sends_mail_and_creates_token(api_client):
    with patch("apps.accounts.auth_views.send_mail") as mock_send_mail:
        response = api_client.post(
            LOGIN_URL, {"email": "student@example.com"}, format="json"
        )

    assert response.status_code == 200
    assert response.json() == {"detail": "Magic link sent! Check your email."}

    assert MagicLinkToken.objects.count() == 1
    token = MagicLinkToken.objects.get(email="student@example.com")
    assert token.token
    assert token.is_used is False
    assert token.is_valid() is True

    mock_send_mail.assert_called_once()
    _, kwargs = mock_send_mail.call_args
    assert kwargs["subject"] == "Your Sign-In Link"
    assert (
        f"http://localhost:5173/verify-magic-link?token={token.token}"
        in kwargs["message"]
    )
    assert kwargs["from_email"] == settings.DEFAULT_FROM_EMAIL
    assert kwargs["recipient_list"] == ["student@example.com"]


# Test: test_request_magic_link_deletes_old_unused_tokens_for_email
# Description: Requesting a new magic link deletes previously issued,
#              still-unused MagicLinkTokens for the same email, so only the
#              newest token remains valid.
@pytest.mark.django_db
def test_request_magic_link_deletes_old_unused_tokens_for_email(api_client):
    MagicLinkToken.objects.create(email="student@example.com", token="old-token-1")
    MagicLinkToken.objects.create(email="student@example.com", token="old-token-2")
    used_token = MagicLinkToken.objects.create(
        email="student@example.com", token="already-used-token", is_used=True
    )
    other_token = MagicLinkToken.objects.create(
        email="other@example.com", token="other-user-token"
    )

    with patch("apps.accounts.auth_views.send_mail"):
        response = api_client.post(
            LOGIN_URL, {"email": "student@example.com"}, format="json"
        )

    assert response.status_code == 200

    remaining_for_email = MagicLinkToken.objects.filter(email="student@example.com")
    unused_tokens = remaining_for_email.filter(is_used=False)
    assert unused_tokens.count() == 1
    new_token = unused_tokens.get()
    assert new_token.token not in {"old-token-1", "old-token-2"}

    assert MagicLinkToken.objects.filter(pk=used_token.pk).exists()
    assert MagicLinkToken.objects.filter(pk=other_token.pk).exists()


# Test: test_request_magic_link_invalid_email_returns_400
# Description: POSTing a malformed email fails LoginSerializer validation
#              and returns 400; no token is created and no mail is sent.
@pytest.mark.django_db
def test_request_magic_link_invalid_email_returns_400(api_client):
    with patch("apps.accounts.auth_views.send_mail") as mock_send_mail:
        response = api_client.post(
            LOGIN_URL, {"email": "not-an-email"}, format="json"
        )

    assert response.status_code == 400
    assert "email" in response.json()
    assert MagicLinkToken.objects.count() == 0
    mock_send_mail.assert_not_called()


# Test: test_request_magic_link_missing_email_returns_400
# Description: POSTing without an email returns 400 from serializer
#              validation; no token is created and no mail is sent.
@pytest.mark.django_db
def test_request_magic_link_missing_email_returns_400(api_client):
    with patch("apps.accounts.auth_views.send_mail") as mock_send_mail:
        response = api_client.post(LOGIN_URL, {}, format="json")

    assert response.status_code == 400
    assert "email" in response.json()
    assert MagicLinkToken.objects.count() == 0
    mock_send_mail.assert_not_called()


# ---------------------------------------------------------------------------
# 2. VerifyMagicLinkView - POST /api/auth/verify-magic-link/
# ---------------------------------------------------------------------------

# Test: test_verify_magic_link_valid_token_returns_access_cookie_and_creates_user
# Description: POSTing a valid, unused, unexpired token returns 200 with an
#              "access" JWT, sets the httponly refresh_token cookie, creates
#              the User for that email, and marks the token as used.
@pytest.mark.django_db
def test_verify_magic_link_valid_token_returns_access_cookie_and_creates_user(api_client):
    token = MagicLinkToken.objects.create(
        email="student@example.com", token="valid-token"
    )
    assert User.objects.count() == 0

    response = api_client.post(
        VERIFY_MAGIC_LINK_URL, {"token": "valid-token"}, format="json"
    )

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"access"}
    assert body["access"]

    user = User.objects.get(email="student@example.com")
    assert User.objects.count() == 1
    claims = AccessToken(body["access"])
    assert int(claims["user_id"]) == user.pk
    assert claims["email"] == "student@example.com"

    cookie = response.cookies["refresh_token"]
    assert cookie.value
    assert "httponly" in cookie
    assert int(cookie["max-age"]) == int(timedelta(days=15).total_seconds())
    assert cookie["path"] == "/"
    assert cookie["samesite"] == "Lax"

    token.refresh_from_db()
    assert token.is_used is True


# Test: test_verify_magic_link_existing_user_is_reused
# Description: Verifying a valid token for an email that already has a User
#              returns JWTs for that same user and does not create a duplicate.
@pytest.mark.django_db
def test_verify_magic_link_existing_user_is_reused(api_client):
    existing_user = User.objects.create_user(email="student@example.com")
    token = MagicLinkToken.objects.create(
        email="student@example.com", token="valid-token"
    )

    response = api_client.post(
        VERIFY_MAGIC_LINK_URL, {"token": "valid-token"}, format="json"
    )

    assert response.status_code == 200
    assert User.objects.count() == 1
    claims = AccessToken(response.json()["access"])
    assert int(claims["user_id"]) == existing_user.pk

    token.refresh_from_db()
    assert token.is_used is True


# Test: test_verify_magic_link_missing_token_returns_400
# Description: POSTing without a "token" field returns 400 "Token is required".
@pytest.mark.django_db
def test_verify_magic_link_missing_token_returns_400(api_client):
    response = api_client.post(VERIFY_MAGIC_LINK_URL, {}, format="json")

    assert response.status_code == 400
    assert response.json() == {"error": "Token is required"}
    assert User.objects.count() == 0


# Test: test_verify_magic_link_unknown_token_returns_400
# Description: POSTing a token that does not exist in the database returns
#              400 "Invalid link".
@pytest.mark.django_db
def test_verify_magic_link_unknown_token_returns_400(api_client):
    existing_token = MagicLinkToken.objects.create(
        email="student@example.com", token="real-token"
    )

    response = api_client.post(
        VERIFY_MAGIC_LINK_URL, {"token": "does-not-exist"}, format="json"
    )

    assert response.status_code == 400
    assert response.json() == {"error": "Invalid link"}
    assert User.objects.count() == 0

    existing_token.refresh_from_db()
    assert existing_token.is_used is False


# Test: test_verify_magic_link_expired_token_returns_400
# Description: POSTing a token older than 10 minutes returns 400
#              "Link expired or already used" (MagicLinkToken.is_valid).
@pytest.mark.django_db
def test_verify_magic_link_expired_token_returns_400(api_client):
    token = MagicLinkToken.objects.create(
        email="student@example.com", token="expired-token"
    )
    MagicLinkToken.objects.filter(pk=token.pk).update(
        created_at=timezone.now() - timedelta(minutes=11)
    )
    token.refresh_from_db()
    assert token.is_valid() is False

    response = api_client.post(
        VERIFY_MAGIC_LINK_URL, {"token": "expired-token"}, format="json"
    )

    assert response.status_code == 400
    assert response.json() == {"error": "Link expired or already used"}
    assert User.objects.count() == 0

    token.refresh_from_db()
    assert token.is_used is False


# Test: test_verify_magic_link_used_token_returns_400
# Description: Verifying the same token a second time returns 400 because
#              the token was already marked used on first verification
#              (single-use / replay protection).
@pytest.mark.django_db
def test_verify_magic_link_used_token_returns_400(api_client):
    token = MagicLinkToken.objects.create(
        email="student@example.com", token="replay-token"
    )

    first_response = api_client.post(
        VERIFY_MAGIC_LINK_URL, {"token": "replay-token"}, format="json"
    )
    assert first_response.status_code == 200

    second_response = api_client.post(
        VERIFY_MAGIC_LINK_URL, {"token": "replay-token"}, format="json"
    )

    assert second_response.status_code == 400
    assert second_response.json() == {"error": "Link expired or already used"}
    assert User.objects.count() == 1

    token.refresh_from_db()
    assert token.is_used is True


# Test: test_verify_magic_link_inactive_user_is_rejected
# Description: Verifying a valid token whose existing User is inactive is
#              rejected by get_token_for_user with AuthenticationFailed.
@pytest.mark.django_db
def test_verify_magic_link_inactive_user_is_rejected(api_client):
    inactive_user = User.objects.create_user(email="student@example.com")
    inactive_user.is_active = False
    inactive_user.save(update_fields=["is_active"])
    token = MagicLinkToken.objects.create(
        email="student@example.com", token="valid-token"
    )

    response = api_client.post(
        VERIFY_MAGIC_LINK_URL, {"token": "valid-token"}, format="json"
    )

    assert response.status_code == 401
    body = response.json()
    assert body["detail"] == "User is not active"
    assert body["code"] == "authentication_failed"
    assert "refresh_token" not in response.cookies
    assert User.objects.count() == 1

    token.refresh_from_db()
    assert token.is_used is True


# ---------------------------------------------------------------------------
# 3. GoogleLoginView - POST /api/auth/google/
# ---------------------------------------------------------------------------

# Test: test_google_login_valid_credential_returns_access_and_creates_user
# Description: POSTing a valid Google credential (verify_oauth2_token mocked
#              to return the user's email) returns 200 with an "access" JWT
#              and refresh cookie, and creates the User.
@pytest.mark.django_db
def test_google_login_valid_credential_returns_access_and_creates_user(api_client):
    assert User.objects.count() == 0

    with patch(
        "apps.accounts.auth_views.id_token.verify_oauth2_token"
    ) as mock_verify:
        mock_verify.return_value = {"email": "student@example.com"}
        response = api_client.post(
            GOOGLE_LOGIN_URL, {"credential": "google-id-token"}, format="json"
        )

    mock_verify.assert_called_once()
    args, _ = mock_verify.call_args
    assert args[0] == "google-id-token"
    assert args[2] == settings.GOOGLE_CLIENT_ID

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"access"}
    assert body["access"]

    user = User.objects.get(email="student@example.com")
    assert User.objects.count() == 1
    claims = AccessToken(body["access"])
    assert int(claims["user_id"]) == user.pk
    assert claims["email"] == "student@example.com"

    cookie = response.cookies["refresh_token"]
    assert cookie.value
    assert "httponly" in cookie


# Test: test_google_login_existing_user_is_reused
# Description: Logging in with Google for an email that already has a User
#              returns JWTs for that same user and creates no duplicate.
@pytest.mark.django_db
def test_google_login_existing_user_is_reused(api_client):
    existing_user = User.objects.create_user(email="student@example.com")

    with patch(
        "apps.accounts.auth_views.id_token.verify_oauth2_token"
    ) as mock_verify:
        mock_verify.return_value = {"email": "student@example.com"}
        response = api_client.post(
            GOOGLE_LOGIN_URL, {"credential": "google-id-token"}, format="json"
        )

    assert response.status_code == 200
    assert User.objects.count() == 1
    claims = AccessToken(response.json()["access"])
    assert int(claims["user_id"]) == existing_user.pk
    assert claims["email"] == "student@example.com"


# Test: test_google_login_invalid_token_returns_400
# Description: verify_oauth2_token raising ValueError for a bad credential
#              returns 400 "Invalid token" and creates no user.
@pytest.mark.django_db
def test_google_login_invalid_token_returns_400(api_client):
    with patch(
        "apps.accounts.auth_views.id_token.verify_oauth2_token"
    ) as mock_verify:
        mock_verify.side_effect = ValueError("bad credential")
        response = api_client.post(
            GOOGLE_LOGIN_URL, {"credential": "bad-token"}, format="json"
        )

    assert response.status_code == 400
    assert response.json() == {"error": "Invalid token"}
    assert User.objects.count() == 0
    assert "refresh_token" not in response.cookies


# Test: test_google_login_missing_credential_returns_400
# Description: POSTing without a "credential" returns 400 "Invalid token"
#              (verification of None raises ValueError).
@pytest.mark.django_db
def test_google_login_missing_credential_returns_400(api_client):
    with patch(
        "apps.accounts.auth_views.id_token.verify_oauth2_token"
    ) as mock_verify:
        mock_verify.side_effect = ValueError("missing credential")
        response = api_client.post(GOOGLE_LOGIN_URL, {}, format="json")

    mock_verify.assert_called_once()
    args, _ = mock_verify.call_args
    assert args[0] is None

    assert response.status_code == 400
    assert response.json() == {"error": "Invalid token"}
    assert User.objects.count() == 0
    assert "refresh_token" not in response.cookies


# ---------------------------------------------------------------------------
# 4. RefreshView - POST /api/auth/refresh/
# ---------------------------------------------------------------------------

# Test: test_refresh_valid_cookie_returns_new_access_token
# Description: POSTing with a valid refresh_token cookie returns 200 with a
#              new "access" JWT; no Authorization header is required.
def _make_refresh_token_str(user, *, expired=False):
    refresh = RefreshToken.for_user(user)
    refresh["email"] = user.email
    if expired:
        refresh.set_exp(from_time=timezone.now(), lifetime=-timedelta(days=1))
    return str(refresh)


@pytest.mark.django_db
def test_refresh_valid_cookie_returns_new_access_token(api_client):
    user = User.objects.create_user(email="student@example.com")
    api_client.cookies["refresh_token"] = _make_refresh_token_str(user)

    response = api_client.post(REFRESH_URL, {}, format="json")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"access"}
    assert body["access"]
    claims = AccessToken(body["access"])
    assert int(claims["user_id"]) == user.pk
    assert claims["email"] == "student@example.com"


# Test: test_refresh_missing_cookie_returns_400
# Description: POSTing with no refresh_token cookie returns 400
#              "Refresh token required".
@pytest.mark.django_db
def test_refresh_missing_cookie_returns_400(api_client):
    response = api_client.post(REFRESH_URL, {}, format="json")

    assert response.status_code == 400
    assert response.json() == {"error": "Refresh token required"}


# Test: test_refresh_invalid_token_returns_401
# Description: POSTing a malformed/forged refresh_token cookie raises
#              TokenError in RefreshToken and returns 401.
@pytest.mark.django_db
def test_refresh_invalid_token_returns_401(api_client):
    api_client.cookies["refresh_token"] = "not-a-real-token"

    response = api_client.post(REFRESH_URL, {}, format="json")

    assert response.status_code == 401
    assert response.json() == {"error": "Invalid or expired refresh token"}


# Test: test_refresh_expired_token_returns_401
# Description: POSTing an expired refresh_token cookie returns 401
#              "Invalid or expired refresh token".
@pytest.mark.django_db
def test_refresh_expired_token_returns_401(api_client):
    user = User.objects.create_user(email="student@example.com")
    api_client.cookies["refresh_token"] = _make_refresh_token_str(
        user, expired=True
    )

    response = api_client.post(REFRESH_URL, {}, format="json")

    assert response.status_code == 401
    assert response.json() == {"error": "Invalid or expired refresh token"}


# ---------------------------------------------------------------------------
# 5. LogoutView - POST /api/auth/logout/
# ---------------------------------------------------------------------------

# Test: test_logout_authenticated_returns_200_and_deletes_cookie
# Description: An authenticated user POSTing to logout returns 200
#              "Logged out" and the refresh_token cookie is deleted.
@pytest.mark.django_db
def test_logout_authenticated_returns_200_and_deletes_cookie(api_client):
    user = User.objects.create_user(email="student@example.com")
    access = str(AccessToken.for_user(user))
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
    api_client.cookies["refresh_token"] = _make_refresh_token_str(user)

    response = api_client.post(LOGOUT_URL, {}, format="json")

    assert response.status_code == 200
    assert response.json() == {"detail": "Logged out"}

    cookie = response.cookies["refresh_token"]
    assert cookie.value == ""
    assert int(cookie["max-age"]) == 0
    assert cookie["path"] == "/"
    assert cookie["samesite"] == "Lax"


# Test: test_logout_unauthenticated_returns_401
# Description: POSTing to logout with no/invalid access token returns 401
#              because LogoutView requires IsAuthenticated.
@pytest.mark.django_db
def test_logout_unauthenticated_returns_401(api_client):
    response = api_client.post(LOGOUT_URL, {}, format="json")

    assert response.status_code == 401
    body = response.json()
    assert body["detail"] == "Authentication credentials were not provided."

    api_client.credentials(HTTP_AUTHORIZATION="Bearer invalid-token")
    invalid_response = api_client.post(LOGOUT_URL, {}, format="json")

    assert invalid_response.status_code == 401
    assert "detail" in invalid_response.json()


# ---------------------------------------------------------------------------
# Helper: get_token_for_user (used by verify-magic-link and google login)
# ---------------------------------------------------------------------------

# Test: test_get_token_for_user_returns_access_and_httponly_refresh_cookie
# Description: get_token_for_user returns 200 with a JWT access token whose
#              claims include the user email, and sets refresh_token as an
#              httponly cookie with 15-day max-age (secure only when DEBUG
#              is off, SameSite=Lax, path="/").
@pytest.mark.django_db
def test_get_token_for_user_returns_access_and_httponly_refresh_cookie(
    monkeypatch,
):
    user = User.objects.create_user(email="student@example.com")

    response = get_token_for_user(user)

    assert response.status_code == 200
    assert set(response.data) == {"access"}
    claims = AccessToken(response.data["access"])
    assert int(claims["user_id"]) == user.pk
    assert claims["email"] == "student@example.com"

    cookie = response.cookies["refresh_token"]
    assert cookie.value
    assert cookie["httponly"]
    assert bool(cookie["secure"]) == (not settings.DEBUG)
    assert int(cookie["max-age"]) == int(timedelta(days=15).total_seconds())
    assert cookie["path"] == "/"
    assert cookie["samesite"] == "Lax"

    refresh_claims = RefreshToken(cookie.value)
    assert int(refresh_claims["user_id"]) == user.pk
    assert refresh_claims["email"] == "student@example.com"

    monkeypatch.setattr(settings, "DEBUG", True)
    assert not get_token_for_user(user).cookies["refresh_token"]["secure"]

    monkeypatch.setattr(settings, "DEBUG", False)
    assert get_token_for_user(user).cookies["refresh_token"]["secure"]


# Test: test_get_token_for_user_inactive_user_raises_authentication_failed
# Description: get_token_for_user raises AuthenticationFailed ("User is not
#              active") when called for an inactive user.
@pytest.mark.django_db
def test_get_token_for_user_inactive_user_raises_authentication_failed():
    user = User.objects.create_user(email="student@example.com")
    user.is_active = False

    with pytest.raises(AuthenticationFailed, match="User is not active"):
        get_token_for_user(user)
