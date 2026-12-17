from typing import override

from django.conf import settings
from django.core.mail import send_mail
from django.core.management.base import BaseCommand, CommandError

from apps.notices.models import Notice
from apps.notices.scraper import fetch_page_text, parse_notices

IMPORTANT_ISSUER_ENDINGS: tuple[str, str, str] = ("(SED)", "(SRD)", "(CPC)")


class Command(BaseCommand):
    help = "Fetch IGNOU notices, save new ones to the database, and email alerts for important notices."

    @override
    def handle(self, *args, **options) -> None:
        new_count: int = 0
        existing_count: int = 0

        try:
            html_text = fetch_page_text()
        except RuntimeError as exc:
            raise CommandError(f"Failed to fetch notices page: {exc}") from exc

        try:
            notices = parse_notices(html_text)
        except ValueError as exc:
            raise CommandError(f"Failed to parse notices: {exc}") from exc

        for idx, notice_data in enumerate(notices, start=1):
            issuer: str = notice_data["issuer"]
            is_important: bool = issuer.endswith(IMPORTANT_ISSUER_ENDINGS)

            notice_obj, created = Notice.objects.get_or_create(
                notice_id=notice_data["notice_id"],
                defaults={
                    "issuer": issuer,
                    "category": notice_data["category"],
                    "title": notice_data["title"],
                    "posted_on": notice_data["posted_on"],
                    "is_important": is_important,
                },
            )

            if created:
                new_count += 1
                self.stdout.write(
                    f"[{idx}] NEW (pk={notice_obj.pk}, id={notice_obj.notice_id}): {notice_obj.title}"
                )

                if is_important:
                    recipients = ["jangraharsh213@gmail.com"]
                    if settings.DEFAULT_FROM_EMAIL and settings.DEFAULT_FROM_EMAIL not in recipients:
                        recipients.append(settings.DEFAULT_FROM_EMAIL)

                    send_mail(
                        subject="New Important IGNOU Notice Added — Review Required",
                        message=(
                            f"New important notice detected:\n\n"
                            f"Title: {notice_obj.title}\n"
                            f"Issuer: {notice_obj.issuer}\n"
                            f"Category: {notice_obj.category}\n"
                            f"Posted On: {notice_obj.posted_on}\n"
                            f"Notice ID: {notice_obj.notice_id}"
                        ),
                        from_email=settings.DEFAULT_FROM_EMAIL,
                        recipient_list=recipients,
                    )
                    self.stdout.write(
                        f"[{idx}] Important notice email sent for id={notice_obj.notice_id}"
                    )
            else:
                existing_count += 1

        self.stdout.write(
            f"Summary -> New notices created: {new_count}, Existing notices: {existing_count}"
        )
