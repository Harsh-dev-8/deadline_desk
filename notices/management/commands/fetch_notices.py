from datetime import date
from django.core.management.base import BaseCommand, CommandError
from notices.scraper import parse_notices, fetch_page_text 
from notices.models import Notice
from typing import override

IMPORTANT_ISSUER_ENDINGS: tuple[str,str] = ("(SED)", "(SRD)")

# command for fetching ignou notices 
class Command(BaseCommand):
    @override
    def handle(self,*args,**options) -> None:
        new: int = 0             
        existing: int = 0        
        alert_notices: list[dict[str, str | date]] = []

        try:
            html_text = fetch_page_text()
        except RuntimeError as e:
            raise CommandError(str(e)) from e

        try:
            notices = parse_notices(html_text)
        except ValueError as e:
            raise CommandError(str(e)) from e
        
        for each_notice in notices:                                        # looping over each notice 
            is_important: bool = each_notice['issuer'].endswith(IMPORTANT_ISSUER_ENDINGS)

            _, created = Notice.objects.get_or_create(                      
                    notice_id = each_notice['notice_id'],                  # Look up by notice_id only so an edited title doesnt 
                                                                           # cause a duplicated notice_id crash
                    defaults = {"issuer": each_notice['issuer'],
                              "category": each_notice['category'],
                              "title": each_notice['title'],
                              "posted_on": each_notice['posted_on'],
                              "is_important": is_important
                                })
            if created:                                                    # check if  notices that already exist or not
                new += 1
                if is_important:
                    alert_notices.append(each_notice)
            else:
                existing += 1
        self.stdout.write(f"New notices created = {new}, Existed notices = {existing}")
        self.stdout.write(f"Length of Important alert_notices are {len(alert_notices)}")
        for i in alert_notices:
            self.stdout.write(f"The Important alert_notices are = {i}")











