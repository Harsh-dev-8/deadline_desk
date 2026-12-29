"""
Test file: Notice scraper + fetch_notices command
         (apps.notices.scraper, apps.notices.management.commands.fetch_notices)

Mocks needed: requests.get (fetch_page_text) and/or fetch_page_text +
              parse_notices (management command).
"""

from datetime import date
from io import StringIO
from unittest.mock import Mock, patch

import pytest
import requests
from django.core.management import call_command
from django.core.management.base import CommandError

from apps.notices import scraper
from apps.notices.models import Notice
from apps.notices.scraper import fetch_page_text, parse_notices

COMMAND_MODULE = "apps.notices.management.commands.fetch_notices"


def _page_html(rows_html):
    return (
        '<html><body><table id="announcement"><tbody>'
        f"{rows_html}"
        "</tbody></table></body></html>"
    )


def _row_html(
    *,
    issuer="Student Evaluation Division (SED)",
    posted_on="12-12-2026",
    notice_id="notice1",
    category="Exam",
    title="Term-end examination notice",
    include_anchor=True,
    include_target=True,
    include_label=True,
    include_heading=True,
):
    anchor = ""
    if include_anchor:
        target = f' data-bs-target="#{notice_id}"' if include_target else ""
        anchor = f"<a{target}>View</a>"
    label = f'<label class="fw-bold">{category}:</label>' if include_label else ""
    heading = f'<h1 class="modal-title">{title}</h1>' if include_heading else ""
    return (
        f"<tr><td>1</td><td>{issuer}</td>"
        f"<td>{anchor}{label}{heading}</td>"
        f"<td>{posted_on}</td></tr>"
    )


def _parsed_notice(
    *,
    notice_id="notice1",
    issuer="Student Evaluation Division (SED)",
    category="Exam",
    title="Term-end examination notice",
    posted_on=date(2026, 12, 12),
):
    return {
        "notice_id": notice_id,
        "issuer": issuer,
        "category": category,
        "title": title,
        "posted_on": posted_on,
    }
# ---------------------------------------------------------------------------
# parse_notices (apps.notices.scraper)
# ---------------------------------------------------------------------------

# Test: test_parse_notices_valid_html_returns_notice_dicts
# Description: Valid IGNOU announcements HTML (table#announcement > tbody >
#              rows) parses into one dict per row.
def test_parse_notices_valid_html_returns_notice_dicts():
    html = _page_html(
        _row_html(notice_id="notice1") + _row_html(notice_id="notice2")
    )

    notices = parse_notices(html)

    assert len(notices) == 2
    assert [n["notice_id"] for n in notices] == ["notice1", "notice2"]
    for notice in notices:
        assert set(notice) == {
            "notice_id",
            "issuer",
            "category",
            "title",
            "posted_on",
        }


# Test: test_parse_notices_extracts_expected_fields
# Description: Each parsed dict contains notice_id (anchor data-bs-target
#              without "#"), issuer (cell 1), category (label text without
#              trailing ":"), title (h1.modal-title) and posted_on parsed
#              as a date from "%d-%m-%Y".
def test_parse_notices_extracts_expected_fields():
    html = _page_html(
        _row_html(
            issuer="  Student Registration Division (SRD)  ",
            notice_id="notice42",
            category="Admission",
            title="Admission schedule 2027",
            posted_on="05-01-2027",
        )
    )

    notices = parse_notices(html)

    assert notices == [
        {
            "notice_id": "notice42",
            "issuer": "Student Registration Division (SRD)",
            "category": "Admission",
            "title": "Admission schedule 2027",
            "posted_on": date(2027, 1, 5),
        }
    ]


# Test: test_parse_notices_missing_announcement_table_raises_value_error
# Description: HTML without table#announcement raises ValueError signalling
#              the IGNOU page layout may have changed.
def test_parse_notices_missing_announcement_table_raises_value_error():
    html = "<html><body><p>no announcement table here</p></body></html>"

    with pytest.raises(ValueError, match="announcement table not found"):
        parse_notices(html)


# Test: test_parse_notices_missing_tbody_raises_value_error
# Description: HTML with table#announcement but no tbody raises ValueError.
def test_parse_notices_missing_tbody_raises_value_error():
    html = '<html><body><table id="announcement"></table></body></html>'

    with pytest.raises(ValueError, match="tbody not found"):
        parse_notices(html)


# Test: test_parse_notices_skips_row_with_wrong_cell_count
# Description: Rows whose cell count is not exactly 4 are skipped (logged)
#              and do not appear in the result.
def test_parse_notices_skips_row_with_wrong_cell_count():
    bad_row = "<tr><td>1</td><td>Only three cells</td><td>2026</td></tr>"
    html = _page_html(_row_html(notice_id="good1") + bad_row + _row_html(notice_id="good2"))

    notices = parse_notices(html)

    assert [n["notice_id"] for n in notices] == ["good1", "good2"]


