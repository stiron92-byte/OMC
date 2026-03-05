import asyncio
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
import logging

from app.crud import matching_v2 as matching_crud
from app.services.push_notification_service import push_notification_service
from app.services.naver_place_service import naver_place_service
from app.services.oneonone_matching_service import OneOnOneMatchingService
from app.models.users import Users
from app.models.user_profiles import UserProfiles

logger = logging.getLogger(__name__)

class MatchingV2Service:
    def __init__(self):
        self.matching_service = None
    
    async def start_matching(
        self, 
        db: Session, 
        requester_code: str,
        max_candidates: int = 5,
        min_score: float = 0.3
    ) -> Dict[str, Any]:
        """
        매칭 시작
        
        Args:
            db: 데이터베이스 세션
            requester_code: 요청자 코드
            max_candidates: 최대 후보자 수
            min_score: 최소 매칭 점수
            
        Returns:
            매칭 결과
        """
        try:
            # 1. 요청자 정보 확인
            requester = db.query(Users).filter(Users.user_code == requester_code).first()
            if not requester:
                return {
                    "success": False,
                    "error": "사용자를 찾을 수 없습니다."
                }
            
            # 2. 기존 매칭 히스토리에서 제외할 사용자 목록 조회
            excluded_users = await self._get_excluded_users(db, requester_code)
            
            # 3. 매칭 후보자 찾기
            self.matching_service = OneOnOneMatchingService(db)
            match_result = self.matching_service.find_matches(
                user_code=requester_code,
                limit=max_candidates,
                min_score=min_score,
                excluded_users=excluded_users
            )
            
            if not match_result["success"]:
                # 매칭 대상이 없는 경우
                await self._handle_no_candidates(db, requester_code)
                return {
                    "success": False,
                    "error": "현재 매칭 가능한 대상이 없습니다. 새로운 상대가 나타날 때까지 조금만 기다려주세요."
                }
            
            candidates = match_result.get("candidates", [])
            if not candidates:
                await self._handle_no_candidates(db, requester_code)
                return {
                    "success": False,
                    "error": "현재 매칭 가능한 대상이 없습니다. 새로운 상대가 나타날 때까지 조금만 기다려주세요."
                }
            
            # 4. 매칭 세션 생성
            candidates_data = []
            for candidate in candidates:
                candidates_data.append({
                    "user_code": candidate["candidate_code"],
                    "response": "pending",
                    "responded_at": None,
                    "score": candidate.get("total_score", 0.0)
                })
            
            session = matching_crud.create_matching_session(
                db=db,
                requester_code=requester_code,
                candidates=candidates_data
            )
            
            # 5. 후보자들에게 푸시 알림 발송
            await self._send_candidate_notifications(db, candidates_data, session.matching_id)
            
            # 6. 요청자 상태를 'waiting_response'로 변경
            matching_crud.update_matching_session_status(
                db=db,
                matching_id=session.matching_id,
                status="waiting_response"
            )
            
            return {
                "success": True,
                "matching_id": session.matching_id,
                "candidates_count": len(candidates_data),
                "message": "매칭 요청이 성공적으로 시작되었습니다.",
                "expires_in_hours": 72
            }
            
        except Exception as e:
            logger.error(f"매칭 시작 중 오류: {str(e)}")
            return {
                "success": False,
                "error": f"매칭 시작 중 오류가 발생했습니다: {str(e)}"
            }
    
    async def respond_to_matching(
        self,
        db: Session,
        matching_id: str,
        candidate_code: str,
        response: str,
        rejection_reason: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        매칭 응답 처리
        
        Args:
            db: 데이터베이스 세션
            matching_id: 매칭 ID
            candidate_code: 응답자 코드
            response: 응답 ('accepted' 또는 'rejected')
            rejection_reason: 거절 이유 (선택사항)
            
        Returns:
            응답 처리 결과
        """
        try:
            # 1. 매칭 세션 조회
            session = matching_crud.get_matching_session_by_id(db, matching_id)
            if not session:
                return {
                    "success": False,
                    "error": "매칭을 찾을 수 없습니다."
                }
            
            # 2. 응답자가 후보자인지 확인
            is_candidate = False
            for candidate in session.candidates or []:
                if candidate.get("user_code") == candidate_code:
                    is_candidate = True
                    break
            
            if not is_candidate:
                return {
                    "success": False,
                    "error": "해당 매칭의 후보자가 아닙니다."
                }
            
            # 3. 응답 업데이트
            matching_crud.update_candidate_response(
                db=db,
                matching_id=matching_id,
                candidate_code=candidate_code,
                response=response,
                rejection_reason=rejection_reason
            )
            
            # 4. 매칭 히스토리 기록
            if response == "rejected":
                matching_crud.create_matching_history(
                    db=db,
                    matching_id=matching_id,
                    user_code=candidate_code,
                    other_user_code=session.requester_code,
                    result="rejected",
                    rejection_reason=rejection_reason
                )
            
            # 5. 응답에 따른 처리
            if response == "accepted":
                # 수락한 경우 - 요청자에게 알림
                await self._handle_acceptance(db, session, candidate_code)
            else:
                # 거절한 경우 - 다른 후보자들 확인
                await self._handle_rejection(db, session, candidate_code)
            
            return {
                "success": True,
                "message": f"매칭 응답이 성공적으로 처리되었습니다.",
                "next_status": session.status
            }
            
        except Exception as e:
            logger.error(f"매칭 응답 처리 중 오류: {str(e)}")
            return {
                "success": False,
                "error": f"매칭 응답 처리 중 오류가 발생했습니다: {str(e)}"
            }
    
    async def get_matching_status(
        self,
        db: Session,
        matching_id: str,
        user_code: str
    ) -> Dict[str, Any]:
        """
        매칭 상태 조회
        
        Args:
            db: 데이터베이스 세션
            matching_id: 매칭 ID
            user_code: 사용자 코드
            
        Returns:
            매칭 상태 정보
        """
        try:
            session = matching_crud.get_matching_session_by_id(db, matching_id)
            if not session:
                return {
                    "success": False,
                    "error": "매칭을 찾을 수 없습니다."
                }
            
            # 사용자가 해당 매칭과 관련이 있는지 확인
            if session.requester_code != user_code and session.matched_user_code != user_code:
                # 후보자인지 확인
                is_candidate = False
                for candidate in session.candidates or []:
                    if candidate.get("user_code") == user_code:
                        is_candidate = True
                        break
                
                if not is_candidate:
                    return {
                        "success": False,
                        "error": "해당 매칭에 접근할 권한이 없습니다."
                    }
            
            return {
                "success": True,
                "matching_id": session.matching_id,
                "status": session.status,
                "requester_code": session.requester_code,
                "matched_user_code": session.matched_user_code,
                "candidates": session.candidates,
                "expires_at": session.expires_at,
                "created_at": session.created_at,
                "updated_at": session.updated_at
            }
            
        except Exception as e:
            logger.error(f"매칭 상태 조회 중 오류: {str(e)}")
            return {
                "success": False,
                "error": f"매칭 상태 조회 중 오류가 발생했습니다: {str(e)}"
            }
    
    async def get_matched_user_profile(
        self,
        db: Session,
        matching_id: str,
        user_code: str
    ) -> Dict[str, Any]:
        """
        매칭된 상대방 프로필 조회
        
        Args:
            db: 데이터베이스 세션
            matching_id: 매칭 ID
            user_code: 사용자 코드
            
        Returns:
            매칭된 상대방 프로필
        """
        try:
            session = matching_crud.get_matching_session_by_id(db, matching_id)
            if not session:
                return {
                    "success": False,
                    "error": "매칭을 찾을 수 없습니다."
                }
            
            # 매칭이 성사된 상태인지 확인
            if session.status != "matched":
                return {
                    "success": False,
                    "error": "매칭이 아직 성사되지 않았습니다."
                }
            
            # 사용자가 해당 매칭과 관련이 있는지 확인
            if session.requester_code != user_code and session.matched_user_code != user_code:
                return {
                    "success": False,
                    "error": "해당 매칭에 접근할 권한이 없습니다."
                }
            
            # 매칭된 상대방 코드 결정
            matched_user_code = None
            if session.requester_code == user_code:
                matched_user_code = session.matched_user_code
            else:
                matched_user_code = session.requester_code
            
            if not matched_user_code:
                return {
                    "success": False,
                    "error": "매칭된 상대방 정보를 찾을 수 없습니다."
                }
            
            # 상대방 프로필 조회
            profile = matching_crud.get_user_profile_for_matching(db, matched_user_code)
            if not profile:
                return {
                    "success": False,
                    "error": "상대방 프로필을 찾을 수 없습니다."
                }
            
            return {
                "success": True,
                "matched_user": profile,
                "message": "매칭된 상대방 프로필을 성공적으로 조회했습니다."
            }
            
        except Exception as e:
            logger.error(f"매칭된 상대방 프로필 조회 중 오류: {str(e)}")
            return {
                "success": False,
                "error": f"매칭된 상대방 프로필 조회 중 오류가 발생했습니다: {str(e)}"
            }
    
    async def propose_meeting_places(
        self,
        db: Session,
        matching_id: str,
        user_code: str,
        places: List[Dict[str, Any]],
        available_dates: List[str]
    ) -> Dict[str, Any]:
        """
        만남 장소 제안
        
        Args:
            db: 데이터베이스 세션
            matching_id: 매칭 ID
            user_code: 사용자 코드
            places: 제안할 장소들
            available_dates: 가능한 날짜들
            
        Returns:
            장소 제안 결과
        """
        try:
            session = matching_crud.get_matching_session_by_id(db, matching_id)
            if not session:
                return {
                    "success": False,
                    "error": "매칭을 찾을 수 없습니다."
                }
            
            # 매칭이 성사된 상태인지 확인
            if session.status != "matched":
                return {
                    "success": False,
                    "error": "매칭이 아직 성사되지 않았습니다."
                }
            
            # 사용자가 매칭된 상대방인지 확인
            if session.matched_user_code != user_code:
                return {
                    "success": False,
                    "error": "장소를 제안할 권한이 없습니다."
                }
            
            # 장소 정보 저장
            meeting_places = matching_crud.create_meeting_places(
                db=db,
                matching_id=matching_id,
                places=places
            )
            
            # 요청자에게 알림 발송
            await self._send_place_proposal_notification(db, session.requester_code, matching_id)
            
            return {
                "success": True,
                "message": "장소 제안이 성공적으로 저장되었습니다.",
                "places_count": len(meeting_places)
            }
            
        except Exception as e:
            logger.error(f"장소 제안 중 오류: {str(e)}")
            return {
                "success": False,
                "error": f"장소 제안 중 오류가 발생했습니다: {str(e)}"
            }
    
    async def get_meeting_places(
        self,
        db: Session,
        matching_id: str,
        user_code: str
    ) -> Dict[str, Any]:
        """
        만남 장소 조회
        
        Args:
            db: 데이터베이스 세션
            matching_id: 매칭 ID
            user_code: 사용자 코드
            
        Returns:
            만남 장소 정보
        """
        try:
            session = matching_crud.get_matching_session_by_id(db, matching_id)
            if not session:
                return {
                    "success": False,
                    "error": "매칭을 찾을 수 없습니다."
                }
            
            # 사용자가 해당 매칭과 관련이 있는지 확인
            if session.requester_code != user_code and session.matched_user_code != user_code:
                return {
                    "success": False,
                    "error": "해당 매칭에 접근할 권한이 없습니다."
                }
            
            # 장소 정보 조회
            places = matching_crud.get_meeting_places_by_matching_id(db, matching_id)
            
            # 장소 정보를 스키마 형식으로 변환
            place_info_list = []
            for place in places:
                place_info_list.append({
                    "place_name": place.place_name,
                    "place_address": place.place_address,
                    "place_type": place.place_type,
                    "place_id_naver": place.place_id_naver,
                    "place_phone": place.place_phone,
                    "place_url": place.place_url,
                    "latitude": place.latitude,
                    "longitude": place.longitude
                })
            
            return {
                "success": True,
                "places": place_info_list,
                "available_dates": [],  # TODO: 사용자 선호 일정에서 가져오기
                "message": "만남 장소 정보를 성공적으로 조회했습니다."
            }
            
        except Exception as e:
            logger.error(f"만남 장소 조회 중 오류: {str(e)}")
            return {
                "success": False,
                "error": f"만남 장소 조회 중 오류가 발생했습니다: {str(e)}"
            }
    
    async def complete_matching(
        self,
        db: Session,
        matching_id: str,
        user_code: str,
        final_place_id: Optional[int] = None,
        final_date: Optional[str] = None,
        final_time: Optional[str] = None,
        coordination_message: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        매칭 완료
        
        Args:
            db: 데이터베이스 세션
            matching_id: 매칭 ID
            user_code: 사용자 코드
            final_place_id: 최종 선택된 장소 ID
            final_date: 최종 선택된 날짜
            final_time: 최종 선택된 시간
            coordination_message: 조율 메시지
            
        Returns:
            매칭 완료 결과
        """
        try:
            session = matching_crud.get_matching_session_by_id(db, matching_id)
            if not session:
                return {
                    "success": False,
                    "error": "매칭을 찾을 수 없습니다."
                }
            
            # 요청자만 매칭을 완료할 수 있음
            if session.requester_code != user_code:
                return {
                    "success": False,
                    "error": "매칭을 완료할 권한이 없습니다."
                }
            
            # 매칭 완료 처리
            success = matching_crud.complete_matching(
                db=db,
                matching_id=matching_id,
                final_place_id=final_place_id,
                final_date=final_date,
                final_time=final_time
            )
            
            if not success:
                return {
                    "success": False,
                    "error": "매칭 완료 처리에 실패했습니다."
                }
            
            # 상대방에게 알림 발송
            if session.matched_user_code:
                await self._send_matching_complete_notification(
                    db, session.matched_user_code, matching_id
                )
            
            return {
                "success": True,
                "message": "매칭이 성공적으로 완료되었습니다."
            }
            
        except Exception as e:
            logger.error(f"매칭 완료 중 오류: {str(e)}")
            return {
                "success": False,
                "error": f"매칭 완료 중 오류가 발생했습니다: {str(e)}"
            }
    
    async def get_user_matching_list(
        self,
        db: Session,
        user_code: str
    ) -> Dict[str, Any]:
        """
        사용자의 매칭 목록 조회
        
        Args:
            db: 데이터베이스 세션
            user_code: 사용자 코드
            
        Returns:
            매칭 목록
        """
        try:
            sessions = matching_crud.get_user_matching_sessions(db, user_code)
            
            matching_list = []
            for session in sessions:
                # 매칭된 상대방 정보 조회
                matched_user = None
                if session.matched_user_code:
                    matched_user = matching_crud.get_user_profile_for_matching(
                        db, session.matched_user_code
                    )
                
                matching_list.append({
                    "matching_id": session.matching_id,
                    "status": session.status,
                    "created_at": session.created_at,
                    "expires_at": session.expires_at,
                    "matched_user": matched_user
                })
            
            return {
                "success": True,
                "matchings": matching_list,
                "message": "매칭 목록을 성공적으로 조회했습니다."
            }
            
        except Exception as e:
            logger.error(f"매칭 목록 조회 중 오류: {str(e)}")
            return {
                "success": False,
                "error": f"매칭 목록 조회 중 오류가 발생했습니다: {str(e)}"
            }
    
    # Private methods
    async def _get_excluded_users(self, db: Session, user_code: str) -> List[str]:
        """제외할 사용자 목록 조회"""
        # 최근 30일 내 거절/실패한 매칭 히스토리 조회
        cutoff_date = datetime.utcnow() - timedelta(days=30)
        
        # TODO: Redis에서 제외 사용자 목록 조회 로직 구현
        return []
    
    async def _handle_no_candidates(self, db: Session, requester_code: str):
        """매칭 대상이 없을 때 처리"""
        # 요청자에게 알림 발송
        fcm_tokens = matching_crud.get_active_fcm_tokens(db, requester_code)
        
        if fcm_tokens:
            await push_notification_service.send_notification(
                tokens=fcm_tokens,
                title="매칭 알림",
                body="현재는 원하는 상대가 없어요. 새로운 상대가 나타날 때까지 같이 조금만 기다려봐요.",
                data={
                    "type": "matching_no_candidates",
                    "message": "매칭 대상이 없습니다."
                }
            )
    
    async def _send_candidate_notifications(
        self, 
        db: Session, 
        candidates: List[Dict[str, Any]], 
        matching_id: str
    ):
        """후보자들에게 매칭 알림 발송"""
        for candidate in candidates:
            candidate_code = candidate.get("user_code")
            if candidate_code:
                fcm_tokens = matching_crud.get_active_fcm_tokens(db, candidate_code)
                
                if fcm_tokens:
                    await push_notification_service.send_notification(
                        tokens=fcm_tokens,
                        title="새로운 매칭 요청",
                        body="새로운 매칭 요청이 도착했습니다. 확인해보세요!",
                        data={
                            "type": "matching_request",
                            "matching_id": matching_id
                        }
                    )
    
    async def _handle_acceptance(
        self, 
        db: Session, 
        session, 
        candidate_code: str
    ):
        """수락 처리"""
        # 매칭 상태를 'matched'로 변경
        matching_crud.update_matching_session_status(
            db=db,
            matching_id=session.matching_id,
            status="matched",
            matched_user_code=candidate_code
        )
        
        # 요청자에게 알림 발송
        fcm_tokens = matching_crud.get_active_fcm_tokens(db, session.requester_code)
        if fcm_tokens:
            await push_notification_service.send_notification(
                tokens=fcm_tokens,
                title="매칭 성사!",
                body="매칭 요청이 수락되었습니다!",
                data={
                    "type": "matching_accepted",
                    "matching_id": session.matching_id
                }
            )
    
    async def _handle_rejection(
        self, 
        db: Session, 
        session, 
        candidate_code: str
    ):
        """거절 처리"""
        # 다른 후보자들의 응답 확인
        accepted_candidates = []
        rejected_candidates = []
        pending_candidates = []
        
        for candidate in session.candidates or []:
            if candidate.get("user_code") == candidate_code:
                continue  # 현재 응답자는 제외
            
            response = candidate.get("response", "pending")
            if response == "accepted":
                accepted_candidates.append(candidate)
            elif response == "rejected":
                rejected_candidates.append(candidate)
            else:
                pending_candidates.append(candidate)
        
        # 수락한 후보자가 있으면 매칭 성사
        if accepted_candidates:
            first_accepted = accepted_candidates[0]
            await self._handle_acceptance(db, session, first_accepted["user_code"])
        elif not pending_candidates:
            # 모든 후보자가 거절한 경우
            matching_crud.update_matching_session_status(
                db=db,
                matching_id=session.matching_id,
                status="failed"
            )
            
            # 요청자에게 알림 발송
            fcm_tokens = matching_crud.get_active_fcm_tokens(db, session.requester_code)
            if fcm_tokens:
                await push_notification_service.send_notification(
                    tokens=fcm_tokens,
                    title="매칭 실패",
                    body="모든 후보자가 매칭을 거절했습니다.",
                    data={
                        "type": "matching_failed",
                        "matching_id": session.matching_id
                    }
                )
    
    async def _send_place_proposal_notification(
        self, 
        db: Session, 
        requester_code: str, 
        matching_id: str
    ):
        """장소 제안 알림 발송"""
        fcm_tokens = matching_crud.get_active_fcm_tokens(db, requester_code)
        if fcm_tokens:
            await push_notification_service.send_notification(
                tokens=fcm_tokens,
                title="장소 제안",
                body="매칭된 상대방이 만남 장소를 제안했습니다.",
                data={
                    "type": "place_proposal",
                    "matching_id": matching_id
                }
            )
    
    async def _send_matching_complete_notification(
        self, 
        db: Session, 
        matched_user_code: str, 
        matching_id: str
    ):
        """매칭 완료 알림 발송"""
        fcm_tokens = matching_crud.get_active_fcm_tokens(db, matched_user_code)
        if fcm_tokens:
            await push_notification_service.send_notification(
                tokens=fcm_tokens,
                title="매칭 완료",
                body="매칭이 완료되었습니다. 만남을 준비해보세요!",
                data={
                    "type": "matching_completed",
                    "matching_id": matching_id
                }
            )

# 전역 인스턴스
matching_v2_service = MatchingV2Service()
