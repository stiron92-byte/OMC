"""
향상된 1:1 매칭 API 엔드포인트
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Dict, Any, List
from app.database import get_db
from app.services.auth_service import get_current_user
from app.services.enhanced_matching_service import enhanced_matching_service
from app.schemas.matching import (
    MatchingRequestSchema, 
    MatchingResponseSchema,
    RequesterDecisionSchema,
    SessionStatusResponse,
    EnhancedMatchingStartResponse,
    MatchedProfileResponse
)
from app.schemas.enhanced_matching import NaverPlaceSearchRequest, PlaceProposalRequest, PlaceProposalResponse
import logging
from sqlalchemy import or_

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/start", response_model=EnhancedMatchingStartResponse)
async def start_enhanced_matching(
    request: MatchingRequestSchema,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    향상된 1:1 매칭 프로세스 시작
    - 5명 후보 선정
    - 제외 사용자 고려
    - 3일 유효기간으로 세션 생성
    - FCM 푸시 발송
    
    **지인 연락처 제외 로직:**
    1. 사용자의 연락처에서 전화번호 추출
    2. 해당 전화번호로 등록된 앱 사용자 조회
    3. 매칭 후보자에서 지인 자동 제외
    4. 이전 매칭에서 선정된 후보자도 30일간 제외
    
    **Request 예시:**
    ```json
    {
      "preference": "age_range",
      "value": "50-60"
    }
    ```
    
    **Response 예시:**
    ```json
    {
      "success": true,
      "matching_id": "MATCH_20250901_123456_abc123",
      "candidates_count": 5,
      "message": "매칭 요청이 성공적으로 시작되었습니다.",
      "expires_in_hours": 72
    }
    ```
    """
    try:
        logger.info(f"[API] About to call enhanced_matching_service.start_matching_process with user: {current_user.user_code}")
        result = await enhanced_matching_service.start_matching_process(
            requester_code=current_user.user_code,
            db=db
        )
        logger.info(f"[API] Service returned result: {result}")

        # 단계별 매칭 실패 메시지 처리
        if not result["success"]:
            # 단계별 실패 메시지 detail에 명확히 반환
            detail = result.get("detail") or result.get("message") or "매칭 실패"
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=detail
            )

        return EnhancedMatchingStartResponse(
            success=True,
            matching_id=result["matching_id"],
            candidates_count=result["candidates_count"],
            message="매칭 요청이 성공적으로 시작되었습니다.",
            expires_in_hours=72
        )

    except HTTPException:
        raise
    except Exception as e:
        import traceback
        logger.error(f"Enhanced matching start error: {{'error_type': '{type(e).__name__}', 'error_message': '{str(e)}', 'traceback': '{traceback.format_exc()}'}}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 시작 중 서버 오류: {str(e)}"
        )

@router.post("/respond")
async def respond_to_enhanced_matching(
    request: MatchingResponseSchema,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    후보자의 매칭 요청 응답 (수락/거절)
    - 3일 만료 후에도 응답 기록
    - 수락 시 요청자에게 프로필 전송
    - 대기열 순서 관리
    """
    try:
        result = await enhanced_matching_service.handle_candidate_response(
            matching_id=request.matching_id,
            candidate_code=current_user.user_code,
            response=request.response,
            db=db
        )
        
        if not result["success"]:
            # 만료된 세션에 대한 응답도 성공으로 처리 (기록은 됨)
            if "만료되었습니다" in result.get("error", ""):
                return {
                    "success": True,
                    "message": "응답이 기록되었지만 매칭 세션이 만료되었습니다.",
                    "response": request.response,
                    "note": "응답은 통계 목적으로 저장되었습니다."
                }
            else:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=result["error"]
                )
        
        return {
            "success": True,
            "message": f"'{request.response}' 응답이 성공적으로 기록되었습니다.",
            "response": result["response"]
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Enhanced matching response error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"응답 처리 중 오류가 발생했습니다: {str(e)}"
        )

@router.post("/requester-decision")
async def handle_requester_decision(
    request: RequesterDecisionSchema,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    요청자의 후보 선택 결정 (수락/거절)
    - 수락 시 매칭 성사
    - 거절 시 다음 수락자로 진행
    - 후보 소진 시 새로운 라운드 시작
    """
    try:
        result = await enhanced_matching_service.handle_requester_decision(
            matching_id=request.matching_id,
            requester_code=current_user.user_code,
            target_candidate_code=request.candidate_code,
            decision=request.decision,
            db=db
        )
        
        if not result["success"]:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=result["error"]
            )
        
        decision_text = "수락" if request.decision == "accept" else "거절"
        return {
            "success": True,
            "message": f"후보자에 대한 {decision_text} 결정이 처리되었습니다.",
            "decision": result["decision"]
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Requester decision error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"결정 처리 중 오류가 발생했습니다: {str(e)}"
        )

