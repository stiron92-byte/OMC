"""
향상된 1:1 매칭 서비스 - 개선된 로직 구현
"""

import asyncio
import json
import uuid
import os
from typing import Dict, Any, Optional, List, Set
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.database import get_redis
from app.services.push_notification_service import push_notification_service
from app.services.oneonone_matching_service import OneOnOneMatchingService
from app.crud import user_decision as decision_crud
from app.models.user_decision import UserDecision
from app.models.matching_meeting_places import MatchingMeetingPlaces
from app.models.matching_history import MatchingHistory
from app.models.user_heart_wallet import UserHeartWallet
import aiohttp
import logging

logger = logging.getLogger(__name__)

class EnhancedMatchingService:
    def __init__(self):
        self.redis_client = None
        self.response_timeout = 72 * 60 * 60  # 3일 (72시간)
        self.naver_client_id = os.getenv("NAVER_CLIENT_ID", "")
        self.naver_client_secret = os.getenv("NAVER_CLIENT_SECRET", "")
        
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
                # 매칭 대상이 없을 때 요청자에게 알림
                await self._send_no_candidates_notification(db, actual_user_code)
                return {"success": False, "detail": "현재는 원하는 상대가 없어요. 새로운 상대가 나타날 때까지 같이 조금만 기다려봐요."}
            candidates = match_result["candidates"]
            logger.info(f"[ENHANCED_MATCHING] [STEP 2] Found {len(candidates)} candidates: {candidates}")

            # 3. 세션 생성
            matching_id = f"MATCH_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:8]}"
            candidate_codes = [c['candidate_code'] for c in candidates]
            logger.info(f"[ENHANCED_MATCHING] [STEP 3] Creating enhanced matching session with matching_id: {matching_id}, candidates: {candidate_codes}")
            session_result = await self._create_enhanced_matching_session(
                matching_id=matching_id,
                requester_code=actual_user_code,
                candidate_codes=candidate_codes,
                db=db
            )
            logger.info(f"[ENHANCED_MATCHING] [STEP 3] Session creation result: {session_result}")
            
            # 3-1. 데이터베이스에도 세션 저장
            await self._save_session_to_database(matching_id, actual_user_code, candidate_codes, db)

            # 4. 제외 목록 업데이트
            logger.info(f"[ENHANCED_MATCHING] [STEP 4] Adding candidates to excluded users list...")
            await self._add_to_excluded_users(actual_user_code, candidate_codes)
            logger.info(f"[ENHANCED_MATCHING] [STEP 4] Excluded users updated.")

            # 5. 후보자들에게 푸시 알림 발송
            logger.info(f"[ENHANCED_MATCHING] [STEP 5] Sending push notifications to candidates...")
            await self._send_candidate_notifications(db, candidate_codes, matching_id, actual_user_code)

            # 6. 최종 성공 반환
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

    async def handle_candidate_response(
        self,
        matching_id: str,
        candidate_code: str,
        response: str,
        db: Session
    ) -> Dict[str, Any]:
        """후보자 응답 처리 (개선된 로직)"""
        try:
            redis_client = await self.get_redis()
            session_key = f"enhanced_matching_session:{matching_id}"
            session_data_str = await redis_client.get(session_key)
            
            if not session_data_str:
                return {"success": False, "error": "매칭 세션이 만료되었습니다."}
            
            session_data = json.loads(session_data_str)
            
            # 응답 기록
            session_data["candidate_responses"][candidate_code] = {
                "response": response,
                "responded_at": datetime.utcnow().isoformat()
            }
            
            # 수락한 경우 accepted_queue에 추가
            if response == "accept":
                session_data["accepted_queue"].append(candidate_code)
                
                # 피요청자가 수락하면 candidate_accepted 상태로 변경
                session_data["status"] = "candidate_accepted"  # 후보자 수락 대기 상태
                session_data["accepted_candidate_code"] = candidate_code  # 수락한 후보자 코드
                session_data["candidate_accepted_at"] = datetime.utcnow().isoformat()
                
                # 데이터베이스 상태 업데이트
                await self._update_session_status_in_database(matching_id, "candidate_accepted", candidate_code, db)
                
                # 요청자에게 후보자 수락 알림
                await self._send_candidate_accepted_notification(db, session_data["requester_code"], matching_id, candidate_code)
                
                # 거절한 후보자들을 히스토리에 기록
                for candidate, response_data in session_data["candidate_responses"].items():
                    if response_data["response"] == "reject":
                        await self._record_matching_history(db, matching_id, candidate, session_data["requester_code"], "rejected")
            
            # 세션 업데이트
            await redis_client.setex(session_key, self.response_timeout, json.dumps(session_data))
            
            return {"success": True, "response": response}
            
        except Exception as e:
            logger.error(f"후보자 응답 처리 중 오류: {str(e)}")
            return {"success": False, "error": f"응답 처리 중 오류가 발생했습니다: {str(e)}"}

    async def handle_requester_decision(
        self,
        matching_id: str,
        requester_code: str,
        target_candidate_code: str,
        decision: str,
        db: Session
    ) -> Dict[str, Any]:
        """요청자 결정 처리 (개선된 로직)"""
        try:
            redis_client = await self.get_redis()
            session_key = f"enhanced_matching_session:{matching_id}"
            session_data_str = await redis_client.get(session_key)
            
            if not session_data_str:
                return {"success": False, "error": "매칭 세션을 찾을 수 없습니다."}
            
            session_data = json.loads(session_data_str)
            
            if decision == "accept":
                # 요청자가 승인하면 매칭 성사
                session_data["status"] = "waiting_place_selection"  # 장소 선택 대기 상태
                session_data["matched_user_code"] = target_candidate_code
                session_data["matched_at"] = datetime.utcnow().isoformat()
                
                # 데이터베이스 상태 업데이트
                await self._update_session_status_in_database(matching_id, "waiting_place_selection", target_candidate_code, db)
                
                # 매칭된 상대방에게 장소 선택 요청 알림
                await self._send_place_selection_request_notification(db, target_candidate_code, matching_id)
                
                # 요청자에게 매칭 성사 알림
                await self._send_matching_success_notification(db, session_data["requester_code"], matching_id, target_candidate_code)
                
            elif decision == "reject":
                # 거절 처리 - 다음 수락자로 진행
                if target_candidate_code in session_data["accepted_queue"]:
                    session_data["accepted_queue"].remove(target_candidate_code)
                
                # 히스토리에 기록
                await self._record_matching_history(db, matching_id, target_candidate_code, requester_code, "rejected")
                
                # 더 이상 수락자가 없으면 매칭 실패
                if not session_data["accepted_queue"]:
                    session_data["status"] = "failed"
                    session_data["failed_at"] = datetime.utcnow().isoformat()
                    
                    # 요청자에게 실패 알림
                    await self._send_matching_failed_notification(db, requester_code, matching_id)
            
            # 세션 업데이트
            await redis_client.setex(session_key, self.response_timeout, json.dumps(session_data))
            
            return {"success": True, "decision": decision}
            
        except Exception as e:
            logger.error(f"요청자 결정 처리 중 오류: {str(e)}")
            return {"success": False, "error": f"결정 처리 중 오류가 발생했습니다: {str(e)}"}

    async def propose_meeting_places(
        self,
        matching_id: str,
        user_code: str,
        places: List[Dict[str, Any]],
        available_dates: List[Dict[str, Any]],
        db: Session
    ) -> Dict[str, Any]:
        """만남 장소 제안 (새로운 기능)"""
        try:
            # 매칭 세션 확인
            redis_client = await self.get_redis()
            session_key = f"enhanced_matching_session:{matching_id}"
            session_data_str = await redis_client.get(session_key)
            
            if not session_data_str:
                return {"success": False, "error": "매칭 세션을 찾을 수 없습니다."}
            
            session_data = json.loads(session_data_str)
            
            # 매칭이 성사되어 장소 선택 대기 상태인지 확인
            if session_data["status"] != "waiting_place_selection":
                return {"success": False, "error": "매칭이 아직 성사되지 않았습니다."}
            
            # 사용자가 매칭된 상대방인지 확인
            if session_data["matched_user_code"] != user_code:
                return {"success": False, "error": "장소를 제안할 권한이 없습니다."}
            
            # 장소 정보 저장
            for place_data in places:
                meeting_place = MatchingMeetingPlaces(
                    matching_id=matching_id,
                    place_name=place_data["place_name"],
                    place_address=place_data["place_address"],
                    place_type=place_data.get("place_type", "naver_place"),
                    place_id_naver=place_data.get("place_id_naver"),
                    place_phone=place_data.get("place_phone"),
                    place_url=place_data.get("place_url"),
                    latitude=place_data.get("latitude"),
                    longitude=place_data.get("longitude"),
                    selected_dates=available_dates,  # 구조화된 날짜/시간 정보 저장
                    status='proposed'
                )
                db.add(meeting_place)
            
            db.commit()
            
            # 상태를 장소 제안 완료로 변경
            session_data["status"] = "waiting_final_selection"  # 최종 선택 대기 상태
            session_data["places_proposed_at"] = datetime.utcnow().isoformat()
            await redis_client.setex(session_key, self.response_timeout, json.dumps(session_data))
            
            # 요청자에게 장소 제안 알림
            await self._send_place_proposal_notification(db, session_data["requester_code"], matching_id)
            
            return {
                "success": True,
                "message": "장소 제안이 성공적으로 저장되었습니다.",
                "places_count": len(places)
            }
            
        except Exception as e:
            logger.error(f"장소 제안 중 오류: {str(e)}")
            return {"success": False, "error": f"장소 제안 중 오류가 발생했습니다: {str(e)}"}

    async def complete_matching(
        self,
        matching_id: str,
        requester_code: str,
        db: Session,
        final_place_id: Optional[int] = None,
        final_date: Optional[str] = None,
        final_time: Optional[str] = None,
        coordination_message: Optional[str] = None
    ) -> Dict[str, Any]:
        """매칭 완료 처리 (새로운 기능)"""
        try:
            # 매칭 세션 확인
            redis_client = await self.get_redis()
            session_key = f"enhanced_matching_session:{matching_id}"
            session_data_str = await redis_client.get(session_key)
            
            if not session_data_str:
                return {"success": False, "error": "매칭 세션을 찾을 수 없습니다."}
            
            session_data = json.loads(session_data_str)
            
            # 요청자만 매칭을 완료할 수 있음
            if session_data["requester_code"] != requester_code:
                return {"success": False, "error": "매칭을 완료할 권한이 없습니다."}
            
            # 매칭 상태를 완료로 변경
            session_data["status"] = "completed"
            session_data["completed_at"] = datetime.utcnow().isoformat()
            
            # 최종 장소 정보 업데이트
            if final_place_id and final_date and final_time:
                place = db.query(MatchingMeetingPlaces).filter(
                    MatchingMeetingPlaces.place_id == final_place_id
                ).first()
                if place:
                    place.final_date = final_date
                    place.final_time = final_time
                    place.status = "confirmed"
            
            # 요청자의 하트 차감
            wallet = db.query(UserHeartWallet).filter(
                UserHeartWallet.user_code == requester_code
            ).first()
            if wallet and wallet.heart_balance >= 1:
                wallet.heart_balance -= 1
                wallet.updated_at = datetime.utcnow()
            
            # RDB 상태 업데이트 (중요!)
            await self._update_session_status_in_database(matching_id, "completed", session_data.get("matched_user_code"), db)
            
            db.commit()
            
            # Redis 세션 업데이트
            await redis_client.setex(session_key, self.response_timeout, json.dumps(session_data))
            
            # 상대방에게 매칭 완료 알림
            if session_data["matched_user_code"]:
                await self._send_matching_complete_notification(
                    db, session_data["matched_user_code"], matching_id
                )
            
            return {
                "success": True,
                "message": "매칭이 성공적으로 완료되었습니다."
            }
            
        except Exception as e:
            logger.error(f"매칭 완료 중 오류: {str(e)}")
            return {"success": False, "error": f"매칭 완료 중 오류가 발생했습니다: {str(e)}"}

    async def search_naver_places(
        self,
        query: str,
        location: str,
        limit: int = 3
    ) -> List[Dict[str, Any]]:
        """
        개선된 네이버 지도 API를 사용하여 장소 검색
        - 지역 + 카테고리 검색 지원
        - 에러 처리 강화
        - 시니어 친화적 장소 필터링
        """
        try:
            from app.services.enhanced_naver_map_service import enhanced_naver_map_service
            
            logger.info(f"🔍 개선된 네이버 지도 검색 시작: {query} in {location}")
            
            # 새로운 서비스 사용
            places = await enhanced_naver_map_service.search_places(
                query=query,
                location=location,
                limit=limit
            )
            
            logger.info(f"✅ 장소 검색 완료: {len(places)}개 장소 발견")
            return places
            
        except Exception as e:
            logger.error(f"❌ 개선된 네이버 지도 검색 중 오류: {str(e)}")
            return []

    def _parse_naver_place_item(self, item: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """네이버 API 응답 파싱 (NCP API Gateway 형식)"""
        try:
            title = item.get("title", "").replace("<b>", "").replace("</b>", "")
            address = item.get("address", "").replace("<b>", "").replace("</b>", "")
            road_address = item.get("roadAddress", "").replace("<b>", "").replace("</b>", "")
            
            return {
                "place_name": title,
                "place_address": road_address if road_address else address,
                "place_type": "naver_place",
                "place_id_naver": item.get("link", ""),
                "place_phone": item.get("telephone", ""),
                "place_url": item.get("link", ""),
                "latitude": item.get("mapx", ""),
                "longitude": item.get("mapy", "")
            }
        except Exception as e:
            logger.error(f"장소 정보 파싱 오류: {str(e)}")
            return None

    def _is_senior_friendly(self, place_info: Dict[str, Any]) -> bool:
        """시니어 친화적인 장소인지 판단"""
        place_name = place_info.get("place_name", "").lower()
        place_address = place_info.get("place_address", "").lower()
        
        # 부적절한 키워드 필터링
        inappropriate_keywords = [
            "술집", "바", "클럽", "노래방", "게임", "당구", "볼링",
            "헬스", "피트니스", "골프", "스키", "등산", "캠핑"
        ]
        
        for keyword in inappropriate_keywords:
            if keyword in place_name or keyword in place_address:
                return False
        
        # 적절한 키워드 확인
        appropriate_keywords = [
            "카페", "레스토랑", "식당", "한식", "중식", "일식", "양식",
            "공원", "문화", "도서관", "박물관", "전시", "갤러리",
            "센터", "복지", "시니어", "실버"
        ]
        
        for keyword in appropriate_keywords:
            if keyword in place_name or keyword in place_address:
                return True
        
        return True

    async def _send_no_candidates_notification(self, db: Session, user_code: str):
        """매칭 대상이 없을 때 알림"""
        try:
            from app.services.push_notification_service import EnhancedPushNotificationMethods
            
            # EnhancedPushNotificationMethods의 정적 메서드 사용
            result = await EnhancedPushNotificationMethods.send_no_match_notification(
                db=db,
                user_code=user_code
            )
            
            if not result["success"]:
                logger.warning(f"Failed to send no candidates notification: {result.get('error')}")
                
        except Exception as e:
            logger.error(f"매칭 대상 없음 알림 발송 실패: {str(e)}")

    async def _send_candidate_notifications(self, db: Session, candidate_codes: List[str], matching_id: str, requester_code: str):
        """후보자들에게 매칭 요청 알림"""
        try:
            from app.services.push_notification_service import EnhancedPushNotificationMethods
            
            for candidate_code in candidate_codes:
                # EnhancedPushNotificationMethods의 정적 메서드 사용
                result = await EnhancedPushNotificationMethods.send_matching_request_notification(
                    db=db,
                    candidate_code=candidate_code,
                    requester_code=requester_code,
                    matching_id=matching_id
                )
                
                if not result["success"]:
                    logger.warning(f"Failed to send notification to {candidate_code}: {result.get('error')}")
                    
        except Exception as e:
            logger.error(f"후보자 알림 발송 실패: {str(e)}")

    async def _send_candidate_accepted_notification(self, db: Session, requester_code: str, matching_id: str, candidate_code: str):
        """후보자 수락 알림"""
        try:
            from app.crud import user_devices as device_crud
            fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, requester_code)
            
            if fcm_tokens:
                from app.services.push_notification_service import push_notification_service
                
                title = "매칭 요청 응답"
                body = "요청하신 매칭의 상대가 도착했습니다."
                data_message = {
                    "type": "candidate_accepted",
                    "matching_id": matching_id,
                    "candidate_code": candidate_code
                }
                
                fcm_result = push_notification_service.fcm_service.send_push(
                    registration_ids=fcm_tokens,
                    title=title,
                    body=body,
                    data_message=data_message
                )
                
                # DB에 알림 기록 저장
                await push_notification_service._save_notification_to_db(db, requester_code, title, body, data_message)
                
                logger.info(f"Candidate accepted notification sent to {requester_code}: {fcm_result}")
        except Exception as e:
            logger.error(f"후보자 수락 알림 발송 실패: {str(e)}")

    async def _send_matching_success_notification(self, db: Session, requester_code: str, matching_id: str, candidate_code: str):
        """매칭 성사 알림"""
        try:
            from app.services.push_notification_service import EnhancedPushNotificationMethods
            
            # EnhancedPushNotificationMethods의 정적 메서드 사용
            result = await EnhancedPushNotificationMethods.send_matching_success_notification(
                db=db,
                requester_code=requester_code,
                matched_candidate_code=candidate_code
            )
            
            if not result["success"]:
                logger.warning(f"Failed to send matching success notification: {result.get('error')}")
                
        except Exception as e:
            logger.error(f"매칭 성사 알림 발송 실패: {str(e)}")

    async def _send_matched_notification(self, db: Session, candidate_code: str, matching_id: str):
        """매칭된 상대방에게 알림"""
        try:
            from app.crud import user_devices as device_crud
            fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, candidate_code)
            
            if fcm_tokens:
                from app.services.push_notification_service import push_notification_service
                
                title = "매칭 성사!"
                body = "매칭이 성사되었습니다!"
                data_message = {
                    "type": "matching_matched",
                    "matching_id": matching_id
                }
                
                fcm_result = push_notification_service.fcm_service.send_push(
                    registration_ids=fcm_tokens,
                    title=title,
                    body=body,
                    data_message=data_message
                )
                
                # DB에 알림 기록 저장
                await push_notification_service._save_notification_to_db(db, candidate_code, title, body, data_message)
                
                logger.info(f"Matched notification sent to {candidate_code}: {fcm_result}")
        except Exception as e:
            logger.error(f"매칭된 상대방 알림 발송 실패: {str(e)}")

    async def _send_matching_failed_notification(self, db: Session, requester_code: str, matching_id: str):
        """매칭 실패 알림"""
        try:
            from app.crud import user_devices as device_crud
            fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, requester_code)
            
            if fcm_tokens:
                from app.services.push_notification_service import push_notification_service
                
                title = "매칭 실패"
                body = "모든 후보자가 매칭을 거절했습니다."
                data_message = {
                    "type": "matching_failed",
                    "matching_id": matching_id
                }
                
                fcm_result = push_notification_service.fcm_service.send_push(
                    registration_ids=fcm_tokens,
                    title=title,
                    body=body,
                    data_message=data_message
                )
                
                # DB에 알림 기록 저장
                await push_notification_service._save_notification_to_db(db, requester_code, title, body, data_message)
                
                logger.info(f"Matching failed notification sent to {requester_code}: {fcm_result}")
        except Exception as e:
            logger.error(f"매칭 실패 알림 발송 실패: {str(e)}")

    async def _send_place_selection_request_notification(self, db: Session, matched_user_code: str, matching_id: str):
        """장소 선택 요청 알림 (매칭된 상대방에게)"""
        try:
            from app.crud import user_devices as device_crud
            fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, matched_user_code)
            
            if fcm_tokens:
                from app.services.push_notification_service import push_notification_service
                
                title = "매칭 성사!"
                body = "매칭이 성사되었습니다. 만남 장소를 선택해주세요!"
                data_message = {
                    "type": "place_selection_request",
                    "matching_id": matching_id
                }
                
                fcm_result = push_notification_service.fcm_service.send_push(
                    registration_ids=fcm_tokens,
                    title=title,
                    body=body,
                    data_message=data_message
                )
                
                # DB에 알림 기록 저장
                await push_notification_service._save_notification_to_db(db, matched_user_code, title, body, data_message)
                
                logger.info(f"Place selection request notification sent to {matched_user_code}: {fcm_result}")
        except Exception as e:
            logger.error(f"장소 선택 요청 알림 발송 실패: {str(e)}")

    async def _send_place_proposal_notification(self, db: Session, requester_code: str, matching_id: str):
        """장소 제안 알림"""
        try:
            from app.crud import user_devices as device_crud
            fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, requester_code)
            
            if fcm_tokens:
                from app.services.push_notification_service import push_notification_service
                
                title = "장소 제안"
                body = "매칭된 상대방이 만남 장소를 제안했습니다."
                data_message = {
                    "type": "place_proposal",
                    "matching_id": matching_id
                }
                
                fcm_result = push_notification_service.fcm_service.send_push(
                    registration_ids=fcm_tokens,
                    title=title,
                    body=body,
                    data_message=data_message
                )
                
                # DB에 알림 기록 저장
                await push_notification_service._save_notification_to_db(db, requester_code, title, body, data_message)
                
                logger.info(f"Place proposal notification sent to {requester_code}: {fcm_result}")
        except Exception as e:
            logger.error(f"장소 제안 알림 발송 실패: {str(e)}")

    async def _send_matching_complete_notification(self, db: Session, matched_user_code: str, matching_id: str):
        """매칭 완료 알림"""
        try:
            from app.crud import user_devices as device_crud
            fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, matched_user_code)
            
            if fcm_tokens:
                from app.services.push_notification_service import push_notification_service
                
                title = "매칭 완료"
                body = "매칭이 완료되었습니다. 만남을 준비해보세요!"
                data_message = {
                    "type": "matching_completed",
                    "matching_id": matching_id
                }
                
                fcm_result = push_notification_service.fcm_service.send_push(
                    registration_ids=fcm_tokens,
                    title=title,
                    body=body,
                    data_message=data_message
                )
                
                # DB에 알림 기록 저장
                await push_notification_service._save_notification_to_db(db, matched_user_code, title, body, data_message)
                
                logger.info(f"Matching complete notification sent to {matched_user_code}: {fcm_result}")
        except Exception as e:
            logger.error(f"매칭 완료 알림 발송 실패: {str(e)}")

    async def _record_matching_history(self, db: Session, matching_id: str, user_code: str, other_user_code: str, result: str):
        """매칭 히스토리 기록"""
        try:
            history = MatchingHistory(
                matching_id=matching_id,
                user_code=user_code,
                other_user_code=other_user_code,
                result=result,
                attempted_at=datetime.utcnow()
            )
            db.add(history)
            db.commit()
        except Exception as e:
            logger.error(f"매칭 히스토리 기록 실패: {str(e)}")

    # 기존 메서드들...
    async def _create_enhanced_matching_session(self, matching_id: str, requester_code: str, candidate_codes: List[str], db: Session) -> Dict[str, Any]:
        """향상된 매칭 세션 생성 (Redis + RDB 역할 분담)"""
        try:
            redis_client = await self.get_redis()
            
            # Redis: 실시간 세션 데이터 (임시, 72시간)
            session_data = {
                "matching_id": matching_id,
                "requester_code": requester_code,
                "candidate_codes": candidate_codes,
                "status": "pending",
                "round": 1,
                "candidate_responses": {},
                "accepted_queue": [],
                "current_match_candidate": None,
                "created_at": datetime.utcnow().isoformat(),
                "expires_at": (datetime.utcnow() + timedelta(hours=72)).isoformat()
            }
            
            session_key = f"enhanced_matching_session:{matching_id}"
            await redis_client.setex(session_key, self.response_timeout, json.dumps(session_data))
            
            # RDB: 영속성 보장을 위한 기본 정보만 저장
            await self._save_session_to_database(matching_id, requester_code, candidate_codes, db)
            
            logger.info(f"세션 생성 완료 - Redis: 실시간 세션, RDB: 영속성 보장")
            return session_data
        except Exception as e:
            logger.error(f"세션 생성 중 오류: {str(e)}")
            raise

    async def _get_excluded_users(self, user_code: str) -> Set[str]:
        """제외할 사용자 목록 조회"""
        try:
            redis_client = await self.get_redis()
            excluded_key = f"excluded_users:{user_code}"
            excluded_data = await redis_client.get(excluded_key)
            
            if excluded_data:
                return set(json.loads(excluded_data))
            return set()
        except Exception as e:
            logger.error(f"제외 사용자 조회 중 오류: {str(e)}")
            return set()

    async def _save_session_to_database(self, matching_id: str, requester_code: str, candidate_codes: List[str], db: Session):
        """RDB에 기본 세션 정보 저장 (영속성 보장)"""
        try:
            from app.models.matching_sessions import MatchingSessions
            
            # 기존 세션이 있으면 삭제
            existing_session = db.query(MatchingSessions).filter(
                MatchingSessions.matching_id == matching_id
            ).first()
            if existing_session:
                db.delete(existing_session)
            
            # RDB에는 기본 정보만 저장 (실시간 데이터는 Redis에서 관리)
            session = MatchingSessions(
                matching_id=matching_id,
                requester_code=requester_code,
                status="pending",
                candidates=json.dumps(candidate_codes),
                expires_at=datetime.utcnow() + timedelta(hours=72)
            )
            db.add(session)
            db.commit()
            logger.info(f"RDB 세션 저장 완료 (영속성 보장): {matching_id}")
        except Exception as e:
            logger.error(f"RDB 세션 저장 중 오류: {str(e)}")
            db.rollback()

    async def _update_session_status_in_database(self, matching_id: str, status: str, matched_user_code: str = None, db: Session = None):
        """RDB 세션 상태 업데이트 (중요한 상태 변경만)"""
        try:
            from app.models.matching_sessions import MatchingSessions
            
            session = db.query(MatchingSessions).filter(
                MatchingSessions.matching_id == matching_id
            ).first()
            
            if session:
                # RDB에는 중요한 상태 변경만 기록
                if status in ["candidate_accepted", "waiting_place_selection", "waiting_final_selection", "completed", "failed"]:
                    session.status = status
                    if matched_user_code:
                        session.matched_user_code = matched_user_code
                        session.matched_at = datetime.utcnow()
                    if status == "completed":
                        session.completed_at = datetime.utcnow()
                    
                    db.commit()
                    logger.info(f"RDB 상태 업데이트 완료: {matching_id} -> {status}")
        except Exception as e:
            logger.error(f"RDB 상태 업데이트 중 오류: {str(e)}")
            if db:
                db.rollback()

    async def _add_to_excluded_users(self, user_code: str, candidate_codes: List[str]):
        """제외 사용자 목록에 추가"""
        try:
            redis_client = await self.get_redis()
            excluded_key = f"excluded_users:{user_code}"
            
            # 기존 제외 목록 조회
            existing_excluded = await self._get_excluded_users(user_code)
            
            # 새로운 후보자들 추가
            updated_excluded = existing_excluded.union(set(candidate_codes))
            
            # 30일간 저장
            await redis_client.setex(excluded_key, 30 * 24 * 60 * 60, json.dumps(list(updated_excluded)))
        except Exception as e:
            logger.error(f"제외 사용자 추가 중 오류: {str(e)}")

# 전역 인스턴스
enhanced_matching_service = EnhancedMatchingService() 