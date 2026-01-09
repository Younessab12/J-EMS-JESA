from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from api.models import Notification, NotificationUser
from api.serializers import NotificationSerializer


class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None 


    def get_queryset(self):
        # Fetch notifications assigned to this user
        return Notification.objects.filter(user_status__user=self.request.user.user).order_by("-created_at")

    # ✅ Mark ONE as read for current user
    @action(detail=True, methods=["put"])
    def mark_read(self, request, pk=None):
        notif = self.get_object()
        notif_user = NotificationUser.objects.filter(
            user=request.user.user, notification=notif
        ).first()
        if notif_user:
            notif_user.read = True
            notif_user.read_at = timezone.now()
            notif_user.save()
        return Response({"status": "read", "id": notif.id})

    # ✅ Mark ALL as read for current user
    @action(detail=False, methods=["put"])
    def mark_all_read(self, request):
        count = NotificationUser.objects.filter(user=request.user.user, read=False).update(
            read=True, read_at=timezone.now()
        )
        return Response({"status": "all read", "count": count})