@router.get("/status/{user_code}")
async def get_user_matching_status(
    user_code: str,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    사용자별 통합 매칭 상태 조회 (Redis + RDB 조합)
    - Redis: 실시간 세션 데이터 (활성 세션)
    - RDB: 영속성 데이터 (완료된 세션, 히스토리)
    - 요청자, 후보자, 매칭된 상대방 역할 모두 지원
    - 여러 건의 매칭 세션 처리
    
    매칭 상태별 설명:
    - pending: 후보자 응답 대기 중
    - candidate_accepted: 후보자 수락 대기 (요청자 승인 대기)
    - waiting_place_selection: 장소 선택 대기 (매칭 성사)
    - waiting_final_selection: 최종 선택 대기 (장소 제안 완료)
    - completed: 매칭 완료
    - failed: 매칭 실패
    - expired: 세션 만료
    
    역할별 차이점:
    - requester: 매칭을 요청한 사용자 (하트 차감)
    - candidate: 후보자 (수락/거절 가능)
    - matched_user: 매칭이 성사된 상대방
    
    Response 예시:
    
    1. 요청자 조회 시 (매칭 진행 중):
    {
      "success": true,
      "user_code": "U2500011",
      "sessions": [
        {
          "matching_id": "MATCH_20250901_123456_abc123",
          "role": "requester",
          "status": "pending",
          "total_candidates": 2,
          "responded_count": 1,
          "accepted_count": 1,
          "data_source": "redis"
        }
      ],
      "summary": {
        "has_active_matching": true,
        "current_role": "requester",
        "current_status": "pending"
      }
    }
    
    2. 피요청자 조회 시 (매칭 성사 후):
    {
      "success": true,
      "user_code": "U2500012",
      "sessions": [
        {
          "matching_id": "MATCH_20250901_123456_abc123",
          "role": "matched_user",
          "status": "waiting_place_selection",
          "places": [
            {
              "place_id": 1,
              "place_name": "스타벅스 강남점",
              "place_address": "서울 강남구 테헤란로 123",
              "place_type": "naver_place",
              "place_id_naver": "12345678",
              "place_phone": "",
              "place_url": "https://map.naver.com/...",
              "latitude": "127.0276",
              "longitude": "37.4980",
              "status": "proposed",
              "final_date": null,
              "final_time": null
            }
          ],
          "available_dates": [
            {
              "date": "2025-09-15",
              "times": ["14:00", "15:00", "16:00"]
            },
            {
              "date": "2025-09-16", 
              "times": ["10:00", "11:00", "14:00"]
            }
          ],
          "data_source": "redis"
        }
      ],
      "summary": {
        "has_active_matching": true,
        "current_role": "matched_user",
        "current_status": "waiting_place_selection"
      }
    }
    
    3. 완료된 매칭 조회 시:
    {
      "success": true,
      "user_code": "U2500011",
      "sessions": [
        {
          "matching_id": "MATCH_20250901_123456_abc123",
          "role": "requester",
          "status": "completed",
          "data_source": "rdb",
          "places": [
            {
              "place_id": 1,
              "place_name": "스타벅스 강남점",
              "place_address": "서울 강남구 테헤란로 123",
              "place_type": "naver_place",
              "place_id_naver": "12345678",
              "place_phone": "",
              "place_url": "https://map.naver.com/...",
              "latitude": "127.0276",
              "longitude": "37.4980",
              "status": "confirmed",
              "final_date": "2025-09-15",
              "final_time": "14:00"
            }
          ],
          "available_dates": [
            {
              "date": "2025-09-15",
              "times": ["14:00", "15:00", "16:00"]
            },
            {
              "date": "2025-09-16", 
              "times": ["10:00", "11:00", "14:00"]
            }
          ]
        }
      ],
      "summary": {
        "has_active_matching": false,
        "current_role": null,
        "current_status": null
      }
    }
    """
    try:
        # 내부 헬퍼: 사용자 요약 정보 생성 (나이/성별/닉네임/지역/프로필)
        def build_user_summary(db_session: Session, target_user_code: str):
            try:
                from app.models.users import Users
                from app.models.user_profiles import UserProfiles
                from app.crud.mypage import get_location_display_name_by_code, get_age_from_birthdate

                user = db_session.query(Users).filter(Users.user_code == target_user_code).first()
                profile = db_session.query(UserProfiles).filter(UserProfiles.user_code == target_user_code).first()
                if not user or not profile:
                    return None

                age = get_age_from_birthdate(user.birthdate) if getattr(user, "birthdate", None) else None
                location_display = get_location_display_name_by_code(db_session, profile.location) if getattr(profile, "location", None) else None

                return {
                    "user_code": user.user_code,
                    "name": getattr(user, "name", None),
                    "age": age,
                    "gender": getattr(user, "gender", None),
                    "location": location_display,
                    "has_profile_image": bool(getattr(profile, "profile_photo_url", None)),
                    "profile_image_url": getattr(profile, "profile_photo_url", None),
                }
            except Exception:
                return None
        # 권한 체크: 본인만 조회 가능
        if current_user.user_code != user_code:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="본인의 매칭 상태만 조회할 수 있습니다."
            )
        
        # 1. Redis에서 활성 세션 조회 (실시간 데이터)
        redis_client = await enhanced_matching_service.get_redis()
        session_keys = await redis_client.keys("enhanced_matching_session:*")
        
        active_sessions = []
        for session_key in session_keys:
            session_data_str = await redis_client.get(session_key)
            if session_data_str:
                import json
                session_data = json.loads(session_data_str)
                
                # 사용자가 관련자인 세션 찾기
                if (session_data["requester_code"] == user_code or 
                    user_code in session_data["candidate_codes"] or
                    session_data.get("matched_user_code") == user_code):
                    
                    # 역할 결정
                    role = "requester" if session_data["requester_code"] == user_code else "candidate"
                    if session_data.get("matched_user_code") == user_code:
                        role = "matched_user"
                    
                    # 응답 현황 계산
                    total_candidates = len(session_data["candidate_codes"])
                    responded_count = len(session_data["candidate_responses"])
                    accepted_count = len(session_data["accepted_queue"])
                    
                    # 장소 정보 조회 (매칭이 성사된 상태에서만)
                    places_info = []
                    available_dates_info = []
                    if session_data["status"] in ["waiting_place_selection", "waiting_final_selection"]:
                        from app.models.matching_meeting_places import MatchingMeetingPlaces
                        places = db.query(MatchingMeetingPlaces).filter(
                            MatchingMeetingPlaces.matching_id == session_data["matching_id"]
                        ).all()
                        
                        for place in places:
                            places_info.append({
                                "place_id": place.place_id,
                                "place_name": place.place_name,
                                "place_address": place.place_address,
                                "place_type": place.place_type,
                                "place_id_naver": place.place_id_naver,
                                "place_phone": place.place_phone,
                                "place_url": place.place_url,
                                "latitude": place.latitude,
                                "longitude": place.longitude,
                                "status": place.status,
                                "final_date": place.final_date,
                                "final_time": place.final_time
                            })
                            
                            # 첫 번째 장소의 available_dates 정보를 사용 (모든 장소가 동일한 일정을 가짐)
                            if place.selected_dates and not available_dates_info:
                                available_dates_info = place.selected_dates
                    
                    session_dict = {
                        "matching_id": session_data["matching_id"],
                        "role": role,
                        "status": session_data["status"],
                        "round": session_data["round"],
                        "created_at": session_data["created_at"],
                        "expires_at": session_data["expires_at"],
                        "total_candidates": total_candidates,
                        "responded_count": responded_count,
                        "accepted_count": accepted_count,
                        "matched_user_code": session_data.get("matched_user_code"),
                        "current_match_candidate": session_data.get("current_match_candidate"),
                        "candidate_responses": session_data["candidate_responses"],
                        "accepted_queue": session_data["accepted_queue"],
                        "places": places_info,
                        "available_dates": available_dates_info,
                        "data_source": "redis"
                    }

                    # 매칭 성사된 경우에만 상대 요약 정보 제공
                    counterpart_code = None
                    if session_data.get("matched_user_code"):
                        counterpart_code = (
                            session_data["matched_user_code"] if role == "requester" else session_data["requester_code"]
                        )
                    if counterpart_code:
                        session_dict["counterpart"] = build_user_summary(db, counterpart_code)

                    active_sessions.append(session_dict)
        
        # 2. RDB에서 매칭 세션 조회 (영속성 데이터)
        from app.models.matching_sessions import MatchingSessions
        from app.models.matching_meeting_places import MatchingMeetingPlaces
        
        db_sessions = db.query(MatchingSessions).filter(
            or_(
                MatchingSessions.requester_code == user_code,
                MatchingSessions.matched_user_code == user_code
            )
        ).order_by(MatchingSessions.created_at.desc()).limit(20).all()
        
        db_session_info = []
        for session in db_sessions:
            # Redis에 없는 세션이거나 완료된 세션
            redis_exists = any(s["matching_id"] == session.matching_id for s in active_sessions)
            
            if not redis_exists or session.status in ["completed", "failed", "expired"]:
                role = "requester" if session.requester_code == user_code else "matched_user"
                
                # 장소 정보 조회
                places = db.query(MatchingMeetingPlaces).filter(
                    MatchingMeetingPlaces.matching_id == session.matching_id
                ).all()
                
                place_info = []
                available_dates_info = []

                for place in places:
                    place_info.append({
                        "place_id": place.place_id,
                        "place_name": place.place_name,
                        "place_address": place.place_address,
                        "place_type": place.place_type,
                        "place_id_naver": place.place_id_naver,
                        "place_phone": place.place_phone,
                        "place_url": place.place_url,
                        "latitude": place.latitude,
                        "longitude": place.longitude,
                        "status": place.status,
                        "final_date": place.final_date,
                        "final_time": place.final_time
                    })
                    
                    # 첫 번째 장소의 available_dates 정보를 사용 (모든 장소가 동일한 일정을 가짐)
                    if place.selected_dates and not available_dates_info:
                        available_dates_info = place.selected_dates
                
                # 후보자 정보 파싱
                candidates = []
                if session.candidates:
                    try:
                        candidate_codes = json.loads(session.candidates)
                        candidates = [{"candidate_code": code} for code in candidate_codes]
                    except:
                        candidates = []
                
                session_dict = {
                    "matching_id": session.matching_id,
                    "role": role,
                    "status": session.status,
                    "round": 1,  # RDB에는 round 정보가 없으므로 기본값
                    "created_at": session.created_at.isoformat(),
                    "expires_at": session.expires_at.isoformat(),
                    "matched_at": session.matched_at.isoformat() if session.matched_at else None,
                    "completed_at": session.completed_at.isoformat() if session.completed_at else None,
                    "total_candidates": len(candidates),
                    "responded_count": 0,  # RDB에는 실시간 응답 정보가 없음
                    "accepted_count": 0,   # RDB에는 실시간 수락 정보가 없음
                    "candidates": candidates,
                    "matched_user_code": session.matched_user_code,
                    "current_match_candidate": None,
                    "candidate_responses": {},
                    "accepted_queue": [],
                    "places": place_info,
                    "available_dates": available_dates_info,
                    "data_source": "rdb"
                }

                # 완료/히스토리 데이터에서도 상대 요약 정보 포함 (항상 가능)
                counterpart_code = (
                    session.matched_user_code if role == "requester" else session.requester_code
                )
                if counterpart_code:
                    session_dict["counterpart"] = build_user_summary(db, counterpart_code)

                db_session_info.append(session_dict)
        
        # 3. 제외 사용자 목록 조회
        excluded_users = await enhanced_matching_service._get_excluded_users(user_code)
        
        # 4. 통합 응답 구성
        all_sessions = active_sessions + db_session_info
        
        return {
            "success": True,
            "user_code": user_code,
            "sessions": all_sessions,
            "active_sessions_count": len(active_sessions),
            "completed_sessions_count": len(db_session_info),
            "excluded_users": {
                "users": list(excluded_users),
                "count": len(excluded_users),
                "retention_days": 30
            },
            "summary": {
                "total_sessions": len(all_sessions),
                "current_active_session": active_sessions[0] if active_sessions else None,
                "current_role": active_sessions[0]["role"] if active_sessions else None,
                "current_status": active_sessions[0]["status"] if active_sessions else None,
                "has_active_matching": len(active_sessions) > 0
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"User matching status error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 상태 조회 중 오류가 발생했습니다: {str(e)}"
        )

@router.get("/my-excluded-users")
async def get_my_excluded_users(
    current_user = Depends(get_current_user)
):
    """
    내가 제외한 사용자 목록 조회
    - 이전 매칭에서 선정된 후보들
    - 30일간 보관
    
    **지인 연락처 제외 로직 예시:**
    
    사용자 U2500011이 매칭을 요청하면:
    1. 연락처에서 전화번호 추출: ["010-1234-5678", "010-9876-5432", "010-5555-1234"]
    2. 해당 전화번호로 등록된 앱 사용자 조회: ["U2500012", "U2500013"]
    3. 매칭 후보자에서 지인 제외: ["U2500014", "U2500015", "U2500016"] (지인 제외됨)
    
    **Response 예시:**
    ```json
    {
      "success": true,
      "excluded_users": ["U2500012", "U2500013"],
      "count": 2,
      "retention_days": 30
    }
    ```
    """
    try:
        excluded_users = await enhanced_matching_service._get_excluded_users(current_user.user_code)
        
        return {
            "success": True,
            "excluded_users": list(excluded_users),
            "count": len(excluded_users),
            "retention_days": 30
        }
        
    except Exception as e:
        logger.error(f"Get excluded users error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"제외 사용자 목록 조회 중 오류가 발생했습니다: {str(e)}"
        )

@router.get("/matched-profile/{matching_id}", response_model=MatchedProfileResponse)
async def get_matched_profile(
    matching_id: str,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    매칭된 상대방 프로필 조회
    - 매칭이 성사된 상태에서만 조회 가능
    - 요청자와 매칭된 상대방만 접근 가능
    """
    try:
        # 매칭 세션 확인
        redis_client = await enhanced_matching_service.get_redis()
        session_key = f"enhanced_matching_session:{matching_id}"
        session_data_str = await redis_client.get(session_key)
        
        if not session_data_str:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="매칭 세션을 찾을 수 없습니다."
            )
        
        import json
        session_data = json.loads(session_data_str)
        
        # 매칭이 성사되어 장소 선택 대기 상태이거나 최종 선택 대기 상태인지 확인
        if session_data["status"] not in ["waiting_place_selection", "waiting_final_selection"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="매칭이 아직 성사되지 않았습니다."
            )
        
        # 사용자가 해당 매칭과 관련이 있는지 확인
        if (current_user.user_code != session_data["requester_code"] and 
            current_user.user_code != session_data["matched_user_code"]):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="해당 매칭에 접근할 권한이 없습니다."
            )
        
        # 매칭된 상대방 코드 결정
        matched_user_code = None
        if current_user.user_code == session_data["requester_code"]:
            matched_user_code = session_data["matched_user_code"]
        else:
            matched_user_code = session_data["requester_code"]
        
        if not matched_user_code:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="매칭된 상대방 정보를 찾을 수 없습니다."
            )
        
        # 상대방 프로필 조회
        from app.models.users import Users
        from app.models.user_profiles import UserProfiles
        from app.crud.mypage import get_location_display_name_by_code, get_age_from_birthdate
        
        user = db.query(Users).filter(Users.user_code == matched_user_code).first()
        profile = db.query(UserProfiles).filter(UserProfiles.user_code == matched_user_code).first()
        
        if not user or not profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="상대방 프로필을 찾을 수 없습니다."
            )
        
        # 나이 계산 (Users.birthdate에서)
        age = get_age_from_birthdate(user.birthdate) if user.birthdate else None
        
        # 지역 표시명 변환
        location_display = get_location_display_name_by_code(db, profile.location) if profile.location else None
        
        return MatchedProfileResponse(
            success=True,
            matched_user={
                "user_code": user.user_code,
                "name": user.name,  # Users 테이블에서 가져오기
                "age": age,  # Users.birthdate에서 계산
                "gender": getattr(user, 'gender', None),  # Users 테이블에서 가져오기
                "location": location_display,  # 표시명으로 변환
                "has_profile_image": bool(profile.profile_photo_url),  # profile_photo_url로 수정
                "profile_image_url": profile.profile_photo_url  # profile_photo_url로 수정
            },
            message="매칭된 상대방 프로필을 성공적으로 조회했습니다."
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Matched profile error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭된 상대방 프로필 조회 중 오류가 발생했습니다: {str(e)}"
        )

