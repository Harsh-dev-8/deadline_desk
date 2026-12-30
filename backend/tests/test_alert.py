"""
Tests for alert endpoints:
    POST   /alert/
    GET    /myAlert/
    DELETE /deleteAlert/<pk>/
"""

from datetime import date, timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import AccessToken

from apps.accounts.models import User
from apps.notices.models import EmailAlert, Notice

CREATE_ALERT_URL = "/api/alert/"
MY_ALERTS_URL = "/api/myAlert/"


def _delete_alert_url(pk):
    return f"/api/deleteAlert/{pk}/"


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def user():
    return User.objects.create_user(email="student@example.com")


@pytest.fixture
def other_user():
    return User.objects.create_user(email="other@example.com")


@pytest.fixture
def auth_client(api_client, user):
    access = str(AccessToken.for_user(user))
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
    return api_client


@pytest.fixture
def notice():
    return Notice.objects.create(
        notice_id="notice-1",
        issuer="SED",
        category="Exam",
        title="Exam schedule notice",
        posted_on=date(2026, 12, 12),
    )


# ---------------------------------------------------------------------------
# POST /alert/
# ---------------------------------------------------------------------------


@pytest.mark.django_db
def test_create_alert_happy_path(auth_client, user, notice):
    alert_date = (timezone.localdate() + timedelta(days=2)).isoformat()
    response = auth_client.post(
        CREATE_ALERT_URL,
        {"notice": notice.id, "alert_date": alert_date},
        format="json",
    )

    assert response.status_code == 201
    data = response.json()
    assert data["notice"] == notice.id
    assert data["notice_title"] == notice.title
    assert data["alert_date"] == alert_date
    assert data["user"] == user.id
    assert data["is_sent"] is False
    assert EmailAlert.objects.filter(user=user, notice=notice).exists()


@pytest.mark.django_db
def test_create_alert_unauthenticated_returns_401(api_client, notice):
    alert_date = (timezone.localdate() + timedelta(days=2)).isoformat()
    response = api_client.post(
        CREATE_ALERT_URL,
        {"notice": notice.id, "alert_date": alert_date},
        format="json",
    )
    assert response.status_code == 401


@pytest.mark.django_db
@pytest.mark.parametrize("days_offset", [0, -1, 91])
def test_create_alert_invalid_date_returns_400(auth_client, notice, days_offset):
    alert_date = (timezone.localdate() + timedelta(days=days_offset)).isoformat()
    response = auth_client.post(
        CREATE_ALERT_URL,
        {"notice": notice.id, "alert_date": alert_date},
        format="json",
    )
    assert response.status_code == 400
    assert "alert_date" in response.json()


@pytest.mark.django_db
def test_create_alert_duplicate_returns_error(auth_client, user, notice):
    alert_date = timezone.localdate() + timedelta(days=3)
    EmailAlert.objects.create(user=user, notice=notice, alert_date=alert_date)

    response = auth_client.post(
        CREATE_ALERT_URL,
        {"notice": notice.id, "alert_date": alert_date.isoformat()},
        format="json",
    )
    assert response.status_code in (400, 409)


# ---------------------------------------------------------------------------
# GET /myAlert/
# ---------------------------------------------------------------------------


@pytest.mark.django_db
def test_my_alerts_returns_only_current_user_alerts_ordered(auth_client, user, other_user, notice):
    notice2 = Notice.objects.create(
        notice_id="notice-2",
        issuer="SED",
        category="General",
        title="Second notice",
        posted_on=date(2026, 12, 13),
    )
    later = timezone.localdate() + timedelta(days=5)
    earlier = timezone.localdate() + timedelta(days=2)

    EmailAlert.objects.create(user=user, notice=notice, alert_date=later)
    EmailAlert.objects.create(user=user, notice=notice2, alert_date=earlier)
    EmailAlert.objects.create(user=other_user, notice=notice, alert_date=earlier)

    response = auth_client.get(MY_ALERTS_URL)
    assert response.status_code == 200
    results = response.json()["results"]
    assert len(results) == 2
    assert [r["notice_title"] for r in results] == ["Second notice", "Exam schedule notice"]
    assert [r["alert_date"] for r in results] == [earlier.isoformat(), later.isoformat()]


@pytest.mark.django_db
def test_my_alerts_unauthenticated_returns_401(api_client):
    response = api_client.get(MY_ALERTS_URL)
    assert response.status_code == 401


# ---------------------------------------------------------------------------
# DELETE /deleteAlert/<pk>/
# ---------------------------------------------------------------------------


@pytest.mark.django_db
def test_delete_alert_happy_path(auth_client, user, notice):
    alert = EmailAlert.objects.create(
        user=user,
        notice=notice,
        alert_date=timezone.localdate() + timedelta(days=2),
    )

    response = auth_client.delete(_delete_alert_url(alert.id))
    assert response.status_code == 204
    assert not EmailAlert.objects.filter(id=alert.id).exists()


@pytest.mark.django_db
def test_delete_alert_other_users_alert_returns_404(auth_client, other_user, notice):
    alert = EmailAlert.objects.create(
        user=other_user,
        notice=notice,
        alert_date=timezone.localdate() + timedelta(days=2),
    )

    response = auth_client.delete(_delete_alert_url(alert.id))
    assert response.status_code == 404
    assert EmailAlert.objects.filter(id=alert.id).exists()


@pytest.mark.django_db
def test_delete_alert_unauthenticated_returns_401(api_client, user, notice):
    alert = EmailAlert.objects.create(
        user=user,
        notice=notice,
        alert_date=timezone.localdate() + timedelta(days=2),
    )

    response = api_client.delete(_delete_alert_url(alert.id))
    assert response.status_code == 401
