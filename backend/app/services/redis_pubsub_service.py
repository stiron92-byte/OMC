import json
import asyncio
from typing import Dict, Any, Callable, Optional
import redis.asyncio as redis
from app.database import get_redis

class RedisPubSubService:
    def __init__(self):
        self.redis_client = None
        self.pubsub = None
        self.subscribers: Dict[str, Callable] = {}
        
    async def get_redis(self):
        if not self.redis_client:
            self.redis_client = await get_redis()
        return self.redis_client
    
    async def publish_message(self, channel: str, message: Dict[str, Any]):
        """메시지를 특정 채널에 발행"""
        redis_client = await self.get_redis()
        await redis_client.publish(channel, json.dumps(message))
        print(f"Published message to channel {channel}: {message}")
    
    async def subscribe_to_channel(self, channel: str, callback: Callable):
        """채널 구독 및 콜백 등록"""
        if not self.pubsub:
            redis_client = await self.get_redis()
            self.pubsub = redis_client.pubsub()
        
        self.subscribers[channel] = callback
        await self.pubsub.subscribe(channel)
        print(f"Subscribed to channel: {channel}")
    
    async def unsubscribe_from_channel(self, channel: str):
        """채널 구독 해제"""
        if self.pubsub and channel in self.subscribers:
            await self.pubsub.unsubscribe(channel)
            del self.subscribers[channel]
            print(f"Unsubscribed from channel: {channel}")
    
    async def listen_for_messages(self):
        """메시지 수신 대기"""
        if not self.pubsub:
            return
        
        try:
            async for message in self.pubsub.listen():
                if message["type"] == "message":
                    channel = message["channel"].decode("utf-8")
                    data = json.loads(message["data"].decode("utf-8"))
                    
                    if channel in self.subscribers:
                        callback = self.subscribers[channel]
                        await callback(channel, data)
                    else:
                        print(f"No callback registered for channel: {channel}")
                        
        except Exception as e:
            print(f"Error in Redis PubSub listener: {e}")
    
    async def broadcast_websocket_message(self, user_id: int, message: Dict[str, Any]):
        """WebSocket 메시지 브로드캐스트 (다중 인스턴스 동기화)"""
        await self.publish_message(
            f"ws_broadcast:{user_id}",
            {
                "type": "websocket_message",
                "user_id": user_id,
                "message": message
            }
        )
    
    async def broadcast_session_event(self, session_id: str, event_type: str, data: Dict[str, Any]):
        """세션 이벤트 브로드캐스트"""
        await self.publish_message(
            f"session_event:{session_id}",
            {
                "type": event_type,
                "session_id": session_id,
                "data": data,
                "timestamp": asyncio.get_event_loop().time()
            }
        )
    
    async def broadcast_matching_event(self, event_type: str, data: Dict[str, Any]):
        """매칭 이벤트 브로드캐스트"""
        await self.publish_message(
            "matching_events",
            {
                "type": event_type,
                "data": data,
                "timestamp": asyncio.get_event_loop().time()
            }
        )
    
    async def start_listener(self):
        """메시지 리스너 시작 (백그라운드 태스크)"""
        asyncio.create_task(self.listen_for_messages())
        print("Redis PubSub listener started")

# 전역 PubSub 서비스 인스턴스
redis_pubsub_service = RedisPubSubService() 