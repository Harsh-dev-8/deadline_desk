from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from .serializer import NoticeSerializer, DescriptionSerializer, EmailAlertSerializer, ContactSerializer, DeadlineSerializer
from .models import Notice, Description, EmailAlert, Deadline
from zoneinfo import ZoneInfo
from django.utils import timezone
from .pagination import NoticePagination
from django.db import IntegrityError
from rest_framework.response import Response
from rest_framework.exceptions import APIException
from django.core.mail import send_mail
from rest_framework.throttling import AnonRateThrottle
from django.conf import settings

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

class ContactRateThrottle(AnonRateThrottle):
    rate = "5/hour"

#Support Mail
class ContactAPIView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ContactRateThrottle]

    def post(self, request):
        serializer = ContactSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {"detail": "Please provide a valid email, subject, and message."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        email = serializer.validated_data["email"]
        subject = serializer.validated_data["subject"]
        message = serializer.validated_data["message"]

        try:
            send_mail(
                subject=f"[DeadlineDesk Support] {subject}",
                message=f"From: {email}\n\n{message}",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[settings.DEFAULT_FROM_EMAIL],
                fail_silently=False,
            )
        except Exception as e:
            return Response(
                {"detail": "Failed to send message. Please try again later."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return Response(
            {"message": "Message sent! We will reply within 2 days."},
            status=status.HTTP_200_OK,
        )


class DeadlineAPIView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        today = timezone.localdate(timezone=ZoneInfo("Asia/Kolkata"))
        deadlines = Deadline.objects.filter(
            is_active=True,
            last_date__gte=today,
        ).order_by("last_date", "id")[:3]
        serializer = DeadlineSerializer(deadlines, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

