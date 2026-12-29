from rest_framework import serializers
from .models import Notice, Description, EmailAlert
from datetime import timedelta 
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

    @staticmethod
    def validate_alert_date(data):
        if data <= timezone.localdate():
            raise serializers.ValidationError("Date must be tomorrow or later!")
        elif data > timezone.localdate() + timedelta(days=90):
            raise serializers.ValidationError("Date mustn't exceed 90 days!")

        return data

