import asyncio
from typing import Dict, Any
from app.websocket_manager import websocket_manager
from app.database import get_redis

class CallService:
    def __init__(self):
        self.redis_client = None

    async def get_redis(self):
        if not self.redis_client:
            self.redis_client = await get_redis()
        return self.redis_client

    async def save_matched_pair(self, session_data: Dict[str, Any], user1: Dict[str, Any], user2: Dict[str, Any]):
        """매칭된 쌍을 Redis에 저장"""
        redis_client = await self.get_redis()
        # 세션 정보와 사용자 정보를 Redis에 저장 (예시: session_id를 key로)
        await redis_client.hset(f"call_session:{session_data['session_id']}", mapping={
            "user_man": session_data.get("user_man", ""),
            "user_woman": session_data.get("user_woman", ""),
            "room_id": session_data.get("room_id", ""),
            "status": session_data.get("status", "waiting"),
        })
        # TTL 설정 (예: 1시간)
        await redis_client.expire(f"call_session:{session_data['session_id']}", 3600)

    async def send_incoming_call(self, session_data: Dict[str, Any], user1: Dict[str, Any], user2: Dict[str, Any]):
        """WebSocket을 통해 incoming_call 메시지 전송"""
        # user1에게 user2 정보로 incoming_call 전송
        await websocket_manager.send_to_user(
            user1["user_code"],
            {
                "type": "incoming_call",
                "session_id": session_data["session_id"],
                "partner_user_code": user2["user_code"],
                "partner_name": user2.get("name", ""),
                "partner_avatar": user2.get("avatar", "")
            }
        )
        # user2에게 user1 정보로 incoming_call 전송
        await websocket_manager.send_to_user(
            user2["user_code"],
            {
                "type": "incoming_call",
                "session_id": session_data["session_id"],
                "partner_user_code": user1["user_code"],
                "partner_name": user1.get("name", ""),
                "partner_avatar": user1.get("avatar", "")
            }
        )

call_service = CallService() 