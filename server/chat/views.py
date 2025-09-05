from rest_framework import viewsets, mixins
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Room, Message
from .serializers import RoomSerializer, MessageSerializer


class RoomViewSet(mixins.ListModelMixin, mixins.CreateModelMixin, viewsets.GenericViewSet):
    queryset = Room.objects.all().order_by("-created_at")
    serializer_class = RoomSerializer

    @action(detail=True, methods=["get"], url_path="messages")
    def list_messages(self, request, pk=None):
        room = self.get_object()
        messages = room.messages.all().order_by("-created_at")[:100]
        messages = list(reversed(list(messages)))
        serializer = MessageSerializer(messages, many=True)
        return Response(serializer.data)


class MessageViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    queryset = Message.objects.all()
    serializer_class = MessageSerializer



