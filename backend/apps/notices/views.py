from rest_framework import generics 
from rest_framework.permissions import IsAuthenticated
from .serializer import NoticeSerializer
from .models import Notice
from .pagination import NoticePagination

# Send notice view
class NoticeAPIView(generics.ListAPIView):
    queryset = Notice.objects.filter(is_important=True)
    serializer_class = NoticeSerializer
    pagination_class = NoticePagination
    # permission_classes = [IsAuthenticated]