# Test: test_parse_notices_skips_row_missing_anchor_label_or_heading
# Description: Rows missing the anchor (or its data-bs-target), the fw-bold
#              label, or the h1.modal-title heading are skipped.
def test_parse_notices_skips_row_missing_anchor_label_or_heading():
    html = _page_html(
        _row_html(notice_id="no-anchor", include_anchor=False)
        + _row_html(notice_id="no-target", include_target=False)
        + _row_html(notice_id="no-label", include_label=False)
        + _row_html(notice_id="no-heading", include_heading=False)
        + _row_html(notice_id="good1")
    )

    notices = parse_notices(html)

    assert [n["notice_id"] for n in notices] == ["good1"]


# Test: test_parse_notices_skips_row_with_bad_date
# Description: Rows whose date cell does not match "%d-%m-%Y" are skipped
#              instead of raising.
def test_parse_notices_skips_row_with_bad_date():
    html = _page_html(
        _row_html(notice_id="bad-date", posted_on="2026-12-12")
        + _row_html(notice_id="good1")
    )

    notices = parse_notices(html)

    assert [n["notice_id"] for n in notices] == ["good1"]


# Test: test_parse_notices_empty_tbody_returns_empty_list
# Description: A valid announcement table with an empty tbody parses to [].
def test_parse_notices_empty_tbody_returns_empty_list():
    assert parse_notices(_page_html("")) == []


# ---------------------------------------------------------------------------
# fetch_page_text (apps.notices.scraper)
# ---------------------------------------------------------------------------

# Test: test_fetch_page_text_success_returns_html
# Description: A successful requests.get (mocked) returns the page HTML
#              with utf-8 encoding, using the announcements URL, project
#              User-Agent header and connect/read timeouts.
def test_fetch_page_text_success_returns_html():
    mock_response = Mock()
    mock_response.text = "<html>announcements</html>"

    with patch("apps.notices.scraper.requests.get", return_value=mock_response) as mock_get:
        result = fetch_page_text()

    assert result == "<html>announcements</html>"
    assert mock_response.encoding == "utf-8"
    mock_get.assert_called_once_with(
        scraper.ANNOUNCEMENTS_URL, headers=scraper.headers, timeout=(5, 60)
    )


# Test: test_fetch_page_text_request_exception_raises_runtime_error
# Description: requests.RequestException (e.g. connection failure) is
#              wrapped and re-raised as RuntimeError.
def test_fetch_page_text_request_exception_raises_runtime_error():
    with patch(
        "apps.notices.scraper.requests.get",
        side_effect=requests.ConnectionError("connection failed"),
    ):
        with pytest.raises(
            RuntimeError, match="Could not fetch IGNOU announcements"
        ):
            fetch_page_text()


# Test: test_fetch_page_text_http_status_error_raises_runtime_error
# Description: An HTTP error status (raise_for_status) is wrapped and
#              re-raised as RuntimeError.
def test_fetch_page_text_http_status_error_raises_runtime_error():
    mock_response = Mock()
    mock_response.raise_for_status.side_effect = requests.HTTPError("404 Not Found")

    with patch("apps.notices.scraper.requests.get", return_value=mock_response):
        with pytest.raises(
            RuntimeError, match="Could not fetch IGNOU announcements"
        ) as exc_info:
            fetch_page_text()

    assert isinstance(exc_info.value.__cause__, requests.HTTPError)


# ---------------------------------------------------------------------------
# fetch_notices management command
# ---------------------------------------------------------------------------

# Test: test_fetch_notices_command_creates_new_notices_and_counts_them
# Description: Running the command with mocked fetch/parse creates a Notice
#              per parsed item and reports "New notices created = N,
#              Existed notices = 0".
@pytest.mark.django_db
def test_fetch_notices_command_creates_new_notices_and_counts_them():
    out = StringIO()
    with (
        patch(f"{COMMAND_MODULE}.fetch_page_text", return_value="<html>page</html>") as mock_fetch,
        patch(
            f"{COMMAND_MODULE}.parse_notices",
            return_value=[
                _parsed_notice(notice_id="notice1"),
                _parsed_notice(notice_id="notice2", title="Second notice"),
            ],
        ) as mock_parse,
    ):
        call_command("fetch_notices", stdout=out)

    mock_fetch.assert_called_once_with()
    mock_parse.assert_called_once_with("<html>page</html>")
    n1 = Notice.objects.get(notice_id="notice1")
    n2 = Notice.objects.get(notice_id="notice2")
    assert out.getvalue().strip() == f"[1] NEW (pk={n1.pk}, id=notice1): Term-end examination notice\n[1] Important notice email sent for id=notice1\n[2] NEW (pk={n2.pk}, id=notice2): Second notice\n[2] Important notice email sent for id=notice2\nSummary -> New notices created: 2, Existing notices: 0"

    assert Notice.objects.count() == 2
    notice = Notice.objects.get(notice_id="notice1")
    assert notice.issuer == "Student Evaluation Division (SED)"
    assert notice.category == "Exam"
    assert notice.title == "Term-end examination notice"
    assert notice.posted_on == date(2026, 12, 12)
    assert notice.alert_sent is False


