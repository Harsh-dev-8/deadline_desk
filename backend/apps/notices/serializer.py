from rest_framework import serializers
from .models import Notice, Description

class NoticeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notice
        fields = ['id', 'issuer', 'category', 'title', 'posted_on']


class DescriptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Description
        fields = ['summary', 'what_to_do', 'last_date', 'link']


