"""
Test file: Models (accounts.User / MagicLinkToken, notices.Notice)
"""
from datetime import date, timedelta
import pytest
from django.utils import timezone
from apps.accounts.models import MagicLinkToken, User
from apps.notices.models import Notice

def _backdate_token(token, delta):
    MagicLinkToken.objects.filter(pk=token.pk).update(
        created_at=timezone.now() - delta
    )
    token.refresh_from_db()
    return token


def _make_notice(**kwargs):
    defaults = {
        "notice_id": "notice1",
        "issuer": "Student Evaluation Division (SED)",
        "category": "Exam",
        "title": "Term-end examination notice",
        "posted_on": date(2026, 12, 12),
    }
    defaults.update(kwargs)
    return Notice.objects.create(**defaults)

# ---------------------------------------------------------------------------
# UserManager / User (apps.accounts.models)
# ---------------------------------------------------------------------------

# Test: test_user_manager_create_user_without_email_raises_value_error
# Description: create_user("") / create_user(None) raises ValueError
#              "Email is required" and creates no user.
@pytest.mark.django_db
def test_user_manager_create_user_without_email_raises_value_error():
    with pytest.raises(ValueError, match="Email is required"):
        User.objects.create_user("")
    with pytest.raises(ValueError, match="Email is required"):
        User.objects.create_user(None)

    assert User.objects.count() == 0


# Test: test_user_manager_create_user_normalizes_email
# Description: create_user normalizes the email domain (BaseUserManager
#              .normalize_email) before saving.
@pytest.mark.django_db
def test_user_manager_create_user_normalizes_email():
    user = User.objects.create_user("Student@EXAMPLE.COM")

    assert user.email == "Student@example.com"
    user.refresh_from_db()
    assert user.email == "Student@example.com"


# Test: test_user_manager_create_user_sets_unusable_password_and_defaults
# Description: create_user sets an unusable password (passwordless magic-link
#              account), is_active=True by default, and is_staff /
#              is_superuser=False unless explicitly passed.
@pytest.mark.django_db
def test_user_manager_create_user_sets_unusable_password_and_defaults():
    user = User.objects.create_user("student@example.com")

    assert user.has_usable_password() is False
    assert user.is_active is True
    assert user.is_staff is False
    assert user.is_superuser is False

    staff_user = User.objects.create_user("staff@example.com", is_staff=True)
    assert staff_user.is_staff is True


# Test: test_user_manager_create_superuser_sets_staff_and_superuser_flags
# Description: create_superuser defaults is_staff=True and is_superuser=True
#              while still delegating to create_user.
@pytest.mark.django_db
def test_user_manager_create_superuser_sets_staff_and_superuser_flags():
    superuser = User.objects.create_superuser("admin@example.com")

    assert superuser.is_staff is True
    assert superuser.is_superuser is True
    assert superuser.is_active is True
    assert superuser.has_usable_password() is False


# Test: test_user_str_returns_email
# Description: str(user) returns the user's email (USERNAME_FIELD=email).
def test_user_str_returns_email():
    assert str(User(email="student@example.com")) == "student@example.com"


# ---------------------------------------------------------------------------
# MagicLinkToken (apps.accounts.models)
# ---------------------------------------------------------------------------

# Test: test_magic_link_token_generates_unique_default_token
# Description: A new MagicLinkToken gets a non-empty default token value
#              (secrets.token_urlsafe), unique across tokens.
@pytest.mark.django_db
def test_magic_link_token_generates_unique_default_token():
    first = MagicLinkToken.objects.create(email="one@example.com")
    second = MagicLinkToken.objects.create(email="two@example.com")

    assert first.token
    assert second.token
    assert first.token != second.token


# Test: test_magic_link_token_is_valid_for_unused_token_within_10_minutes
# Description: is_valid() is True for an unused token checked within
#              10 minutes of created_at.
@pytest.mark.django_db
def test_magic_link_token_is_valid_for_unused_token_within_10_minutes():
    token = MagicLinkToken.objects.create(email="student@example.com")
    assert token.is_valid() is True

    _backdate_token(token, timedelta(minutes=9))
    assert token.is_valid() is True


# Test: test_magic_link_token_is_invalid_after_10_minutes
# Description: is_valid() is False once more than 10 minutes have passed
#              since created_at, even if the token was never used.
@pytest.mark.django_db
def test_magic_link_token_is_invalid_after_10_minutes():
    token = MagicLinkToken.objects.create(email="student@example.com")

    _backdate_token(token, timedelta(minutes=11))

    assert token.is_used is False
    assert token.is_valid() is False


# Test: test_magic_link_token_is_invalid_when_used
# Description: is_valid() is False when is_used=True, even within the
#              10-minute window (single-use enforcement).
@pytest.mark.django_db
def test_magic_link_token_is_invalid_when_used():
    token = MagicLinkToken.objects.create(
        email="student@example.com", is_used=True
    )

    assert token.is_valid() is False


# Test: test_magic_link_token_is_invalid_at_exactly_10_minutes
# Description: is_valid() uses a strict "< expiry" comparison, so at exactly
#              created_at + 10 minutes the token is already invalid.
@pytest.mark.django_db
def test_magic_link_token_is_invalid_at_exactly_10_minutes():
    token = MagicLinkToken.objects.create(email="student@example.com")

    _backdate_token(token, timedelta(minutes=10))

    assert token.is_valid() is False


# ---------------------------------------------------------------------------
# Notice (apps.notices.models)
# ---------------------------------------------------------------------------

# Test: test_notice_str_returns_title
# Description: str(notice) returns the notice title.
def test_notice_str_returns_title():
    assert str(Notice(title="Exam notice")) == "Exam notice"


# Test: test_notice_is_important_and_alert_sent_default_to_false
# Description: A newly created Notice defaults is_important=False and
#              alert_sent=False.
@pytest.mark.django_db
def test_notice_is_important_and_alert_sent_default_to_false():
    notice = _make_notice()

    assert notice.is_important is False
    assert notice.alert_sent is False


# Test: test_notice_ordering_is_posted_on_desc_then_id_desc
# Description: Notice.Meta.ordering is ("-posted_on", "-id"), so querysets
#              return newest notices first with id descending on ties.
@pytest.mark.django_db
def test_notice_ordering_is_posted_on_desc_then_id_desc():
    _make_notice(notice_id="oldest", title="oldest", posted_on=date(2026, 1, 1))
    _make_notice(notice_id="middle", title="middle", posted_on=date(2026, 1, 5))
    _make_notice(
        notice_id="same-day-first",
        title="same-day-first",
        posted_on=date(2026, 1, 10),
    )
    _make_notice(
        notice_id="same-day-second",
        title="same-day-second",
        posted_on=date(2026, 1, 10),
    )

    assert Notice._meta.ordering == ("-posted_on", "-id")
    assert [n.title for n in Notice.objects.all()] == [
        "same-day-second",
        "same-day-first",
        "middle",
        "oldest",
    ]
