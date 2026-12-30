"""
Test file: Notice list view (apps.notices.views.NoticeAPIView)

Endpoint covered:
    GET /notice/ -> NoticeAPIView (ListAPIView, IsAuthenticated,
                    NoticePagination: page_size=10, max_page_size=100)
"""

from datetime import date

import pytest
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import AccessToken

from apps.accounts.models import User
from apps.notices.models import Notice

NOTICE_URL = "/api/notice/"

@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def auth_api_client(api_client):
    user = User.objects.create_user(email="student@example.com")
    access = str(AccessToken.for_user(user))
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
    return api_client


def _make_notice(
    notice_id,
    *,
    title=None,
    issuer="Student Evaluation Division (SED)",
    category="Exam",
    posted_on=date(2026, 12, 12),
    is_important=True,
    **extra_fields,
):
    return Notice.objects.create(
        notice_id=notice_id,
        title=title or f"Notice {notice_id}",
        issuer=issuer,
        category=category,
        posted_on=posted_on,
        is_important=is_important,
        **extra_fields,
    )


def _make_notices(count, *, is_important=True):
    return [
        _make_notice(f"notice-{i}", is_important=is_important)
        for i in range(1, count + 1)
    ]
# ---------------------------------------------------------------------------
# Authentication
# ---------------------------------------------------------------------------

# Test: test_notice_list_unauthenticated_returns_401
# Description: GET /notice/ with no Authorization header returns 401 because
#              NoticeAPIView requires IsAuthenticated.
@pytest.mark.django_db
def test_notice_list_unauthenticated_returns_401(api_client):
    response = api_client.get(NOTICE_URL)

    assert response.status_code == 401
    assert (
        response.json()["detail"]
        == "Authentication credentials were not provided."
    )


# Test: test_notice_list_invalid_access_token_returns_401
# Description: GET /notice/ with a malformed/expired access JWT returns 401.
@pytest.mark.django_db
def test_notice_list_invalid_access_token_returns_401(api_client):
    api_client.credentials(HTTP_AUTHORIZATION="Bearer invalid-token")

    response = api_client.get(NOTICE_URL)

    assert response.status_code == 401
    assert "detail" in response.json()


# ---------------------------------------------------------------------------
# Happy path / filtering / serializer / ordering
# ---------------------------------------------------------------------------

# Test: test_notice_list_authenticated_empty_returns_200_empty_results
# Description: An authenticated user with no important notices in the DB
#              gets 200 with count=0 and results=[].
@pytest.mark.django_db
def test_notice_list_authenticated_empty_returns_200_empty_results(auth_api_client):
    response = auth_api_client.get(NOTICE_URL)

    assert response.status_code == 200
    assert response.json() == {
        "count": 0,
        "next": None,
        "previous": None,
        "results": [],
    }


# Test: test_notice_list_returns_only_important_notices
# Description: Only notices with is_important=True are returned; notices
#              with is_important=False are excluded from the response.
@pytest.mark.django_db
def test_notice_list_returns_only_important_notices(auth_api_client):
    _make_notice("important-1", title="Important one")
    _make_notice("important-2", title="Important two")
    _make_notice("regular-1", title="Regular one", is_important=False)
    _make_notice("regular-2", title="Regular two", is_important=False)

    response = auth_api_client.get(NOTICE_URL)

    assert response.status_code == 200
    body = response.json()
    assert body["count"] == 2
    titles = {result["title"] for result in body["results"]}
    assert titles == {"Important one", "Important two"}


# Test: test_notice_list_returns_expected_serializer_fields
# Description: Each result exposes only issuer, category, title and
#              posted_on (NoticeSerializer fields); internal fields such as
#              notice_id, is_important and alert_sent are not leaked.
@pytest.mark.django_db
def test_notice_list_returns_expected_serializer_fields(auth_api_client):
    notice = _make_notice(
        "notice1",
        issuer="Student Evaluation Division (SED)",
        category="Exam",
        title="Term-end examination notice",
        posted_on=date(2026, 12, 12),
        alert_sent=True,
    )

    response = auth_api_client.get(NOTICE_URL)

    assert response.status_code == 200
    (result,) = response.json()["results"]
    assert result == {
        "id": notice.id,
        "issuer": "Student Evaluation Division (SED)",
        "category": "Exam",
        "title": "Term-end examination notice",
        "posted_on": "2026-12-12",
    }


