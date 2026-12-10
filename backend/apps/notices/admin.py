from django.contrib import admin
from .models import Notice

# Register your models here.

class Notices(admin.ModelAdmin):
    list_display = ('notice_id','issuer','category','title','posted_on')


admin.site.register(Notice,Notices)