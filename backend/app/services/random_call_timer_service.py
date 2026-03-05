"""
랜덤 통화 타이머 서비스
- 1분 응답 대기 타이머
- 5분 자동 종료 타이머
"""
import asyncio
import logging
from typing import Dict, Optional
from datetime import datetime
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)
from app.services.metrics import (
    random_call_response_timeouts,
    random_call_calls_completed,
)

class RandomCallTimerService:
    def __init__(self):
        # call_id -> asyncio.Task 매핑
        self.response_timers: Dict[str, asyncio.Task] = {}
        self.call_duration_timers: Dict[str, asyncio.Task] = {}
        
        # 타이머 설정 (초 단위)
        self.RESPONSE_TIMEOUT = 60  # 1분
        self.CALL_DURATION_LIMIT = 300  # 5분
    
    async def start_response_timer(self, call_id: str, user1_code: str, user2_code: str, db: Session):
        """
        1분 응답 대기 타이머 시작
        - 1분 내에 양쪽 모두 WebSocket 연결하지 않으면 자동 취소
        """
        if call_id in self.response_timers:
            logger.warning(f"Response timer already exists for call {call_id}")
            return
        
        async def response_timeout_handler():
            try:
                await asyncio.sleep(self.RESPONSE_TIMEOUT)
                
                # 1분 후 연결 상태 확인
                from app.websocket_manager import websocket_manager
                from app.database import get_redis
                
                redis_client = await get_redis()
                redis_users = await redis_client.smembers(f"random_call_users:{call_id}")
                connected_count = len(redis_users) if redis_users else 0
                
                if connected_count < 2:
                    logger.warning(f"⏰ Response timeout for call {call_id}. Connected: {connected_count}/2")
                    try:
                        random_call_response_timeouts.inc()
                    except Exception:
                        pass
                    
                    # 연결된 유저에게 알림
                    await websocket_manager.send_to_random_call(call_id, {
                        "type": "call_timeout",
                        "message": "상대방이 응답하지 않아 다른 상대와 매칭을 시도합니다.",
                        "reason": "no_response"
                    })
                    
                    # 통화 취소 및 재매칭
                    await self._cancel_and_rematch(call_id, user1_code, user2_code, db)
                    
            except asyncio.CancelledError:
                logger.info(f"Response timer cancelled for call {call_id}")
            except Exception as e:
                logger.error(f"Error in response timeout handler for call {call_id}: {e}")
        
        task = asyncio.create_task(response_timeout_handler())
        self.response_timers[call_id] = task
        logger.info(f"✅ Started response timer task for call {call_id} (timeout: {self.RESPONSE_TIMEOUT}s)")
        logger.info(f"📊 Active response timers: {len(self.response_timers)}")
    
    async def cancel_response_timer(self, call_id: str):
        """응답 대기 타이머 취소 (양쪽 모두 연결됨)"""
        if call_id in self.response_timers:
            self.response_timers[call_id].cancel()
            del self.response_timers[call_id]
            logger.info(f"Cancelled response timer for call {call_id}")
    
    async def start_call_duration_timer(self, call_id: str, user1_code: str, user2_code: str, db: Session):
        """
        5분 통화 자동 종료 타이머 시작
        """
        if call_id in self.call_duration_timers:
            logger.warning(f"Call duration timer already exists for call {call_id}")
            return
        
        async def duration_limit_handler():
            try:
                await asyncio.sleep(self.CALL_DURATION_LIMIT)
                
                logger.warning(f"⏰ Call duration limit reached for call {call_id} ({self.CALL_DURATION_LIMIT} seconds)")
                
                # 통화 자동 종료
                await self._end_call_automatically(call_id, user1_code, user2_code, db)
                
            except asyncio.CancelledError:
                logger.info(f"Call duration timer cancelled for call {call_id}")
            except Exception as e:
                logger.error(f"Error in call duration handler for call {call_id}: {e}")
        
        task = asyncio.create_task(duration_limit_handler())
        self.call_duration_timers[call_id] = task
        logger.info(f"🕐 Started call duration timer for call {call_id} (limit: {self.CALL_DURATION_LIMIT}s)")
        logger.info(f"📊 Active call duration timers: {len(self.call_duration_timers)}")
    
    async def cancel_call_duration_timer(self, call_id: str):
        """통화 종료 타이머 취소 (수동 종료)"""
        if call_id in self.call_duration_timers:
            self.call_duration_timers[call_id].cancel()
            del self.call_duration_timers[call_id]
            logger.info(f"Cancelled call duration timer for call {call_id}")
    
    async def _cancel_and_rematch(self, call_id: str, user1_code: str, user2_code: str, db: Session):
        """통화 취소 및 재매칭"""
        logger.warning(f"🔄 Starting cancel and rematch for call {call_id}")
        
        from app.crud import random_calls as crud
        from app.models.random_calls import CallStatus
        from app.services.random_call_service import RandomCallService
        from app.websocket_manager import websocket_manager
        from app.database import get_redis, SessionLocal
        
        try:
            logger.warning(f"  1️⃣ Creating new DB session...")
            # 새로운 DB 세션 생성 (타이머는 백그라운드 태스크라서 기존 세션 사용 불가)
            new_db = SessionLocal()
            
            # 1. Redis에서 연결된 유저 확인 (삭제 전에!)
            logger.warning(f"  2️⃣ Checking connected users...")
            redis_client = await get_redis()
            redis_users = await redis_client.smembers(f"random_call_users:{call_id}")
            logger.warning(f"  3️⃣ Connected users: {redis_users}")
            
            # 2. DB에서 통화 상태 업데이트
            call = crud.get_random_call(new_db, call_id)
            if call:
                call.call_status = CallStatus.ENDED_BY_USER
                call.ended_at = datetime.utcnow()
                call.ended_by_user_code = None  # 시스템에 의한 종료
                new_db.commit()
                logger.warning(f"  4️⃣ Updated call status to ENDED_BY_USER")
            
            # 3. WebSocket 연결 종료
            await websocket_manager.disconnect_random_call(call_id)
            logger.warning(f"  5️⃣ Disconnected WebSocket")
            
            # 4. Redis 정리
            await redis_client.delete(f"random_call_users:{call_id}")
            await redis_client.delete(f"random_call_janus:{call_id}")
            await redis_client.delete(f"random_call_session:{call_id}")
            logger.warning(f"  6️⃣ Cleaned up Redis keys")
            
            # 5. 연결된 유저 확인
            connected_user = None
            if redis_users:
                for user in redis_users:
                    user_code = user.decode() if isinstance(user, bytes) else user
                    connected_user = user_code
                    break
            
            logger.warning(f"  7️⃣ Connected user to re-add: {connected_user}")
            
            # 6. 연결된 유저를 다시 대기열에 추가
            if connected_user:
                random_call_service = RandomCallService(new_db)
                
                # 유저 정보 가져오기
                from app.models.users import Users
                user = new_db.query(Users).filter(Users.user_code == connected_user).first()
                
                if user:
                    logger.warning(f"  8️⃣ Found user {connected_user} in DB")
                    profile = user.profile
                    user_data = {
                        "name": user.name,
                        "gender": user.gender,
                        "age": 0,
                        "location": profile.location if profile else None,
                        "avatar": profile.profile_photo_url if profile else None
                    }
                    
                    # 대기열에 다시 추가
                    await random_call_service.add_user_to_random_queue(connected_user, user_data)
                    logger.warning(f"  9️⃣ Re-added {connected_user} to random call queue")
                    
                    # 즉시 매칭 시도
                    matched_pairs = await random_call_service.match_random_users(new_db)
                    if matched_pairs:
                        logger.warning(f"  🎉 User {connected_user} immediately matched with new partner!")
                    else:
                        logger.warning(f"  ⏳ No match available for {connected_user} yet")
                else:
                    logger.warning(f"  ❌ User {connected_user} not found in DB")
            else:
                logger.warning(f"  ℹ️  No connected user to re-add")
            
            logger.warning(f"✅ Call {call_id} cancelled and rematch initiated")
            
        except Exception as e:
            logger.error(f"Error in cancel and rematch for call {call_id}: {e}")
        finally:
            new_db.close()
    
    async def _end_call_automatically(self, call_id: str, user1_code: str, user2_code: str, db: Session):
        """5분 후 통화 자동 종료"""
        from app.crud import random_calls as crud
        from app.models.random_calls import CallStatus
        from app.websocket_manager import websocket_manager
        from app.database import get_redis, SessionLocal
        
        try:
            # 새로운 DB 세션 생성
            new_db = SessionLocal()
            # 1. 양쪽 유저에게 종료 알림
            await websocket_manager.send_to_random_call(call_id, {
                "type": "call_ended",
                "message": "통화 시간이 종료되었습니다. (5분)",
                "reason": "time_limit",
                "ended_by": "system"
            })
            
            # 2. DB에서 통화 상태 업데이트
            call = crud.get_random_call(new_db, call_id)
            if call:
                call.call_status = CallStatus.COMPLETED
                call.ended_at = datetime.utcnow()
                call.ended_by_user_code = None  # 시스템에 의한 종료
                new_db.commit()
                # 통화 지속시간 히스토그램
                try:
                    from app.services.metrics import random_call_call_duration_seconds
                    if call.started_at and call.ended_at:
                        duration = (call.ended_at - call.started_at).total_seconds()
                        if duration >= 0:
                            random_call_call_duration_seconds.observe(duration)
                except Exception:
                    pass
            
            # 3. WebSocket 연결 종료
            await asyncio.sleep(2)  # 2초 후 연결 종료 (메시지 전달 시간)
            await websocket_manager.disconnect_random_call(call_id)
            
            # 4. Redis 정리
            redis_client = await get_redis()
            await redis_client.delete(f"random_call_users:{call_id}")
            await redis_client.delete(f"random_call_janus:{call_id}")
            await redis_client.delete(f"random_call_session:{call_id}")
            
            logger.info(f"Call {call_id} automatically ended after 5 minutes")
            try:
                random_call_calls_completed.inc()
            except Exception:
                pass
            
        except Exception as e:
            logger.error(f"Error in automatic call end for call {call_id}: {e}")
        finally:
            new_db.close()
    
    async def cleanup_all_timers(self):
        """모든 타이머 정리 (서버 종료 시)"""
        for call_id, task in list(self.response_timers.items()):
            task.cancel()
        self.response_timers.clear()
        
        for call_id, task in list(self.call_duration_timers.items()):
            task.cancel()
        self.call_duration_timers.clear()
        
        logger.info("All random call timers cleaned up")

# 전역 타이머 서비스 인스턴스
random_call_timer_service = RandomCallTimerService()