@router.get("/candidate-profile/{matching_id}/{candidate_code}", response_model=MatchedProfileResponse)
async def get_candidate_profile(
    matching_id: str,
    candidate_code: str,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    후보자 프로필 조회 (모든 상태에서 사용 가능)
    - 매칭 진행 중, 완료, 종료 등 모든 상태에서 후보자 프로필 조회 가능
    - 요청자만 접근 가능
    """
    try:
        # 매칭 세션 확인
        redis_client = await enhanced_matching_service.get_redis()
        session_key = f"enhanced_matching_session:{matching_id}"
        session_data_str = await redis_client.get(session_key)
        
        if not session_data_str:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="매칭 세션을 찾을 수 없습니다."
            )
        
        import json
        session_data = json.loads(session_data_str)
        
        # 모든 상태에서 조회 가능 (상태 제한 제거)
        # pending, candidate_accepted, waiting_place_selection, waiting_final_selection, completed 등 모든 상태에서 조회 가능
        
        # 요청자만 접근 가능
        if current_user.user_code != session_data["requester_code"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="후보자 프로필을 조회할 권한이 없습니다."
            )
        
        # 후보자가 실제로 존재하는지 확인
        if candidate_code not in session_data["candidate_codes"]:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="해당 후보자를 찾을 수 없습니다."
            )
        
        # 후보자 프로필 조회
        from app.models.users import Users
        from app.models.user_profiles import UserProfiles
        from app.crud.mypage import get_location_display_name_by_code, get_age_from_birthdate
        
        user = db.query(Users).filter(Users.user_code == candidate_code).first()
        profile = db.query(UserProfiles).filter(UserProfiles.user_code == candidate_code).first()
        
        if not user or not profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="후보자 프로필을 찾을 수 없습니다."
            )
        
        # 나이 계산 (Users.birthdate에서)
        age = get_age_from_birthdate(user.birthdate) if user.birthdate else None
        
        # 지역 표시명 변환
        location_display = get_location_display_name_by_code(db, profile.location) if profile.location else None
        
        return MatchedProfileResponse(
            success=True,
            matched_user={
                "user_code": user.user_code,
                "name": user.name,
                "age": age,
                "gender": getattr(user, 'gender', None),
                "location": location_display,
                "has_profile_image": bool(profile.profile_photo_url),
                "profile_image_url": profile.profile_photo_url
            },
            message="후보자 프로필을 성공적으로 조회했습니다."
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Candidate profile error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"후보자 프로필 조회 중 오류가 발생했습니다: {str(e)}"
        )

@router.get("/requester-profile/{matching_id}", response_model=MatchedProfileResponse)
async def get_requester_profile(
    matching_id: str,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    피요청자(후보자)가 요청자 프로필 조회
    - 매칭 진행 중, 완료, 종료 등 모든 상태에서 조회 가능
    - 후보자만 접근 가능
    """
    try:
        # 매칭 세션 확인
        redis_client = await enhanced_matching_service.get_redis()
        session_key = f"enhanced_matching_session:{matching_id}"
        session_data_str = await redis_client.get(session_key)
        
        if not session_data_str:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="매칭 세션을 찾을 수 없습니다."
            )
        
        import json
        session_data = json.loads(session_data_str)
        
        # 모든 상태에서 조회 가능 (상태 제한 제거)
        # pending, candidate_accepted, waiting_place_selection, waiting_final_selection, completed 등 모든 상태에서 조회 가능
        
        # 후보자만 접근 가능 (현재 사용자가 후보자 목록에 있는지 확인)
        if current_user.user_code not in session_data["candidate_codes"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="요청자 프로필을 조회할 권한이 없습니다."
            )
        
        # 요청자 프로필 조회
        from app.models.users import Users
        from app.models.user_profiles import UserProfiles
        from app.crud.mypage import get_location_display_name_by_code, get_age_from_birthdate
        
        requester_code = session_data["requester_code"]
        user = db.query(Users).filter(Users.user_code == requester_code).first()
        profile = db.query(UserProfiles).filter(UserProfiles.user_code == requester_code).first()
        
        if not user or not profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="요청자 프로필을 찾을 수 없습니다."
            )
        
        # 나이 계산 (Users.birthdate에서)
        age = get_age_from_birthdate(user.birthdate) if user.birthdate else None
        
        # 지역 표시명 변환
        location_display = get_location_display_name_by_code(db, profile.location) if profile.location else None
        
        return MatchedProfileResponse(
            success=True,
            matched_user={
                "user_code": user.user_code,
                "name": user.name,
                "age": age,
                "gender": getattr(user, 'gender', None),
                "location": location_display,
                "has_profile_image": bool(profile.profile_photo_url),
                "profile_image_url": profile.profile_photo_url
            },
            message="요청자 프로필을 성공적으로 조회했습니다."
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Requester profile error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"요청자 프로필 조회 중 오류가 발생했습니다: {str(e)}"
        )

