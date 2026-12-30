from django.contrib import admin
from .models import Notice, Description, EmailAlert, Deadline

# Register your models here.

class Notices(admin.ModelAdmin):
    list_display = ('notice_id','issuer','category','title','posted_on')


class DeadlineAdmin(admin.ModelAdmin):
    list_display = ('title', 'last_date', 'is_active')
    list_editable = ('is_active',)


admin.site.register(Notice,Notices)
admin.site.register(Description)
admin.site.register(EmailAlert)
admin.site.register(Deadline, DeadlineAdmin)
