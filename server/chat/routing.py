from django.urls import re_path
from . import ws_consumers

websocket_urlpatterns = [
    re_path(r"ws/chat/(?P<room_name>[^/]+)/$", ws_consumers.ChatConsumer.as_asgi()),
]



