from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from .serializer import NoticeSerializer, DescriptionSerializer, EmailAlertSerializer
from .models import Notice, Description, EmailAlert
from .pagination import NoticePagination
from django.db import IntegrityError
from rest_framework.response import Response
from rest_framework.exceptions import APIException

# Send notice view
class NoticeAPIView(generics.ListAPIView):
    throttle_classes = []
    queryset = Notice.objects.filter(is_important=True)
    serializer_class = NoticeSerializer
    pagination_class = NoticePagination
    permission_classes = [IsAuthenticated]


class NoticeDescriptionAPIView(generics.RetrieveAPIView):
    throttle_classes = []
    queryset = Description.objects.select_related("notice")
    serializer_class = DescriptionSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = "notice_id"
    lookup_url_kwarg = "notice_id"

# Custom Exception
class AlertAlreadyExists(APIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = "Alert already set for this notice!"
    default_code = "alert_exists"
class EmailAlertCreateAPIView(generics.CreateAPIView):
    queryset = EmailAlert.objects.all()
    serializer_class = EmailAlertSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        try:
            serializer.save(user=self.request.user)
        except IntegrityError:
            raise AlertAlreadyExists()

class EmailAlertListAPIView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = EmailAlertSerializer

    def get_queryset(self):
        queryset = EmailAlert.objects.filter(user=self.request.user).order_by("alert_date")
        return queryset

class EmailAlertDeleteAPIView(generics.DestroyAPIView):
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = EmailAlert.objects.filter(user=self.request.user)
        return queryset