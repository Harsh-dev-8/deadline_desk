from django.core.management.base import BaseCommand
from notices.scraper import parse_notices 
from notices.models import Notice
from typing import override

# command for fetching ignou notices 
class Command(BaseCommand):
    @override
    def handle(self,*args,**options) -> None:
        new = 0             
        existing = 0        

        """ FILE OPENER #WILL BE CHANGED WITH REQUESTS WHICH FETCHES IGNOU NOTICES """
        with open("notices/sample.html", "r", encoding="utf-8") as file:
            notices = parse_notices(file.read())                             
        for each_notice in notices:                                        # looping over each notice 
            _, created = Notice.objects.get_or_create(                      
                    notice_id = each_notice['notice_id'],                  # Look up by notice_id only so an edited title doesnt 
                                                                           # cause a duplicated notice_id crash
                    defaults = {"issuer": each_notice['issuer'],
                              "category": each_notice['category'],
                              "title": each_notice['title'],
                              "posted_on": each_notice['posted_on']}
                    )
            if created:                                                    # check if  notices that already exist or not
                new += 1
            else:
                existing += 1

        self.stdout.write(f"New notices created = {new}, Existed notices = {existing}")

