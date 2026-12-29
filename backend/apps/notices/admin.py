from django.contrib import admin
from .models import Notice, Description, EmailAlert

# Register your models here.

class Notices(admin.ModelAdmin):
    list_display = ('notice_id','issuer','category','title','posted_on')


admin.site.register(Notice,Notices)
admin.site.register(Description)
admin.site.register(EmailAlert)
