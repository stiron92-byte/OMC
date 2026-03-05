import asyncio
import json
from typing import Dict, Any, Optional, List
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.database import get_redis
from app.services.push_notification_service import push_notification_service
from app.crud import user_decision as decision_crud
from app.models.user_decision import UserDecision
import logging

logger = logging.getLogger(__name__)

class MatchingResponseService:
    def __init__(self):
        self.redis_client = None
        self.response_timeout = 24 * 60 * 60  # 24시간 (초)

    async def get_redis(self):
        if not self.redis_client:
            self.redis_client = await get_redis()
        return self.redis_client

    async def create_matching_session(
        self, 
        matching_id: str, 
        user_codes: List[str], 
        matching_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """매칭 세션 생성 및 Redis에 저장"""
        redis_client = await self.get_redis()
        
        session_data = {
            "matching_id": matching_id,
            "user_codes": user_codes,
            "matching_data": matching_data,
            "created_at": datetime.utcnow().isoformat(),
            "expires_at": (datetime.utcnow() + timedelta(hours=24)).isoformat(),
            "responses": {},
            "status": "pending"  # pending, completed, timeout
        }

        # Redis에 세션 저장
        session_key = f"matching_session:{matching_id}"
        await redis_client.setex(
            session_key, 
            self.response_timeout, 
            json.dumps(session_data)
        )

        # 각 사용자별 응답 대기 키 생성
        for user_code in user_codes:
            user_response_key = f"user_response:{matching_id}:{user_code}"
            await redis_client.setex(user_response_key, self.response_timeout, "pending")

        logger.info(f"Matching session created: {matching_id} for users: {user_codes}")
        return session_data

    async def record_user_response(
        self, 
        matching_id: str, 
        user_code: str, 
        response: str,  # "accept" or "reject"
        db: Session
    ) -> Dict[str, Any]:
        """사용자 응답 기록"""
        redis_client = await self.get_redis()
        
        # 세션 데이터 조회
        session_key = f"matching_session:{matching_id}"
        session_data_str = await redis_client.get(session_key)
        
        if not session_data_str:
            return {"success": False, "error": "Matching session not found or expired"}

        session_data = json.loads(session_data_str)
        
        # 이미 응답한 사용자인지 확인
        if user_code in session_data["responses"]:
            return {"success": False, "error": "User has already responded"}

        # 응답 기록
        session_data["responses"][user_code] = {
            "response": response,
            "timestamp": datetime.utcnow().isoformat()
        }

        # DB에 응답 기록 저장
        decision_data = UserDecision(
            user_code=user_code,
            matched_user_code=session_data["matching_data"].get("partner_code", ""),
            decision=response,
            decided_at=datetime.utcnow()
        )
        db.add(decision_data)
        db.commit()

        # Redis 업데이트
        await redis_client.setex(
            session_key, 
            self.response_timeout, 
            json.dumps(session_data)
        )

        # 사용자 응답 키 업데이트
        user_response_key = f"user_response:{matching_id}:{user_code}"
        await redis_client.setex(user_response_key, self.response_timeout, response)

        # 상대방에게 알림 발송
        partner_codes = [code for code in session_data["user_codes"] if code != user_code]
        for partner_code in partner_codes:
            await push_notification_service.send_acceptance_notification(
                db, partner_code, user_code, response == "accept"
            )

        # 모든 사용자가 응답했는지 확인
        if len(session_data["responses"]) == len(session_data["user_codes"]):
            await self._process_completed_session(matching_id, session_data, db)

        logger.info(f"User {user_code} responded {response} to matching {matching_id}")
        return {"success": True, "response": response}

    async def get_session_status(self, matching_id: str) -> Optional[Dict[str, Any]]:
        """매칭 세션 상태 조회"""
        redis_client = await self.get_redis()
        
        session_key = f"matching_session:{matching_id}"
        session_data_str = await redis_client.get(session_key)
        
        if not session_data_str:
            return None

        return json.loads(session_data_str)

    async def get_user_response(self, matching_id: str, user_code: str) -> Optional[str]:
        """사용자 응답 조회"""
        redis_client = await self.get_redis()
        
        user_response_key = f"user_response:{matching_id}:{user_code}"
        response = await redis_client.get(user_response_key)
        
        return response.decode() if response else None

    async def _process_completed_session(
        self, 
        matching_id: str, 
        session_data: Dict[str, Any], 
        db: Session
    ):
        """완료된 세션 처리"""
        redis_client = await self.get_redis()
        
        # 모든 응답이 accept인지 확인
        all_accepted = all(
            response["response"] == "accept" 
            for response in session_data["responses"].values()
        )

        if all_accepted:
            # 매칭 성공 처리
            session_data["status"] = "completed"
            session_data["result"] = "success"
            
            # 성공 알림 발송
            await push_notification_service.send_matching_notification(
                db, 
                session_data["user_codes"], 
                session_data["matching_data"]
            )
            
            logger.info(f"Matching {matching_id} completed successfully")
        else:
            # 매칭 실패 처리
            session_data["status"] = "completed"
            session_data["result"] = "failed"
            
            # 실패 알림 발송
            for user_code in session_data["user_codes"]:
                await push_notification_service.send_timeout_notification(
                    db, user_code, session_data["matching_data"]
                )
            
            logger.info(f"Matching {matching_id} failed - not all users accepted")

        # Redis 업데이트
        session_key = f"matching_session:{matching_id}"
        await redis_client.setex(
            session_key, 
            self.response_timeout, 
            json.dumps(session_data)
        )

    async def check_and_process_timeouts(self, db: Session) -> List[Dict[str, Any]]:
        """타임아웃된 세션 확인 및 처리"""
        redis_client = await self.get_redis()
        timeout_sessions = []

        # 모든 매칭 세션 키 조회
        session_keys = await redis_client.keys("matching_session:*")
        
        for session_key in session_keys:
            session_data_str = await redis_client.get(session_key)
            if not session_data_str:
                continue

            session_data = json.loads(session_data_str)
            
            # 만료 시간 확인
            expires_at = datetime.fromisoformat(session_data["expires_at"])
            if datetime.utcnow() > expires_at and session_data["status"] == "pending":
                # 타임아웃 처리
                session_data["status"] = "timeout"
                session_data["result"] = "timeout"
                
                # 타임아웃 알림 발송
                for user_code in session_data["user_codes"]:
                    await push_notification_service.send_timeout_notification(
                        db, user_code, session_data["matching_data"]
                    )
                
                # Redis 업데이트
                await redis_client.setex(
                    session_key, 
                    self.response_timeout, 
                    json.dumps(session_data)
                )
                
                timeout_sessions.append({
                    "matching_id": session_data["matching_id"],
                    "user_codes": session_data["user_codes"],
                    "timeout_at": datetime.utcnow().isoformat()
                })
                
                logger.info(f"Matching {session_data['matching_id']} timed out")

        return timeout_sessions

    async def cleanup_expired_sessions(self):
        """만료된 세션 정리"""
        redis_client = await self.get_redis()
        
        # 만료된 세션 키들 조회 (TTL이 0인 키들)
        session_keys = await redis_client.keys("matching_session:*")
        user_response_keys = await redis_client.keys("user_response:*")
        
        expired_count = 0
        
        for key in session_keys + user_response_keys:
            ttl = await redis_client.ttl(key)
            if ttl <= 0:
                await redis_client.delete(key)
                expired_count += 1
        
        if expired_count > 0:
            logger.info(f"Cleaned up {expired_count} expired session keys")

    async def start_timeout_checker(self, db: Session):
        """타임아웃 체커 시작 (백그라운드 태스크)"""
        while True:
            try:
                await self.check_and_process_timeouts(db)
                await self.cleanup_expired_sessions()
                await asyncio.sleep(300)  # 5분마다 체크
            except Exception as e:
                logger.error(f"Error in timeout checker: {str(e)}")
                await asyncio.sleep(60)  # 에러 시 1분 후 재시도

# 싱글톤 인스턴스
matching_response_service = MatchingResponseService() 