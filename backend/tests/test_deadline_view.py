"""
Test file: Deadline list view (apps.notices.views.DeadlineAPIView)

Endpoint covered:
    GET /deadlines/ -> DeadlineAPIView (APIView, AllowAny, no auth)
"""

from datetime import date, timedelta
from zoneinfo import ZoneInfo

import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from apps.notices.models import Deadline

DEADLINES_URL = "/api/deadlines/"


@pytest.fixture
def api_client():
    return APIClient()


@pytest.mark.django_db
class TestDeadlineAPIView:
    def _today(self) -> date:
        return timezone.localdate(timezone=ZoneInfo("Asia/Kolkata"))

    def test_excludes_expired_and_inactive_and_includes_due_today(self, api_client):
        today = self._today()
        Deadline.objects.create(
            title="Expired",
            subtitle="Past deadline",
            last_date=today - timedelta(days=1),
            is_active=True,
        )
        Deadline.objects.create(
            title="Inactive",
            subtitle="Hidden deadline",
            last_date=today + timedelta(days=2),
            is_active=False,
        )
        due_today = Deadline.objects.create(
            title="Due Today",
            subtitle="Submit tonight",
            last_date=today,
            is_active=True,
        )

        response = api_client.get(DEADLINES_URL)
        assert response.status_code == 200
        assert len(response.data) == 1
        assert response.data[0]["id"] == due_today.id
        assert response.data[0]["title"] == "Due Today"
        assert response.data[0]["subtitle"] == "Submit tonight"
        assert response.data[0]["last_date"] == today.isoformat()
        assert response.data[0]["days_left"] == 0

    def test_orders_nearest_first_and_limits_to_three(self, api_client):
        today = self._today()
        Deadline.objects.create(
            title="Fourth",
            subtitle="In 10 days",
            last_date=today + timedelta(days=10),
            is_active=True,
        )
        Deadline.objects.create(
            title="Second",
            subtitle="In 3 days",
            last_date=today + timedelta(days=3),
            is_active=True,
        )
        Deadline.objects.create(
            title="First",
            subtitle="In 1 day",
            last_date=today + timedelta(days=1),
            is_active=True,
        )
        Deadline.objects.create(
            title="Third",
            subtitle="In 5 days",
            last_date=today + timedelta(days=5),
            is_active=True,
        )

        response = api_client.get(DEADLINES_URL)
        assert response.status_code == 200
        assert [item["title"] for item in response.data] == ["First", "Second", "Third"]
        assert [item["days_left"] for item in response.data] == [1, 3, 5]