# Test: test_notice_list_ordering_is_posted_on_desc_then_id_desc
# Description: Results are ordered newest first by posted_on, with id
#              descending as the tie-breaker (Notice.Meta.ordering).
@pytest.mark.django_db
def test_notice_list_ordering_is_posted_on_desc_then_id_desc(auth_api_client):
    _make_notice("oldest", title="oldest", posted_on=date(2026, 1, 1))
    _make_notice("middle", title="middle", posted_on=date(2026, 1, 5))
    _make_notice(
        "same-day-first", title="same-day-first", posted_on=date(2026, 1, 10)
    )
    _make_notice(
        "same-day-second", title="same-day-second", posted_on=date(2026, 1, 10)
    )

    response = auth_api_client.get(NOTICE_URL)

    assert response.status_code == 200
    titles = [result["title"] for result in response.json()["results"]]
    assert titles == ["same-day-second", "same-day-first", "middle", "oldest"]


# ---------------------------------------------------------------------------
# Pagination (NoticePagination: page_size=10, max_page_size=100)
# ---------------------------------------------------------------------------

# Test: test_notice_list_pagination_default_page_size_is_10
# Description: With more than 10 important notices and no query params, the
#              response contains 10 results plus count/next/previous links.
@pytest.mark.django_db
def test_notice_list_pagination_default_page_size_is_10(auth_api_client):
    _make_notices(11)

    response = auth_api_client.get(NOTICE_URL)

    assert response.status_code == 200
    body = response.json()
    assert body["count"] == 11
    assert len(body["results"]) == 10
    assert "page=2" in body["next"]
    assert body["previous"] is None


# Test: test_notice_list_pagination_page_query_param
# Description: ?page=2 returns the second page of results and a "previous"
#              link, with no overlap with page 1.
@pytest.mark.django_db
def test_notice_list_pagination_page_query_param(auth_api_client):
    _make_notices(11)

    first_page = auth_api_client.get(NOTICE_URL).json()
    second_page = auth_api_client.get(NOTICE_URL, {"page": 2}).json()

    first_titles = {r["title"] for r in first_page["results"]}
    second_titles = {r["title"] for r in second_page["results"]}
    assert len(first_titles) == 10
    assert len(second_titles) == 1
    assert first_titles.isdisjoint(second_titles)
    assert second_page["previous"] is not None
    assert second_page["next"] is None


# Test: test_notice_list_pagination_page_size_query_param
# Description: ?page_size=5 returns at most 5 results per page.
@pytest.mark.django_db
def test_notice_list_pagination_page_size_query_param(auth_api_client):
    _make_notices(12)

    response = auth_api_client.get(NOTICE_URL, {"page_size": 5})

    assert response.status_code == 200
    body = response.json()
    assert body["count"] == 12
    assert len(body["results"]) == 5
    assert body["next"] is not None


# Test: test_notice_list_pagination_page_size_capped_at_100
# Description: ?page_size=500 is capped at max_page_size=100, so a single
#              page returns at most 100 results.
@pytest.mark.django_db
def test_notice_list_pagination_page_size_capped_at_100(auth_api_client):
    _make_notices(105)

    response = auth_api_client.get(NOTICE_URL, {"page_size": 500})

    assert response.status_code == 200
    body = response.json()
    assert body["count"] == 105
    assert len(body["results"]) == 100
    assert body["next"] is not None


# Test: test_notice_list_pagination_out_of_range_page_returns_404
# Description: Requesting a page beyond the last page returns 404.
@pytest.mark.django_db
def test_notice_list_pagination_out_of_range_page_returns_404(auth_api_client):
    _make_notices(3)

    response = auth_api_client.get(NOTICE_URL, {"page": 2})

    assert response.status_code == 404
    assert response.json() == {"detail": "Invalid page."}
