from rest_framework import serializers
from .models import Notice, Description, EmailAlert, Deadline
from datetime import timedelta
from zoneinfo import ZoneInfo
from django.utils import timezone

class NoticeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notice
        fields = ['id', 'issuer', 'category', 'title', 'posted_on']


class DescriptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Description
        fields = ['summary', 'what_to_do', 'last_date', 'link']

class EmailAlertSerializer(serializers.ModelSerializer):
    notice_title = serializers.CharField(source='notice.title', read_only=True)

    class Meta:
        model = EmailAlert
        fields = ['id', 'alert_date', 'notice', 'notice_title', 'is_sent', 'user']
        read_only_fields = ['user', 'is_sent']

    def validate_alert_date(self, data):
        if data <= timezone.localdate():
            raise serializers.ValidationError("Date must be tomorrow or later!")
        elif data > timezone.localdate() + timedelta(days=90):
            raise serializers.ValidationError("Date mustn't exceed 90 days!")

        return data

class ContactSerializer(serializers.Serializer):
    email = serializers.EmailField()
    subject = serializers.CharField(max_length=200, trim_whitespace=True)
    message = serializers.CharField(max_length=2000, trim_whitespace=True)


class DeadlineSerializer(serializers.ModelSerializer):
    days_left = serializers.SerializerMethodField()

    class Meta:
        model = Deadline
        fields = ['id', 'title', 'subtitle', 'last_date', 'days_left']

    def get_days_left(self, obj):
        today = timezone.localdate(timezone=ZoneInfo("Asia/Kolkata"))
        return (obj.last_date - today).days

