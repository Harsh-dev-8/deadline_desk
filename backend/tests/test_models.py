"""
Test file: Models (accounts.User / MagicLinkToken, notices.Notice)

Planned tests in this file:
    - test_user_manager_create_user_without_email_raises_value_error
    - test_user_manager_create_user_normalizes_email
    - test_user_manager_create_user_sets_unusable_password_and_defaults
    - test_user_manager_create_superuser_sets_staff_and_superuser_flags
    - test_user_str_returns_email
    - test_magic_link_token_generates_unique_default_token
    - test_magic_link_token_is_valid_for_unused_token_within_10_minutes
    - test_magic_link_token_is_invalid_after_10_minutes
    - test_magic_link_token_is_invalid_when_used
    - test_magic_link_token_is_invalid_at_exactly_10_minutes
    - test_notice_str_returns_title
    - test_notice_is_important_and_alert_sent_default_to_false
    - test_notice_ordering_is_posted_on_desc_then_id_desc

Note: All tests below are placeholders for now - implement assertions later.
"""

# ---------------------------------------------------------------------------
# UserManager / User (apps.accounts.models)
# ---------------------------------------------------------------------------

# Test: test_user_manager_create_user_without_email_raises_value_error
# Description: create_user("") / create_user(None) raises ValueError
#              "Email is required" and creates no user.
def test_user_manager_create_user_without_email_raises_value_error():
    pass


# Test: test_user_manager_create_user_normalizes_email
# Description: create_user normalizes the email domain (BaseUserManager
#              .normalize_email) before saving.
def test_user_manager_create_user_normalizes_email():
    pass


# Test: test_user_manager_create_user_sets_unusable_password_and_defaults
# Description: create_user sets an unusable password (passwordless magic-link
#              account), is_active=True by default, and is_staff /
#              is_superuser=False unless explicitly passed.
def test_user_manager_create_user_sets_unusable_password_and_defaults():
    pass


# Test: test_user_manager_create_superuser_sets_staff_and_superuser_flags
# Description: create_superuser defaults is_staff=True and is_superuser=True
#              while still delegating to create_user.
def test_user_manager_create_superuser_sets_staff_and_superuser_flags():
    pass


# Test: test_user_str_returns_email
# Description: str(user) returns the user's email (USERNAME_FIELD=email).
def test_user_str_returns_email():
    pass


# ---------------------------------------------------------------------------
# MagicLinkToken (apps.accounts.models)
# ---------------------------------------------------------------------------

# Test: test_magic_link_token_generates_unique_default_token
# Description: A new MagicLinkToken gets a non-empty default token value
#              (secrets.token_urlsafe), unique across tokens.
def test_magic_link_token_generates_unique_default_token():
    pass


# Test: test_magic_link_token_is_valid_for_unused_token_within_10_minutes
# Description: is_valid() is True for an unused token checked within
#              10 minutes of created_at.
def test_magic_link_token_is_valid_for_unused_token_within_10_minutes():
    pass


# Test: test_magic_link_token_is_invalid_after_10_minutes
# Description: is_valid() is False once more than 10 minutes have passed
#              since created_at, even if the token was never used.
def test_magic_link_token_is_invalid_after_10_minutes():
    pass


# Test: test_magic_link_token_is_invalid_when_used
# Description: is_valid() is False when is_used=True, even within the
#              10-minute window (single-use enforcement).
def test_magic_link_token_is_invalid_when_used():
    pass


# Test: test_magic_link_token_is_invalid_at_exactly_10_minutes
# Description: is_valid() uses a strict "< expiry" comparison, so at exactly
#              created_at + 10 minutes the token is already invalid.
def test_magic_link_token_is_invalid_at_exactly_10_minutes():
    pass


# ---------------------------------------------------------------------------
# Notice (apps.notices.models)
# ---------------------------------------------------------------------------

# Test: test_notice_str_returns_title
# Description: str(notice) returns the notice title.
def test_notice_str_returns_title():
    pass


# Test: test_notice_is_important_and_alert_sent_default_to_false
# Description: A newly created Notice defaults is_important=False and
#              alert_sent=False.
def test_notice_is_important_and_alert_sent_default_to_false():
    pass


# Test: test_notice_ordering_is_posted_on_desc_then_id_desc
# Description: Notice.Meta.ordering is ("-posted_on", "-id"), so querysets
#              return newest notices first with id descending on ties.
def test_notice_ordering_is_posted_on_desc_then_id_desc():
    pass
