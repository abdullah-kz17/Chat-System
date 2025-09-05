import json
import logging
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from urllib.parse import parse_qs
from .models import Room, Message

logger = logging.getLogger(__name__)


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_name = self.scope["url_route"]["kwargs"]["room_name"]
        self.group_name = f"chat_{self.room_name}"
        # Presence: get userId from query string
        self.user_id = ""
        try:
            raw_qs = self.scope.get("query_string", b"")
            if raw_qs:
                params = parse_qs(raw_qs.decode())
                self.user_id = params.get("userId", [""])[0]
        except Exception:
            self.user_id = ""
        try:
            await self.channel_layer.group_add(self.group_name, self.channel_name)
            await self.accept()
            logger.info("WS connected room=%s channel=%s", self.room_name, self.channel_name)
            if self.user_id:
                await self.channel_layer.group_send(
                    self.group_name,
                    {
                        "type": "chat.presence",
                        "presence": {"event": "join", "user_id": self.user_id},
                    },
                )
        except Exception as e:
            logger.exception("WS connect error room=%s: %s", self.room_name, e)
            # if accept failed, just close
            try:
                await self.close()
            except Exception:
                pass

    async def disconnect(self, close_code):
        try:
            await self.channel_layer.group_discard(self.group_name, self.channel_name)
        finally:
            logger.info("WS disconnected room=%s code=%s", self.room_name, close_code)
            if self.user_id:
                try:
                    await self.channel_layer.group_send(
                        self.group_name,
                        {
                            "type": "chat.presence",
                            "presence": {"event": "leave", "user_id": self.user_id},
                        },
                    )
                except Exception:
                    pass

    async def receive(self, text_data=None, bytes_data=None):
        if not text_data:
            return
        data = json.loads(text_data)
        action = data.get("action", "message")
        user_id = str(data.get("userId")) if data.get("userId") is not None else ""

        if action == "typing":
            if not user_id:
                return
            await self.channel_layer.group_send(
                self.group_name,
                {
                    "type": "chat.typing",
                    "typing": {"user_id": user_id},
                },
            )
            return

        # default: chat message
        content = data.get("content", "").strip()
        if not content or not user_id:
            return
        message = await self.save_message(self.room_name, user_id, content)
        await self.channel_layer.group_send(
            self.group_name,
            {
                "type": "chat.message",
                "message": {
                    "id": message["id"],
                    "room": message["room"],
                    "user_id": message["user_id"],
                    "content": message["content"],
                    "created_at": message["created_at"],
                },
            },
        )

    async def chat_message(self, event):
        await self.send(text_data=json.dumps(event["message"]))

    async def chat_typing(self, event):
        await self.send(text_data=json.dumps({"__event": "typing", **event["typing"]}))

    async def chat_presence(self, event):
        await self.send(text_data=json.dumps({"__event": "presence", **event["presence"]}))

    @database_sync_to_async
    def save_message(self, room_name: str, user_id: str, content: str):
        room, _ = Room.objects.get_or_create(name=room_name, defaults={"created_by": user_id})
        m = Message.objects.create(room=room, user_id=user_id, content=content)
        return {
            "id": m.id,
            "room": m.room_id,
            "user_id": m.user_id,
            "content": m.content,
            "created_at": m.created_at.isoformat(),
        }