# 새로운 기능들 추가

@router.post("/propose-places", response_model=PlaceProposalResponse)
async def propose_meeting_places(
    request: PlaceProposalRequest,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    만남 장소 제안
    - 매칭이 성사된 상태에서만 가능
    - 매칭된 상대방만 장소를 제안할 수 있음
    - 최대 4개의 장소를 제안할 수 있음
    - 날짜와 시간을 구조화된 형태로 받음
    """
    try:
        # 스키마에서 dict로 변환
        places_data = [place.dict() for place in request.places]
        available_dates_data = [date.dict() for date in request.available_dates]
        
        result = await enhanced_matching_service.propose_meeting_places(
            matching_id=request.matching_id,
            user_code=current_user.user_code,
            places=places_data,
            available_dates=available_dates_data,
            db=db
        )
        
        if not result["success"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=result["error"]
            )
        
        return PlaceProposalResponse(
            success=True,
            message=result["message"],
            places_count=result["places_count"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Place proposal error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"장소 제안 중 오류가 발생했습니다: {str(e)}"
        )

@router.get("/meeting-places/{matching_id}")
async def get_meeting_places(
    matching_id: str,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    제안된 만남 장소들 조회
    - 매칭과 관련된 사용자만 접근 가능
    - 제안된 장소들과 가능한 날짜들을 반환
    """
    try:
        # 매칭 세션 확인
        redis_client = await enhanced_matching_service.get_redis()
        session_key = f"enhanced_matching_session:{matching_id}"
        session_data_str = await redis_client.get(session_key)
        
        if not session_data_str:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="매칭 세션을 찾을 수 없습니다."
            )
        
        import json
        session_data = json.loads(session_data_str)
        
        # 사용자가 해당 매칭과 관련이 있는지 확인
        if (current_user.user_code != session_data["requester_code"] and 
            current_user.user_code != session_data["matched_user_code"]):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="해당 매칭에 접근할 권한이 없습니다."
            )
        
        # 장소 정보 조회
        from app.models.matching_meeting_places import MatchingMeetingPlaces
        places = db.query(MatchingMeetingPlaces).filter(
            MatchingMeetingPlaces.matching_id == matching_id
        ).all()
        
        # 장소 정보를 스키마 형식으로 변환
        place_info_list = []
        available_dates_list = []
        
        for place in places:
            place_info_list.append({
                "place_id": place.place_id,
                "place_name": place.place_name,
                "place_address": place.place_address,
                "place_type": place.place_type,
                "place_id_naver": place.place_id_naver,
                "place_phone": place.place_phone,
                "place_url": place.place_url,
                "latitude": place.latitude,
                "longitude": place.longitude,
                "status": place.status,
                "final_date": place.final_date,
                "final_time": place.final_time
            })
            
            # 첫 번째 장소의 available_dates 정보를 사용 (모든 장소가 동일한 일정을 가짐)
            if place.selected_dates and not available_dates_list:
                available_dates_list = place.selected_dates
        
        return {
            "success": True,
            "places": place_info_list,
            "available_dates": available_dates_list,
            "message": "만남 장소 정보를 성공적으로 조회했습니다."
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Meeting places error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"만남 장소 조회 중 오류가 발생했습니다: {str(e)}"
        )

