from rest_framework import generics 
from rest_framework.permissions import IsAuthenticated
from .serializer import NoticeSerializer, DescriptionSerializer
from .models import Notice, Description
from .pagination import NoticePagination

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