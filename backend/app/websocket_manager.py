import json
import asyncio
import logging
from typing import Dict, Set, Optional
from fastapi import WebSocket, WebSocketDisconnect
from app.database import get_redis
from app.services.redis_pubsub_service import redis_pubsub_service
import os

logger = logging.getLogger(__name__)

class WebSocketManager:
    def __init__(self):
        self.active_connections: Dict[int, WebSocket] = {}
        self.user_sessions: Dict[int, str] = {}  # user_id -> session_id
        self.session_users: Dict[str, Set[int]] = {}  # session_id -> set of user_ids
        # 랜덤통화용 연결 관리 (call_id -> { user_code -> WebSocket })
        self.random_call_connections: Dict[str, Dict[str, WebSocket]] = {}
        self.random_call_users: Dict[str, Set[str]] = {}  # call_id -> set of user_codes
        self.redis_client = None
        self.pubsub_initialized = False
        self._random_call_cleanup_tasks: Dict[str, asyncio.Task] = {}
        try:
            self._cleanup_grace_seconds = int(os.getenv("RANDOM_CALL_WS_GRACE_SECONDS", "20"))
        except Exception:
            self._cleanup_grace_seconds = 20
    
    async def get_redis(self):
        if not self.redis_client:
            self.redis_client = await get_redis()
        return self.redis_client
    
    async def initialize_pubsub(self):
        """Redis PubSub 초기화"""
        if not self.pubsub_initialized:
            # WebSocket 메시지 브로드캐스트 채널 구독
            await redis_pubsub_service.subscribe_to_channel(
                "ws_broadcast", 
                self.handle_websocket_broadcast
            )
            
            # 세션 이벤트 채널 구독
            await redis_pubsub_service.subscribe_to_channel(
                "session_events", 
                self.handle_session_event
            )
            
            # PubSub 리스너 시작
            await redis_pubsub_service.start_listener()
            self.pubsub_initialized = True
            logger.info("WebSocket Manager PubSub initialized")
    
    async def handle_websocket_broadcast(self, channel: str, data: Dict):
        """Redis PubSub으로부터 받은 WebSocket 브로드캐스트 메시지 처리"""
        message_type = data.get("type")
        
        if message_type == "websocket_message":
            user_id = data.get("user_id")
            message = data.get("message")
            
            if user_id and message:
                await self.send_to_user(user_id, message)
        
        elif message_type == "session_message":
            session_id = data.get("session_id")
            message = data.get("message")
            exclude_user = data.get("exclude_user")
            
            if session_id and message:
                await self.send_to_session(session_id, message, exclude_user)
    
    async def handle_session_event(self, channel: str, data: Dict):
        """Redis PubSub으로부터 받은 세션 이벤트 처리"""
        event_type = data.get("type")
        session_id = data.get("session_id")
        event_data = data.get("data", {})
        
        if event_type == "user_joined":
            user_id = event_data.get("user_id")
            if user_id and session_id:
                await self.join_session(user_id, session_id)
        
        elif event_type == "user_left":
            user_id = event_data.get("user_id")
            if user_id:
                await self.leave_session(user_id)
    
    async def connect(self, websocket: WebSocket, user_id: int):
        """WebSocket 연결"""
        await websocket.accept()
        self.active_connections[user_id] = websocket
        
        # Redis에 온라인 상태 저장
        redis_client = await self.get_redis()
        await redis_client.hset(f"user:{user_id}", "websocket_connected", "true")
        
        # PubSub 초기화 (필요시)
        await self.initialize_pubsub()
        
        logger.info(f"User {user_id} connected to WebSocket")
    
    async def disconnect(self, user_id: int):
        """WebSocket 연결 해제"""
        if user_id in self.active_connections:
            del self.active_connections[user_id]
        
        # 세션에서 사용자 제거
        if user_id in self.user_sessions:
            session_id = self.user_sessions[user_id]
            if session_id in self.session_users:
                self.session_users[session_id].discard(user_id)
                if not self.session_users[session_id]:
                    del self.session_users[session_id]
            del self.user_sessions[user_id]
        
        # Redis에서 온라인 상태 제거
        redis_client = await self.get_redis()
        await redis_client.hdel(f"user:{user_id}", "websocket_connected")
        
        # 세션 이벤트 브로드캐스트
        await redis_pubsub_service.broadcast_session_event(
            session_id if user_id in self.user_sessions else "unknown",
            "user_left",
            {"user_id": user_id}
        )
        
        logger.info(f"User {user_id} disconnected from WebSocket")
    
    async def send_to_user(self, user_id: int, message: Dict):
        """특정 사용자에게 메시지 전송"""
        if user_id in self.active_connections:
            try:
                await self.active_connections[user_id].send_text(json.dumps(message))
                logger.debug(f"Message sent to user {user_id}: {message}")
            except Exception as e:
                logger.error(f"Error sending message to user {user_id}: {e}")
                await self.disconnect(user_id)
        else:
            # 사용자가 현재 인스턴스에 없으면 Redis PubSub으로 브로드캐스트
            await redis_pubsub_service.broadcast_websocket_message(user_id, message)
    
    async def send_to_session(self, session_id: str, message: Dict, exclude_user: Optional[int] = None):
        """세션의 모든 사용자에게 메시지 전송"""
        if session_id in self.session_users:
            for user_id in self.session_users[session_id]:
                if user_id != exclude_user:
                    await self.send_to_user(user_id, message)
        else:
            # 세션 메시지를 Redis PubSub으로 브로드캐스트
            await redis_pubsub_service.publish_message(
                "session_events",
                {
                    "type": "session_message",
                    "session_id": session_id,
                    "message": message,
                    "exclude_user": exclude_user
                }
            )
    
    async def join_session(self, user_id: int, session_id: str):
        """사용자를 세션에 참가시킴"""
        self.user_sessions[user_id] = session_id
        
        if session_id not in self.session_users:
            self.session_users[session_id] = set()
        self.session_users[session_id].add(user_id)
        
        # 세션 이벤트 브로드캐스트
        await redis_pubsub_service.broadcast_session_event(
            session_id,
            "user_joined",
            {"user_id": user_id}
        )
        
        logger.info(f"User {user_id} joined session {session_id}")
    
    async def leave_session(self, user_id: int):
        """사용자를 세션에서 나가게 함"""
        if user_id in self.user_sessions:
            session_id = self.user_sessions[user_id]
            if session_id in self.session_users:
                self.session_users[session_id].discard(user_id)
                if not self.session_users[session_id]:
                    del self.session_users[session_id]
            del self.user_sessions[user_id]
            
            # 세션 이벤트 브로드캐스트
            await redis_pubsub_service.broadcast_session_event(
                session_id,
                "user_left",
                {"user_id": user_id}
            )
            
            logger.info(f"User {user_id} left session {session_id}")
    
    async def broadcast(self, message: Dict):
        """모든 연결된 사용자에게 메시지 전송"""
        for user_id in list(self.active_connections.keys()):
            await self.send_to_user(user_id, message)
    
    async def get_online_users(self) -> Set[int]:
        """온라인 사용자 목록 반환"""
        return set(self.active_connections.keys())
    
    async def is_user_online(self, user_id: int) -> bool:
        """사용자가 온라인인지 확인"""
        return user_id in self.active_connections
    
    async def get_session_users(self, session_id: str) -> Set[int]:
        """세션의 사용자 목록 반환"""
        return self.session_users.get(session_id, set())
    
    async def get_user_session(self, user_id: int) -> Optional[str]:
        """사용자의 세션 ID 반환"""
        return self.user_sessions.get(user_id)
    
    # ============================================================================
    # 랜덤통화용 WebSocket 관리 함수들
    # ============================================================================
    
    async def connect_random_call(self, websocket: WebSocket, call_id: str, user_code: str):
        """랜덤통화용 WebSocket 연결(참가자 단위)"""
        await websocket.accept()
        if call_id not in self.random_call_connections:
            self.random_call_connections[call_id] = {}
        self.random_call_connections[call_id][user_code] = websocket

        # Redis에 연결 상태 저장(가볍게 표시)
        redis_client = await self.get_redis()
        await redis_client.hset(f"random_call:{call_id}", f"ws_{user_code}", "true")

        logger.info(f"Random call {call_id} user {user_code} connected to WebSocket")
        # Cancel pending cleanup if exists (reconnection within grace)
        try:
            task = self._random_call_cleanup_tasks.pop(call_id, None)
            if task:
                task.cancel()
        except Exception:
            pass

    async def update_random_call_last_seen(self, call_id: str, user_code: str):
        """랜덤통화 사용자의 최근 활동 시간 기록"""
        try:
            redis_client = await self.get_redis()
            await redis_client.hset(f"random_call_last_seen:{call_id}", user_code, str(__import__("time").time()))
            await redis_client.expire(f"random_call_last_seen:{call_id}", 3600)
        except Exception as e:
            logger.debug(f"Failed to update last seen for {call_id}/{user_code}: {e}")
    
    async def disconnect_random_call_user(self, call_id: str, user_code: str):
        """특정 사용자의 랜덤통화 WebSocket 연결 해제"""
        try:
            if call_id in self.random_call_connections:
                self.random_call_connections[call_id].pop(user_code, None)
                if not self.random_call_connections[call_id]:
                    del self.random_call_connections[call_id]
            # Redis 표식 제거
            redis_client = await self.get_redis()
            await redis_client.hdel(f"random_call:{call_id}", f"ws_{user_code}")
        except Exception as e:
            logger.error(f"Error disconnecting user {user_code} for call {call_id}: {e}")
        # If no users remain, schedule cleanup with grace period
        try:
            if call_id not in self.random_call_connections or not self.random_call_connections.get(call_id):
                await self._schedule_random_call_cleanup(call_id, delay_seconds=self._cleanup_grace_seconds)
        except Exception as e:
            logger.debug(f"Failed to schedule cleanup for {call_id}: {e}")

    async def disconnect_random_call(self, call_id: str):
        """해당 콜의 모든 WebSocket 연결/상태 정리"""
        try:
            if call_id in self.random_call_connections:
                del self.random_call_connections[call_id]
            if call_id in self.random_call_users:
                del self.random_call_users[call_id]

            # Redis 정리
            redis_client = await self.get_redis()
            await redis_client.delete(f"random_call:{call_id}")
            await redis_client.delete(f"random_call_janus:{call_id}")
            await redis_client.delete(f"random_call_users:{call_id}")
        except Exception as e:
            logger.error(f"Error cleaning up Redis for random call {call_id}: {e}")
        logger.info(f"Random call {call_id} disconnected (all users)")
        # Clear pending cleanup task
        try:
            t = self._random_call_cleanup_tasks.pop(call_id, None)
            if t:
                t.cancel()
        except Exception:
            pass
    
    async def send_to_random_call(self, call_id: str, message: Dict):
        """랜덤통화의 모든 참가자에게 메시지 전송"""
        try:
            connections = self.random_call_connections.get(call_id, {})
            for uc, ws in list(connections.items()):
                try:
                    await ws.send_text(json.dumps(message))
                except Exception as e:
                    logger.error(f"Error sending message to user {uc} in call {call_id}: {e}")
                    await self.disconnect_random_call_user(call_id, uc)
        except Exception as e:
            logger.error(f"Error broadcasting to call {call_id}: {e}")
    
    async def join_random_call(self, user_code: str, call_id: str):
        """사용자를 랜덤통화에 참가시킴"""
        if call_id not in self.random_call_users:
            self.random_call_users[call_id] = set()
        
        self.random_call_users[call_id].add(user_code)
        
        # Redis에 사용자 참가 상태 저장
        redis_client = await self.get_redis()
        await redis_client.sadd(f"random_call_users:{call_id}", user_code)
        
        logger.info(f"User {user_code} joined random call {call_id}")
    
    async def leave_random_call(self, user_code: str, call_id: str):
        """사용자를 랜덤통화에서 나가게 함"""
        if call_id in self.random_call_users:
            self.random_call_users[call_id].discard(user_code)
            if not self.random_call_users[call_id]:
                del self.random_call_users[call_id]
        
        # Redis에서 사용자 참가 상태 삭제
        try:
            redis_client = await self.get_redis()
            await redis_client.srem(f"random_call_users:{call_id}", user_code)
        except Exception as e:
            logger.error(f"Error removing user from Redis for random call {call_id}: {e}")
        
        logger.info(f"User {user_code} left random call {call_id}")
    
    async def get_random_call_users(self, call_id: str) -> Set[str]:
        """랜덤통화의 사용자 목록 반환"""
        return self.random_call_users.get(call_id, set())
    
    async def is_random_call_active(self, call_id: str) -> bool:
        """랜덤통화가 활성 상태인지 확인"""
        return call_id in self.random_call_connections and bool(self.random_call_connections.get(call_id))

    async def _schedule_random_call_cleanup(self, call_id: str, delay_seconds: int = 20):
        """Schedule delayed cleanup if no reconnection within grace period."""
        if call_id in self._random_call_cleanup_tasks:
            return
        async def _cleanup():
            try:
                await asyncio.sleep(delay_seconds)
                if call_id not in self.random_call_connections or not self.random_call_connections.get(call_id):
                    logger.info(f"Cleanup after grace: disconnect random call {call_id}")
                    await self.disconnect_random_call(call_id)
            except asyncio.CancelledError:
                logger.debug(f"Cleanup task cancelled for call {call_id}")
            except Exception as e:
                logger.error(f"Cleanup task error for call {call_id}: {e}")
            finally:
                self._random_call_cleanup_tasks.pop(call_id, None)
        task = asyncio.create_task(_cleanup())
        self._random_call_cleanup_tasks[call_id] = task

# 전역 WebSocket 매니저 인스턴스
websocket_manager = WebSocketManager() 