# Test: test_fetch_notices_command_existing_notice_is_not_duplicated
# Description: Re-running the command for an already-known notice_id creates
#              no duplicate (get_or_create by notice_id) and counts it as
#              existing.
@pytest.mark.django_db
def test_fetch_notices_command_existing_notice_is_not_duplicated():
    Notice.objects.create(
        notice_id="notice1",
        issuer="Student Evaluation Division (SED)",
        category="Exam",
        title="Original title",
        posted_on=date(2026, 12, 12),
    )
    out = StringIO()
    with (
        patch(f"{COMMAND_MODULE}.fetch_page_text", return_value="<html>page</html>"),
        patch(
            f"{COMMAND_MODULE}.parse_notices",
            return_value=[
                _parsed_notice(notice_id="notice1", title="Edited title"),
                _parsed_notice(notice_id="notice2"),
            ],
        ),
    ):
        call_command("fetch_notices", stdout=out)

    n2 = Notice.objects.get(notice_id="notice2")
    assert out.getvalue().strip() == f"[2] NEW (pk={n2.pk}, id=notice2): Term-end examination notice\n[2] Important notice email sent for id=notice2\nSummary -> New notices created: 1, Existing notices: 1"
    assert Notice.objects.count() == 2
    assert Notice.objects.get(notice_id="notice1").title == "Edited title"


# Test: test_fetch_notices_command_marks_sed_and_srd_issuers_important
# Description: Notices whose issuer ends with "(SED)" or "(SRD)" are created
#              with is_important=True.
@pytest.mark.django_db
def test_fetch_notices_command_marks_sed_and_srd_issuers_important():
    with (
        patch(f"{COMMAND_MODULE}.fetch_page_text", return_value="<html>page</html>"),
        patch(
            f"{COMMAND_MODULE}.parse_notices",
            return_value=[
                _parsed_notice(
                    notice_id="sed1", issuer="Student Evaluation Division (SED)"
                ),
                _parsed_notice(
                    notice_id="srd1", issuer="Student Registration Division (SRD)"
                ),
            ],
        ),
    ):
        call_command("fetch_notices", stdout=StringIO())

    assert Notice.objects.get(notice_id="sed1").is_important is True
    assert Notice.objects.get(notice_id="srd1").is_important is True


# Test: test_fetch_notices_command_does_not_mark_other_issuers_important
# Description: Notices from any other issuer are created with
#              is_important=False.
@pytest.mark.django_db
def test_fetch_notices_command_does_not_mark_other_issuers_important():
    with (
        patch(f"{COMMAND_MODULE}.fetch_page_text", return_value="<html>page</html>"),
        patch(
            f"{COMMAND_MODULE}.parse_notices",
            return_value=[
                _parsed_notice(notice_id="other1", issuer="Regional Centre Delhi"),
                _parsed_notice(notice_id="other2", issuer="Some Division SED"),
            ],
        ),
    ):
        call_command("fetch_notices", stdout=StringIO())

    assert Notice.objects.get(notice_id="other1").is_important is False
    assert Notice.objects.get(notice_id="other2").is_important is False


# Test: test_fetch_notices_command_fetch_failure_raises_command_error
# Description: fetch_page_text raising RuntimeError surfaces as CommandError
#              and no notices are created.
@pytest.mark.django_db
def test_fetch_notices_command_fetch_failure_raises_command_error():
    with (
        patch(
            f"{COMMAND_MODULE}.fetch_page_text",
            side_effect=RuntimeError("network down"),
        ),
        patch(f"{COMMAND_MODULE}.parse_notices") as mock_parse,
    ):
        with pytest.raises(CommandError, match="network down"):
            call_command("fetch_notices", stdout=StringIO())

    mock_parse.assert_not_called()
    assert Notice.objects.count() == 0


# Test: test_fetch_notices_command_parse_failure_raises_command_error
# Description: parse_notices raising ValueError surfaces as CommandError and
#              no notices are created.
@pytest.mark.django_db
def test_fetch_notices_command_parse_failure_raises_command_error():
    with (
        patch(f"{COMMAND_MODULE}.fetch_page_text", return_value="<html>page</html>"),
        patch(
            f"{COMMAND_MODULE}.parse_notices",
            side_effect=ValueError("announcement table not found"),
        ),
    ):
        with pytest.raises(CommandError, match="announcement table not found"):
            call_command("fetch_notices", stdout=StringIO())

    assert Notice.objects.count() == 0