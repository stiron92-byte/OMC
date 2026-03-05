import asyncio
import json
import logging
from datetime import datetime, timedelta
from typing import Dict, Any, Optional, List
from sqlalchemy.orm import Session

from app.database import SessionLocal, get_redis
from app.services.circuit_breaker import circuit_breaker
from app.services.push_notification_service import push_notification_service
from app.crud.random_calls import update_call_status, get_random_call
from app.services.daily_matching_scheduler import DailyMatchingScheduler

logger = logging.getLogger(__name__)

class CallTimeoutManager:
    def __init__(self):
        self.active_timeouts = {}  # call_id -> timeout_task
        self.matching_scheduler = DailyMatchingScheduler()
        
    async def start_call_timeout(self, call_id: str, timeout_seconds: int = 120):
        """통화 세션 타임아웃 시작 (기본 2분)"""
        if call_id in self.active_timeouts:
            # 기존 타임아웃 취소
            self.active_timeouts[call_id].cancel()
        
        # 새 타임아웃 태스크 생성
        timeout_task = asyncio.create_task(
            self._handle_call_timeout(call_id, timeout_seconds)
        )
        self.active_timeouts[call_id] = timeout_task
        
        logger.info(f"Started timeout for call {call_id}: {timeout_seconds} seconds")
    
    async def cancel_call_timeout(self, call_id: str):
        """통화 세션 타임아웃 취소"""
        if call_id in self.active_timeouts:
            self.active_timeouts[call_id].cancel()
            del self.active_timeouts[call_id]
            logger.info(f"Cancelled timeout for call {call_id}")
    
    @circuit_breaker(name="call_timeout", failure_threshold=3, timeout=60)
    async def _handle_call_timeout(self, call_id: str, timeout_seconds: int):
        """타임아웃 처리"""
        try:
            await asyncio.sleep(timeout_seconds)
            
            # 타임아웃 발생 - 현재 상태 확인
            redis_client = await get_redis()
            session_key = f"random_call_session:{call_id}"
            session_data = await redis_client.get(session_key)
            
            if not session_data:
                logger.warning(f"Session {call_id} not found during timeout")
                return
            
            session_info = json.loads(session_data)
            current_status = session_info.get("status", "unknown")
            
            if current_status == "waiting_acceptance":
                # 아무도 수락하지 않음 - 세션 만료
                await self._handle_no_acceptance_timeout(call_id, session_info)
            elif current_status == "partial_acceptance":
                # 1명만 수락 - 재매칭 시도
                await self._handle_partial_acceptance_timeout(call_id, session_info)
            else:
                logger.info(f"Call {call_id} already in progress or completed")
            
        except asyncio.CancelledError:
            logger.info(f"Timeout cancelled for call {call_id}")
        except Exception as e:
            logger.error(f"Error handling timeout for call {call_id}: {e}")
        finally:
            # 클리너
            if call_id in self.active_timeouts:
                del self.active_timeouts[call_id]
    
    async def _handle_no_acceptance_timeout(self, call_id: str, session_info: Dict[str, Any]):
        """아무도 수락하지 않은 경우 처리"""
        logger.info(f"No acceptance timeout for call {call_id}")
        
        db = SessionLocal()
        redis_client = await get_redis()
        
        try:
            # DB 상태 업데이트
            update_call_status(
                db, 
                call_id, 
                call_status="timeout_no_acceptance",
                ended_at=datetime.utcnow()
            )
            
            # Redis 세션 삭제
            await redis_client.delete(f"random_call_session:{call_id}")
            
            # 양쪽 사용자에게 타임아웃 알림
            await self._send_timeout_notifications(
                db, 
                [session_info["user1_code"], session_info["user2_code"]], 
                "no_acceptance"
            )
            
        finally:
            db.close()
    
    async def _handle_partial_acceptance_timeout(self, call_id: str, session_info: Dict[str, Any]):
        """1명만 수락한 경우 재매칭 처리"""
        logger.info(f"Partial acceptance timeout for call {call_id} - attempting rematch")
        
        db = SessionLocal()
        redis_client = await get_redis()
        
        try:
            # 수락한 사용자 확인
            accepted_user = session_info.get("accepted_user")
            rejected_user = session_info.get("rejected_user") or self._get_other_user(session_info, accepted_user)
            
            if not accepted_user:
                logger.error(f"No accepted user found for call {call_id}")
                return
            
            # 기존 세션 종료
            update_call_status(
                db,
                call_id,
                call_status="timeout_partial_acceptance", 
                ended_at=datetime.utcnow()
            )
            await redis_client.delete(f"random_call_session:{call_id}")
            
            # 수락한 사용자를 위한 새로운 매칭 시도
            new_match = await self._find_new_match_for_user(db, accepted_user)
            
            if new_match:
                # 새 매칭 생성
                await self._create_rematch_session(db, redis_client, accepted_user, new_match)
                
                # 기존 거절한 사용자에게 알림
                if rejected_user:
                    await self._send_timeout_notifications(db, [rejected_user], "missed_opportunity")
                    
            else:
                # 새 매칭 실패 - 수락한 사용자에게 알림
                await self._send_timeout_notifications(db, [accepted_user], "no_rematch_available")
            
        finally:
            db.close()
    
    async def _find_new_match_for_user(self, db: Session, user_code: str) -> Optional[Dict[str, Any]]:
        """사용자를 위한 새로운 매칭 상대 찾기"""
        try:
            # 현재 대기 중인 다른 사용자들을 찾아서 매칭
            redis_client = await get_redis()
            
            # 대기열에서 적합한 상대 찾기 (단순화된 로직)
            # 실제로는 더 복잡한 매칭 알고리즘 필요
            waiting_users = await redis_client.lrange("call_wait_queue", 0, -1)
            
            for waiting_user_code in waiting_users:
                if waiting_user_code != user_code:
                    # 간단한 매칭 조건 확인 (나이, 성별 등)
                    user_info = await redis_client.hgetall(f"user:{waiting_user_code}")
                    if user_info:
                        # 대기열에서 제거
                        await redis_client.lrem("call_wait_queue", 1, waiting_user_code)
                        return {
                            "user_code": waiting_user_code,
                            "name": user_info.get("name", ""),
                            "age": int(user_info.get("age", 0)),
                            "gender": user_info.get("gender", ""),
                            "location": user_info.get("location", "")
                        }
            
            return None
            
        except Exception as e:
            logger.error(f"Error finding new match for user {user_code}: {e}")
            return None
    
    async def _create_rematch_session(self, db: Session, redis_client, user1_data: str, user2_data: Dict[str, Any]):
        """재매칭 세션 생성"""
        try:
            # 새 Call ID 생성
            new_call_id = f"RC_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{user1_data[:4]}_R"
            
            # Redis 세션 생성
            session_data = {
                "call_id": new_call_id,
                "user1_code": user1_data,
                "user2_code": user2_data["user_code"],
                "status": "waiting_acceptance",
                "is_rematch": True,
                "created_at": datetime.utcnow().isoformat(),
                "expires_at": (datetime.utcnow() + timedelta(minutes=2)).isoformat()
            }
            
            await redis_client.setex(
                f"random_call_session:{new_call_id}",
                120,  # 2분
                json.dumps(session_data)
            )
            
            # DB 기록
            from app.crud.random_calls import create_random_call
            from app.schemas.random_calls import RandomCallsCreate
            
            db_call = RandomCallsCreate(
                call_id=new_call_id,
                user1_code=user1_data,
                user2_code=user2_data["user_code"],
                scheduled_time=datetime.utcnow(),
                call_status="scheduled",
                next_action="pending"
            )
            
            create_random_call(db, db_call)
            
            # 새 타임아웃 시작
            await self.start_call_timeout(new_call_id, 120)
            
            # 양쪽 사용자에게 새 매칭 알림
            await self._send_rematch_notifications(db, user1_data, user2_data, new_call_id)
            
            logger.info(f"Created rematch session {new_call_id} for user {user1_data}")
            
        except Exception as e:
            logger.error(f"Error creating rematch session: {e}")
    
    async def _send_timeout_notifications(self, db: Session, user_codes: List[str], timeout_type: str):
        """타임아웃 알림 발송"""
        for user_code in user_codes:
            try:
                title = ""
                body = ""
                
                if timeout_type == "no_acceptance":
                    title = "⏰ 매칭 시간이 만료되었습니다"
                    body = "2분 내에 응답하지 않아 매칭이 취소되었습니다."
                elif timeout_type == "missed_opportunity":
                    title = "😔 매칭 기회를 놓치셨습니다"
                    body = "상대방이 먼저 수락했지만 응답하지 않아 기회를 놓쳤습니다."
                elif timeout_type == "no_rematch_available":
                    title = "🔄 현재 매칭 가능한 상대가 없습니다"
                    body = "잠시 후 다시 시도해주세요."
                
                await push_notification_service.send_acceptance_notification(
                    db=db,
                    user_code=user_code,
                    partner_code="system",
                    is_accepted=False
                )
                
            except Exception as e:
                logger.error(f"Error sending timeout notification to {user_code}: {e}")
    
    async def _send_rematch_notifications(self, db: Session, user1_code: str, user2_data: Dict[str, Any], call_id: str):
        """재매칭 알림 발송"""
        try:
            # 기존 수락한 사용자에게
            await push_notification_service.send_matching_notification(
                db=db,
                user_codes=[user1_code],
                matching_data={
                    "call_id": call_id,
                    "partner_name": user2_data["name"],
                    "partner_age": user2_data["age"],
                    "type": "rematch_opportunity"
                }
            )
            
            # 새 상대방에게
            await push_notification_service.send_matching_notification(
                db=db,
                user_codes=[user2_data["user_code"]],
                matching_data={
                    "call_id": call_id,
                    "partner_name": "매칭 상대",  # 실제로는 user1 정보 필요
                    "type": "new_match_opportunity"
                }
            )
            
        except Exception as e:
            logger.error(f"Error sending rematch notifications: {e}")
    
    def _get_other_user(self, session_info: Dict[str, Any], user_code: str) -> str:
        """세션에서 다른 사용자 코드 반환"""
        if session_info["user1_code"] == user_code:
            return session_info["user2_code"]
        else:
            return session_info["user1_code"]
    
    def get_active_timeouts(self) -> Dict[str, Any]:
        """활성 타임아웃 상태 반환"""
        return {
            "active_count": len(self.active_timeouts),
            "call_ids": list(self.active_timeouts.keys())
        }

# 전역 타임아웃 매니저 인스턴스
call_timeout_manager = CallTimeoutManager() 