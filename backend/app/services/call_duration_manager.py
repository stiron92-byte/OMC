import asyncio
import json
import logging
from datetime import datetime, timedelta
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session

from app.database import SessionLocal, get_redis
from app.services.circuit_breaker import circuit_breaker
from app.services.push_notification_service import push_notification_service
from app.crud.random_calls import update_call_status
from app.websocket_manager import websocket_manager

logger = logging.getLogger(__name__)

class CallDurationManager:
    def __init__(self):
        self.active_call_timers = {}  # call_id -> timer_task
        self.max_call_duration = 600  # 10분 (초)
        
    async def start_call_duration_timer(self, call_id: str, max_duration: int = None):
        """통화 시간 제한 타이머 시작"""
        duration = max_duration or self.max_call_duration
        
        if call_id in self.active_call_timers:
            # 기존 타이머 취소
            self.active_call_timers[call_id].cancel()
        
        # 새 타이머 생성
        timer_task = asyncio.create_task(
            self._handle_call_duration_limit(call_id, duration)
        )
        self.active_call_timers[call_id] = timer_task
        
        logger.info(f"Started call duration timer for {call_id}: {duration} seconds")
    
    async def stop_call_duration_timer(self, call_id: str):
        """통화 시간 타이머 중지"""
        if call_id in self.active_call_timers:
            self.active_call_timers[call_id].cancel()
            del self.active_call_timers[call_id]
            logger.info(f"Stopped call duration timer for {call_id}")
    
    @circuit_breaker(name="call_duration", failure_threshold=3, timeout=60)
    async def _handle_call_duration_limit(self, call_id: str, duration: int):
        """통화 시간 제한 처리"""
        try:
            # 10분 대기
            await asyncio.sleep(duration)
            
            # 10분 후 자동 종료
            logger.info(f"Call {call_id} reached maximum duration ({duration}s), forcing end")
            
            await self._force_end_call(call_id, "duration_limit_reached")
            
        except asyncio.CancelledError:
            logger.info(f"Call duration timer cancelled for {call_id}")
        except Exception as e:
            logger.error(f"Error handling call duration limit for {call_id}: {e}")
        finally:
            # 클리너
            if call_id in self.active_call_timers:
                del self.active_call_timers[call_id]
    
    async def _force_end_call(self, call_id: str, reason: str):
        """통화 강제 종료"""
        db = SessionLocal()
        redis_client = await get_redis()
        
        try:
            # Redis에서 세션 정보 가져오기
            session_key = f"random_call_session:{call_id}"
            session_data = await redis_client.get(session_key)
            
            if not session_data:
                logger.warning(f"Session {call_id} not found during force end")
                return
            
            session_info = json.loads(session_data)
            user1_code = session_info.get("user1_code")
            user2_code = session_info.get("user2_code")
            
            # DB 상태 업데이트
            update_call_status(
                db,
                call_id,
                call_status="completed", 
                ended_at=datetime.utcnow(),
                ended_by_user_id="system"
            )
            
            # Redis 세션 정리
            await redis_client.delete(session_key)
            
            # WebSocket을 통해 양쪽 사용자에게 통화 종료 알림
            if user1_code and user2_code:
                await self._send_call_end_websocket(user1_code, user2_code, call_id, reason)
                
                # FCM 푸시 알림도 발송
                await self._send_call_end_notifications(db, [user1_code, user2_code], reason)
                
                # 통화 후기 요청 알림 (잠시 후)
                asyncio.create_task(
                    self._send_review_request_delayed(db, user1_code, user2_code, call_id)
                )
            
            logger.info(f"Successfully force-ended call {call_id} due to {reason}")
            
        except Exception as e:
            logger.error(f"Error force-ending call {call_id}: {e}")
        finally:
            db.close()
    
    async def _send_call_end_websocket(self, user1_code: str, user2_code: str, call_id: str, reason: str):
        """WebSocket을 통한 통화 종료 알림"""
        try:
            end_message = {
                "type": "call_force_end",
                "call_id": call_id,
                "reason": reason,
                "message": "통화 시간이 10분에 도달하여 자동으로 종료되었습니다.",
                "timestamp": datetime.utcnow().isoformat()
            }
            
            # 양쪽 사용자에게 전송
            await websocket_manager.send_to_user(user1_code, end_message)
            await websocket_manager.send_to_user(user2_code, end_message)
            
            # WebSocket 세션에서 사용자 제거
            await websocket_manager.leave_session(user1_code)
            await websocket_manager.leave_session(user2_code)
            
        except Exception as e:
            logger.error(f"Error sending call end websocket: {e}")
    
    async def _send_call_end_notifications(self, db: Session, user_codes: list, reason: str):
        """통화 종료 FCM 알림"""
        for user_code in user_codes:
            try:
                title = "📞 통화가 종료되었습니다"
                body = ""
                
                if reason == "duration_limit_reached":
                    body = "10분 통화 시간이 완료되어 자동으로 종료되었습니다."
                elif reason == "user_ended":
                    body = "상대방이 통화를 종료했습니다."
                else:
                    body = "통화가 종료되었습니다."
                
                await push_notification_service.send_acceptance_notification(
                    db=db,
                    user_code=user_code,
                    partner_code="system",
                    is_accepted=True  # 통화 완료를 나타냄
                )
                
            except Exception as e:
                logger.error(f"Error sending call end notification to {user_code}: {e}")
    
    async def _send_review_request_delayed(self, db: Session, user1_code: str, user2_code: str, call_id: str):
        """5초 후 통화 후기 요청 알림 발송"""
        try:
            # 5초 대기
            await asyncio.sleep(5)
            
            # 양쪽 사용자에게 후기 요청 알림
            for user_code in [user1_code, user2_code]:
                await self._send_review_request_notification(db, user_code, call_id)
                
        except Exception as e:
            logger.error(f"Error sending delayed review request: {e}")
    
    async def _send_review_request_notification(self, db: Session, user_code: str, call_id: str):
        """통화 후기 요청 알림"""
        try:
            # FCM 푸시 알림
            from app.crud import user_devices as device_crud
            fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, user_code)
            
            if fcm_tokens:
                from app.services.fcm_service import fcm_service
                
                title = "📝 통화 후기를 남겨주세요!"
                body = "방금 전 통화는 어떠셨나요? 소중한 후기를 작성해주세요."
                
                data_message = {
                    "type": "call_review_request",
                    "call_id": call_id,
                    "user_code": user_code,
                    "timestamp": datetime.now().isoformat(),
                    "action_url": f"/call/review/{call_id}"
                }
                
                fcm_result = fcm_service.send_push(
                    registration_ids=fcm_tokens,
                    title=title,
                    body=body,
                    data_message=data_message
                )
                
                logger.info(f"Review request notification sent to {user_code}: {fcm_result}")
                
                # DB에 알림 기록 저장
                from app.crud import user_notifications as notification_crud
                from app.schemas.user_notifications import UserNotificationCreate, NotificationType
                
                notification = UserNotificationCreate(
                    user_code=user_code,
                    title=title,
                    content=body,
                    notification_type=NotificationType.REVIEW,
                    data=data_message
                )
                
                notification_crud.create_user_notification(db, notification)
                
        except Exception as e:
            logger.error(f"Error sending review request notification to {user_code}: {e}")
    
    async def handle_user_call_end(self, call_id: str, user_code: str):
        """사용자가 수동으로 통화를 종료한 경우"""
        try:
            # 타이머 중지
            await self.stop_call_duration_timer(call_id)
            
            # 통화 종료 처리
            await self._force_end_call(call_id, "user_ended")
            
        except Exception as e:
            logger.error(f"Error handling user call end for {call_id}: {e}")
    
    def get_active_timers(self) -> Dict[str, Any]:
        """활성 타이머 상태 반환"""
        return {
            "active_count": len(self.active_call_timers),
            "call_ids": list(self.active_call_timers.keys()),
            "max_duration_seconds": self.max_call_duration
        }
    
    async def get_call_remaining_time(self, call_id: str) -> Optional[int]:
        """통화 남은 시간 반환 (초)"""
        try:
            redis_client = await get_redis()
            session_key = f"random_call_session:{call_id}"
            session_data = await redis_client.get(session_key)
            
            if not session_data:
                return None
            
            session_info = json.loads(session_data)
            started_at = session_info.get("started_at")
            
            if not started_at:
                return self.max_call_duration
            
            start_time = datetime.fromisoformat(started_at)
            elapsed = (datetime.utcnow() - start_time).total_seconds()
            remaining = max(0, self.max_call_duration - elapsed)
            
            return int(remaining)
            
        except Exception as e:
            logger.error(f"Error getting remaining time for call {call_id}: {e}")
            return None

# 전역 통화 시간 관리자 인스턴스
call_duration_manager = CallDurationManager() 