@router.post("/complete")
async def complete_matching(
    request: dict,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    매칭 완료
    - 요청자만 매칭을 완료할 수 있음
    - 최종 장소와 일정을 선택하거나 조율 메시지를 남김
    - 요청자의 하트가 차감됨
    """
    try:
        result = await enhanced_matching_service.complete_matching(
            matching_id=request["matching_id"],
            requester_code=current_user.user_code,
            final_place_id=request.get("final_place_id"),
            final_date=request.get("final_date"),
            final_time=request.get("final_time"),
            coordination_message=request.get("coordination_message"),
            db=db
        )
        
        if not result["success"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=result["error"]
            )
        
        return {
            "success": True,
            "message": result["message"]
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Matching completion error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 완료 중 오류가 발생했습니다: {str(e)}"
        )

@router.post("/naver-places")
async def search_naver_places(
    request: "NaverPlaceSearchRequest",
    current_user = Depends(get_current_user)
):
    """
    개선된 네이버 지도 API를 사용하여 장소를 검색 (POST 방식)
    - 지역 + 카테고리 검색 지원
    - 시니어 친화적인 장소들을 검색
    - 매칭을 위한 장소 추천에 사용
    - 에러 처리 강화 및 fallback 지원
    """
    try:
        from app.services.enhanced_naver_map_service import enhanced_naver_map_service
        
        logger.info(f"🔍 API: 네이버 지도 검색 요청 (POST) - {request.query} in {request.location}")
        
        # 새로운 서비스 직접 사용
        places = await enhanced_naver_map_service.search_places(
            query=request.query,
            location=request.location,
            limit=request.limit or 5  # 요청에서 limit 받아오기
        )
        
        logger.info(f"✅ API: 장소 검색 완료 - {len(places)}개 장소 발견")
        
        return {
            "success": True,
            "places": places,
            "message": "장소 검색이 완료되었습니다.",
            "search_info": {
                "query": request.query,
                "location": request.location,
                "total_results": len(places),
                "api_status": "enhanced_service"
            }
        }
        
    except Exception as e:
        logger.error(f"❌ API: 네이버 지도 검색 오류: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"장소 검색 중 오류가 발생했습니다: {str(e)}"
        )

# 기존 테스트 API들...



@router.get("/test/get-matching-id/{user_code}")
async def get_matching_id_by_user_code(
    user_code: str,
    current_user = Depends(get_current_user)
):
    """사용자 코드로 활성 매칭 ID 조회 (테스트용)"""
    try:
        redis_client = await enhanced_matching_service.get_redis()
        
        # 모든 매칭 세션 키 조회
        session_keys = await redis_client.keys("enhanced_matching_session:*")
        
        active_sessions = []
        for session_key in session_keys:
            session_data_str = await redis_client.get(session_key)
            if session_data_str:
                import json
                session_data = json.loads(session_data_str)
                
                # 사용자가 요청자이거나 후보자인 세션 찾기
                if (session_data["requester_code"] == user_code or 
                    user_code in session_data["candidate_codes"]):
                    active_sessions.append({
                        "matching_id": session_data["matching_id"],
                        "created_at": session_data["created_at"],
                        "expires_at": session_data["expires_at"],
                        "status": session_data["status"],
                        "role": "requester" if session_data["requester_code"] == user_code else "candidate"
                    })
        
        if not active_sessions:
            return {
                "success": False,
                "message": f"사용자 {user_code}의 활성 매칭 세션을 찾을 수 없습니다.",
                "user_code": user_code
            }
        
        # 가장 최근 세션 반환
        latest_session = max(active_sessions, key=lambda x: x["created_at"])
        
        return {
            "success": True,
            "matching_id": latest_session["matching_id"],
            "session_info": latest_session,
            "total_active_sessions": len(active_sessions),
            "user_code": user_code
        }
        
    except Exception as e:
        logger.error(f"Get matching ID error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 ID 조회 중 오류가 발생했습니다: {str(e)}"
        )

@router.post("/test/reset-matching-data/{user_code}")
async def reset_matching_data(
    user_code: str,
    current_user = Depends(get_current_user)
):
    """사용자의 매칭 데이터 완전 초기화 (테스트용)"""
    try:
        redis_client = await enhanced_matching_service.get_redis()
        
        # 1. Redis 세션 삭제
        session_keys = await redis_client.keys("enhanced_matching_session:*")
        deleted_sessions = 0
        
        for session_key in session_keys:
            session_data_str = await redis_client.get(session_key)
            if session_data_str:
                import json
                session_data = json.loads(session_data_str)
                
                if (session_data["requester_code"] == user_code or 
                    user_code in session_data["candidate_codes"]):
                    await redis_client.delete(session_key)
                    deleted_sessions += 1
        
        # 2. 제외 사용자 목록 삭제
        excluded_key = f"excluded_users:{user_code}"
        excluded_deleted = await redis_client.delete(excluded_key)
        
        # 3. 응답 데이터 삭제
        response_keys = await redis_client.keys(f"user_response:*:{user_code}")
        deleted_responses = 0
        
        for response_key in response_keys:
            await redis_client.delete(response_key)
            deleted_responses += 1
        
        # 4. DB 결정 데이터 삭제
        from app.models.user_decision import UserDecision
        from app.database import SessionLocal
        
        db = SessionLocal()
        try:
            deleted_decisions = db.query(UserDecision).filter(
                UserDecision.user_code == user_code
            ).delete()
            db.commit()
        finally:
            db.close()
        
        return {
            "success": True,
            "message": f"사용자 {user_code}의 매칭 데이터가 완전히 초기화되었습니다.",
            "deleted_data": {
                "redis_sessions": deleted_sessions,
                "redis_excluded_list": bool(excluded_deleted),
                "redis_responses": deleted_responses,
                "db_decisions": deleted_decisions
            },
            "user_code": user_code
        }
        
    except Exception as e:
        logger.error(f"Reset matching data error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 데이터 초기화 중 오류가 발생했습니다: {str(e)}"
        )

@router.post("/test/complete-reset-matching-data/{user_code}")
async def complete_reset_matching_data(
    user_code: str,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """사용자의 매칭 데이터 완전 초기화 (Redis + RDB 모두)"""
    try:
        # 1. Redis 초기화
        redis_client = await enhanced_matching_service.get_redis()
        
        # Redis 세션 삭제
        session_keys = await redis_client.keys("enhanced_matching_session:*")
        deleted_redis_sessions = 0
        
        for session_key in session_keys:
            session_data_str = await redis_client.get(session_key)
            if session_data_str:
                import json
                session_data = json.loads(session_data_str)
                
                if (session_data["requester_code"] == user_code or 
                    user_code in session_data["candidate_codes"]):
                    await redis_client.delete(session_key)
                    deleted_redis_sessions += 1
        
        # 제외 사용자 목록 삭제
        excluded_key = f"excluded_users:{user_code}"
        excluded_deleted = await redis_client.delete(excluded_key)
        
        # 2. RDB 초기화
        from app.models.matching_sessions import MatchingSessions
        from app.models.matching_meeting_places import MatchingMeetingPlaces
        from app.models.matching_history import MatchingHistory
        
        # 외래키 제약조건을 고려한 삭제 순서
        # 1. 매칭 만남 장소 먼저 삭제
        matching_ids_to_delete = [
            session.matching_id for session in db.query(MatchingSessions).filter(
                or_(
                    MatchingSessions.requester_code == user_code,
                    MatchingSessions.matched_user_code == user_code
                )
            ).all()
        ]
        
        deleted_places = 0
        if matching_ids_to_delete:
            deleted_places = db.query(MatchingMeetingPlaces).filter(
                MatchingMeetingPlaces.matching_id.in_(matching_ids_to_delete)
            ).delete()
        
        # 2. 매칭 히스토리 삭제
        deleted_history = db.query(MatchingHistory).filter(
            or_(
                MatchingHistory.user_code == user_code,
                MatchingHistory.other_user_code == user_code
            )
        ).delete()
        
        # 3. 매칭 세션 삭제 (마지막에 삭제)
        deleted_sessions = db.query(MatchingSessions).filter(
            or_(
                MatchingSessions.requester_code == user_code,
                MatchingSessions.matched_user_code == user_code
            )
        ).delete()
        
        db.commit()
        
        return {
            "success": True,
            "message": f"사용자 {user_code}의 매칭 데이터가 Redis와 RDB에서 완전히 초기화되었습니다.",
            "deleted_data": {
                "redis_sessions": deleted_redis_sessions,
                "redis_excluded_list": bool(excluded_deleted),
                "db_places": deleted_places,
                "db_history": deleted_history,
                "db_sessions": deleted_sessions
            },
            "user_code": user_code
        }
        
    except Exception as e:
        logger.error(f"Complete reset matching data error: {str(e)}")
        if db:
            db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"완전 초기화 중 오류가 발생했습니다: {str(e)}"
        ) 