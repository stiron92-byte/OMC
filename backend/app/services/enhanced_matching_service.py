"""
향상된 1:1 매칭 서비스 - 개선된 로직 구현
"""

import asyncio
import json
import uuid
from typing import Dict, Any, Optional, List, Set
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.database import get_redis
from app.services.push_notification_service import push_notification_service
from app.services.oneonone_matching_service import OneOnOneMatchingService
from app.crud import user_decision as decision_crud
from app.models.user_decision import UserDecision
import logging

logger = logging.getLogger(__name__)

class EnhancedMatchingService:
    def __init__(self):
        self.redis_client = None
        self.response_timeout = 72 * 60 * 60  # 3일 (72시간)
        
    async def get_redis(self):
        if not self.redis_client:
            self.redis_client = await get_redis()
        return self.redis_client

    async def start_matching_process(
        self, 
        requester_code: str, 
        db: Session
    ) -> Dict[str, Any]:
        """1:1 매칭 프로세스 시작"""
        logger.info(f"[ENHANCED_MATCHING] [START] API called with requester_code: {requester_code}")
        try:
            # 1. 사용자 조회
            logger.info(f"[ENHANCED_MATCHING] [STEP 1] Querying Users table for user_code: {requester_code}")
            from app.models.users import Users
            user = db.query(Users).filter(Users.user_code == requester_code).first()
            logger.info(f"[ENHANCED_MATCHING] [STEP 1] Query result: {user}")
            if not user:
                logger.error(f"[ENHANCED_MATCHING] [ERROR] User not found: {requester_code}")
                return {"success": False, "detail": f"사용자를 찾을 수 없습니다: {requester_code}"}
            actual_user_code = user.user_code
            logger.info(f"[ENHANCED_MATCHING] [STEP 1] Using user_code {actual_user_code} for matching")

            # 2. 후보자 선정
            logger.info(f"[ENHANCED_MATCHING] [STEP 2] Initializing OneOnOneMatchingService and finding candidates...")
            matching_service = OneOnOneMatchingService(db)
            excluded_users = await self._get_excluded_users(actual_user_code)
            logger.info(f"[ENHANCED_MATCHING] [STEP 2] Excluded users: {excluded_users}")
            match_result = matching_service.find_matches(
                user_code=actual_user_code,
                limit=5,
                min_score=0.3,
                excluded_users=excluded_users
            )
            logger.info(f"[ENHANCED_MATCHING] [STEP 2] find_matches result: {match_result}")
            if not match_result["success"]:
                logger.warning(f"[ENHANCED_MATCHING] [STEP 2] No candidates found. Detail: {match_result.get('detail')}")
                try:
                    await push_notification_service.send_no_match_notification(db, actual_user_code)
                except Exception as push_error:
                    logger.warning(f"[ENHANCED_MATCHING] [STEP 2] 푸시 알림 발송 실패 (무시됨): {str(push_error)}")
                return {"success": False, "detail": match_result.get("detail", "매칭 가능한 대상이 없습니다.")}
            candidates = match_result["candidates"]
            logger.info(f"[ENHANCED_MATCHING] [STEP 2] Found {len(candidates)} candidates: {candidates}")

            # 3. 세션 생성
            matching_id = f"MATCH_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:8]}"
            candidate_codes = [c['candidate_code'] for c in candidates]
            logger.info(f"[ENHANCED_MATCHING] [STEP 3] Creating enhanced matching session with matching_id: {matching_id}, candidates: {candidate_codes}")
            session_result = await self._create_enhanced_matching_session(
                matching_id=matching_id,
                requester_code=actual_user_code,
                candidate_codes=candidate_codes,
                db=db
            )
            logger.info(f"[ENHANCED_MATCHING] [STEP 3] Session creation result: {session_result}")

            # 4. 제외 목록 업데이트
            logger.info(f"[ENHANCED_MATCHING] [STEP 4] Adding candidates to excluded users list...")
            await self._add_to_excluded_users(actual_user_code, candidate_codes)
            logger.info(f"[ENHANCED_MATCHING] [STEP 4] Excluded users updated.")

            # 5. 최종 성공 반환
            logger.info(f"[ENHANCED_MATCHING] [SUCCESS] Matching process completed successfully. matching_id: {matching_id}")
            return {
                "success": True,
                "matching_id": matching_id,
                "candidates_count": len(candidate_codes),
                "session_data": session_result
            }
        except Exception as e:
            import traceback
            logger.error(f"[ENHANCED_MATCHING] [EXCEPTION] 매칭 프로세스 시작 실패: {str(e)}\n{traceback.format_exc()}")
            return {"success": False, "detail": f"매칭 프로세스 오류: {str(e)}"}

    async def _create_enhanced_matching_session(
        self,
        matching_id: str,
        requester_code: str,
        candidate_codes: List[str],
        db: Session
    ) -> Dict[str, Any]:
        """향상된 매칭 세션 생성"""
        redis_client = await self.get_redis()
        
        session_data = {
            "matching_id": matching_id,
            "requester_code": requester_code,
            "candidate_codes": candidate_codes,
            "created_at": datetime.now().isoformat(),
            "expires_at": (datetime.now() + timedelta(hours=72)).isoformat(),
            "status": "pending",  # pending, waiting_requester_decision, completed, timeout, failed
            "candidate_responses": {},
            "accepted_queue": [],  # 수락한 순서대로 저장
            "current_match_candidate": None,  # 현재 매칭 진행 중인 후보
            "round": 1,
            "excluded_candidates": []  # 이미 처리된 후보들
        }

        # Redis에 세션 저장
        session_key = f"enhanced_matching_session:{matching_id}"
        await redis_client.setex(
            session_key, 
            self.response_timeout, 
            json.dumps(session_data)
        )

        # 후보들에게 매칭 요청 푸시 발송
        await self._send_matching_request_push(
            db, candidate_codes, requester_code, matching_id
        )

        logger.info(f"Enhanced matching session created: {matching_id}")
        return session_data

    async def handle_candidate_response(
        self,
        matching_id: str,
        candidate_code: str,
        response: str,  # "accept" or "reject"
        db: Session
    ) -> Dict[str, Any]:
        """후보자 응답 처리 (개선된 로직)"""
        redis_client = await self.get_redis()
        
        # 세션 데이터 조회
        session_key = f"enhanced_matching_session:{matching_id}"
        session_data_str = await redis_client.get(session_key)
        
        if not session_data_str:
            # 세션이 만료된 경우에도 응답 기록
            logger.warning(f"세션 {matching_id}이 만료되었지만 응답을 기록합니다.")
            await self._record_expired_session_response(
                matching_id, candidate_code, response, db
            )
            return {
                "success": False, 
                "error": "매칭 세션이 만료되었습니다. 응답이 기록되었지만 매칭에 반영되지 않습니다."
            }

        session_data = json.loads(session_data_str)
        
        # 이미 응답한 사용자인지 확인
        if candidate_code in session_data["candidate_responses"]:
            return {"success": False, "error": "이미 응답하셨습니다."}

        # 응답 기록
        session_data["candidate_responses"][candidate_code] = {
            "response": response,
            "timestamp": datetime.now().isoformat()
        }

        # DB에 응답 기록
        await self._save_response_to_db(matching_id, candidate_code, response, db)

        if response == "accept":
            # 수락 시 대기열에 추가 (순서 중요)
            session_data["accepted_queue"].append({
                "candidate_code": candidate_code,
                "accepted_at": datetime.now().isoformat()
            })
            
            # 매칭 상태를 "waiting_requester_decision"으로 변경
            if session_data["status"] == "pending":
                session_data["status"] = "waiting_requester_decision"
                logger.info(f"Matching status changed to waiting_requester_decision for {matching_id}")
            
            # 요청자에게 수락 알림 및 프로필 전송
            await self._notify_requester_acceptance(
                db, session_data["requester_code"], candidate_code, matching_id
            )
            
        else:  # reject
            # 거절 시 제외 목록에 추가
            session_data["excluded_candidates"].append(candidate_code)
            
            # 요청자에게 거절 알림 및 프로필 전송
            await self._notify_requester_rejection(
                db, session_data["requester_code"], candidate_code, matching_id
            )

        # Redis 업데이트
        await redis_client.setex(session_key, self.response_timeout, json.dumps(session_data))
        
        logger.info(f"Candidate {candidate_code} responded {response} to matching {matching_id}")
        return {"success": True, "response": response}

    async def handle_requester_decision(
        self,
        matching_id: str,
        requester_code: str,
        target_candidate_code: str,
        decision: str,  # "accept" or "reject"
        db: Session
    ) -> Dict[str, Any]:
        """요청자의 후보 선택 결정 처리"""
        redis_client = await self.get_redis()
        
        session_key = f"enhanced_matching_session:{matching_id}"
        session_data_str = await redis_client.get(session_key)
        
        if not session_data_str:
            return {"success": False, "error": "매칭 세션을 찾을 수 없습니다."}

        session_data = json.loads(session_data_str)

        if decision == "accept":
            # 매칭 성사
            await self._finalize_successful_match(
                session_data, requester_code, target_candidate_code, db
            )
            
        else:  # reject
            # 거절 시 다음 수락자로 진행
            await self._handle_requester_rejection(
                session_data, target_candidate_code, db
            )

        # Redis 업데이트
        await redis_client.setex(session_key, self.response_timeout, json.dumps(session_data))
        
        return {"success": True, "decision": decision}

    async def _finalize_successful_match(
        self,
        session_data: Dict[str, Any],
        requester_code: str,
        matched_candidate_code: str,
        db: Session
    ):
        """매칭 성사 최종 처리"""
        # 상태 업데이트
        session_data["status"] = "completed"
        session_data["matched_candidate"] = matched_candidate_code
        session_data["completed_at"] = datetime.now().isoformat()

        # 양쪽에게 매칭 성공 알림
        await push_notification_service.send_matching_success_notification(
            db, requester_code, matched_candidate_code
        )

        # 나머지 후보들에게 매칭 취소 알림
        remaining_candidates = [
            code for code in session_data["candidate_codes"] 
            if code != matched_candidate_code
        ]
        
        for candidate_code in remaining_candidates:
            await push_notification_service.send_matching_cancelled_notification(
                db, candidate_code, "다른 사용자와 매칭이 성사되었습니다."
            )

        logger.info(f"Matching {session_data['matching_id']} successfully completed")

    async def _handle_requester_rejection(
        self,
        session_data: Dict[str, Any],
        rejected_candidate_code: str,
        db: Session
    ):
        """요청자 거절 시 처리"""
        # 거절된 후보에게 알림
        await push_notification_service.send_matching_cancelled_notification(
            db, rejected_candidate_code, "매칭 요청자가 매칭을 거절했습니다."
        )

        # 거절된 후보를 제외 목록에 추가
        session_data["excluded_candidates"].append(rejected_candidate_code)

        # 다음 수락자 확인
        next_candidate = await self._get_next_accepted_candidate(session_data)
        
        if next_candidate:
            # 다음 수락자에게 프로필 전송
            await self._notify_requester_acceptance(
                db, session_data["requester_code"], 
                next_candidate["candidate_code"], 
                session_data["matching_id"]
            )
            
            session_data["current_match_candidate"] = next_candidate["candidate_code"]
            
        else:
            # 더 이상 수락한 후보가 없으면 새로운 라운드 시작
            await self._start_new_matching_round(session_data, db)

    async def _start_new_matching_round(
        self,
        session_data: Dict[str, Any],
        db: Session
    ):
        """새로운 매칭 라운드 시작"""
        # 기존 후보들 중 응답하지 않은 사람들이 있는지 확인
        pending_candidates = [
            code for code in session_data["candidate_codes"]
            if (code not in session_data["candidate_responses"] and 
                code not in session_data["excluded_candidates"])
        ]

        if len(pending_candidates) > 0:
            # 아직 응답 안 한 후보들 대기
            session_data["status"] = "waiting_responses"
            logger.info(f"Waiting for {len(pending_candidates)} candidates to respond")
            return

        # 모든 후보가 처리됨 - 새로운 5명 선정
        matching_service = OneOnOneMatchingService(db)
        
        # 기존 후보들을 제외한 새로운 후보 선정
        excluded_users = await self._get_excluded_users(session_data["requester_code"])
        
        new_candidates = matching_service.find_matches(
            user_code=session_data["requester_code"],
            limit=5,
            min_score=0.3,
            excluded_users=excluded_users
        )

        if not new_candidates["success"]:
            # 더 이상 매칭 대상이 없음
            await self._handle_no_more_candidates(session_data, db)
            return

        # 새로운 라운드 시작
        session_data["round"] += 1
        new_candidate_codes = [c['candidate_code'] for c in new_candidates["candidates"]]
        session_data["candidate_codes"] = new_candidate_codes
        session_data["candidate_responses"] = {}
        session_data["accepted_queue"] = []

        # 새로운 후보들에게 푸시 발송
        await self._send_matching_request_push(
            db, new_candidate_codes, 
            session_data["requester_code"], 
            session_data["matching_id"]
        )

        # 제외 목록에 추가
        await self._add_to_excluded_users(
            session_data["requester_code"], new_candidate_codes
        )

        logger.info(f"Started new matching round {session_data['round']} with {len(new_candidate_codes)} candidates")

    async def _handle_no_more_candidates(
        self,
        session_data: Dict[str, Any],
        db: Session
    ):
        """더 이상 매칭 대상이 없을 때 처리"""
        session_data["status"] = "failed"
        session_data["failed_reason"] = "no_more_candidates"
        session_data["failed_at"] = datetime.now().isoformat()

        # 요청자에게 매칭 실패 알림
        await push_notification_service.send_no_match_notification(
            db, session_data["requester_code"]
        )

        logger.info(f"Matching {session_data['matching_id']} failed - no more candidates available")

    async def _get_next_accepted_candidate(
        self,
        session_data: Dict[str, Any]
    ) -> Optional[Dict[str, Any]]:
        """다음 수락한 후보 조회"""
        for accepted in session_data["accepted_queue"]:
            if accepted["candidate_code"] not in session_data["excluded_candidates"]:
                return accepted
        return None

    async def _record_expired_session_response(
        self,
        matching_id: str,
        candidate_code: str,
        response: str,
        db: Session
    ):
        """만료된 세션에 대한 응답 기록 (통계용)"""
        try:
            decision_data = UserDecision(
                user_code=candidate_code,
                matched_user_code="EXPIRED_SESSION",
                decision=f"{response}_expired",
                decided_at=datetime.now(),
                notes=f"Response to expired session {matching_id}"
            )
            db.add(decision_data)
            db.commit()
            
            logger.info(f"Recorded expired session response: {candidate_code} -> {response}")
            
        except Exception as e:
            logger.error(f"Failed to record expired session response: {str(e)}")

    async def _send_matching_request_push(
        self,
        db: Session,
        candidate_codes: List[str],
        requester_code: str,
        matching_id: str
    ):
        """후보들에게 매칭 요청 푸시 발송"""
        for candidate_code in candidate_codes:
            await push_notification_service.send_matching_request_notification(
                db, candidate_code, requester_code, matching_id
            )

    async def _notify_requester_acceptance(
        self,
        db: Session,
        requester_code: str,
        candidate_code: str,
        matching_id: str
    ):
        """요청자에게 수락 알림 및 프로필 전송"""
        await push_notification_service.send_profile_notification(
            db, requester_code, candidate_code, matching_id
        )

    async def _notify_requester_rejection(
        self,
        db: Session,
        requester_code: str,
        candidate_code: str,
        matching_id: str
    ):
        """요청자에게 거절 알림 및 프로필 전송"""
        await push_notification_service.send_rejection_notification(
            db, requester_code, candidate_code, matching_id
        )

    async def _save_response_to_db(
        self,
        matching_id: str,
        candidate_code: str,
        response: str,
        db: Session
    ):
        """응답을 DB에 저장"""
        try:
            decision_data = UserDecision(
                user_code=candidate_code,
                matched_user_code=matching_id,  # 매칭 ID를 저장
                decision=response,
                decided_at=datetime.now()
            )
            db.add(decision_data)
            db.commit()
            
        except Exception as e:
            logger.error(f"Failed to save response to DB: {str(e)}")
            db.rollback()

    async def _get_excluded_users(self, requester_code: str) -> Set[str]:
        """제외할 사용자 목록 조회"""
        redis_client = await self.get_redis()
        
        excluded_key = f"excluded_users:{requester_code}"
        excluded_data = await redis_client.get(excluded_key)
        
        if excluded_data:
            return set(json.loads(excluded_data))
        return set()

    async def _add_to_excluded_users(
        self,
        requester_code: str,
        candidate_codes: List[str]
    ):
        """제외 사용자 목록에 추가"""
        redis_client = await self.get_redis()
        
        excluded_key = f"excluded_users:{requester_code}"
        current_excluded = await self._get_excluded_users(requester_code)
        
        current_excluded.update(candidate_codes)
        
        # 30일 보관
        await redis_client.setex(
            excluded_key, 
            30 * 24 * 60 * 60,  # 30일
            json.dumps(list(current_excluded))
        )

    async def check_timeouts(self, db: Session):
        """타임아웃 체크 및 처리"""
        redis_client = await self.get_redis()
        
        session_keys = await redis_client.keys("enhanced_matching_session:*")
        
        for session_key in session_keys:
            session_data_str = await redis_client.get(session_key)
            if not session_data_str:
                continue
                
            session_data = json.loads(session_data_str)
            
            # 만료 시간 확인
            expires_at = datetime.fromisoformat(session_data["expires_at"])
            if datetime.now() > expires_at and session_data["status"] in ["pending", "waiting_responses"]:
                # 타임아웃 처리
                await self._handle_session_timeout(session_data, db)
                
                # Redis 업데이트
                session_data["status"] = "timeout"
                session_data["timeout_at"] = datetime.now().isoformat()
                await redis_client.setex(session_key, 86400, json.dumps(session_data))  # 1일 보관

    async def _handle_session_timeout(
        self,
        session_data: Dict[str, Any],
        db: Session
    ):
        """세션 타임아웃 처리"""
        # 모든 관련자에게 타임아웃 알림
        all_users = [session_data["requester_code"]] + session_data["candidate_codes"]
        
        for user_code in all_users:
            await push_notification_service.send_timeout_notification(
                db, user_code, session_data
            )
        
        logger.info(f"Session {session_data['matching_id']} timed out")

# 싱글톤 인스턴스
enhanced_matching_service = EnhancedMatchingService() 