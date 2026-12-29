from django.core.management.base import BaseCommand, CommandError
from apps.notices.models import EmailAlert
from django.utils import timezone

from django.core.mail import send_mail
from django.conf import settings
from typing import override

class Command(BaseCommand):
    @override
    def handle(self, *args, **options):
        alert_notices = EmailAlert.objects.filter(
            alert_date__lte=timezone.localdate(),
            is_sent=False)
        failed = 0

        for alert in alert_notices:
            try:
                sent = send_mail(
                    subject="DeadlineDesk reminder: IGNOU notice",
                    message=(
                        "Hello,\n\n"
                        "This is your reminder for this notice:\n\n"
                        f"{alert.notice}\n\n"
                        "Please confirm dates on the official IGNOU website.\n\n"
                        "- DeadlineDesk"
                    ),
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[alert.user.email],
                )
                if sent:
                    alert.is_sent = True
                    alert.save(update_fields=["is_sent"])
            except Exception as e:
                failed += 1
                self.stderr.write(f"Alert {alert.id} failed: {e}")
        if failed:
            raise CommandError(f"{failed} alert(s) failed to send")
