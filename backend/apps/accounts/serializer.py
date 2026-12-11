from rest_framework import serializers
from .models import User

#Login Serializer
class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
