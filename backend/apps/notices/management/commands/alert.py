from django.core.management.base import BaseCommand
from apps.notices.models import Notice, EmailAlert
from apps.accounts.models import User

from typing import override

class Command(BaseCommand):
    @override
    def handle(self, *args, **options):
        notices = EmailAlert()
