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
import logging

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

@router.get("/session/{matching_id}", response_model=SessionStatusResponse)
async def get_enhanced_session_status(
    matching_id: str,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    향상된 매칭 세션 상태 조회
    - 후보자별 응답 현황
    - 수락자 대기열 상태
    - 현재 라운드 정보
    - 만료 시간 정보
    """
    try:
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
        
        # 권한 체크: 요청자 또는 후보자만 조회 가능
        if (current_user.user_code != session_data["requester_code"] and 
            current_user.user_code not in session_data["candidate_codes"]):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="이 매칭 세션에 접근할 권한이 없습니다."
            )
        
        # 응답 현황 계산
        total_candidates = len(session_data["candidate_codes"])
        responded_count = len(session_data["candidate_responses"])
        accepted_count = len(session_data["accepted_queue"])
        
        return SessionStatusResponse(
            matching_id=matching_id,
            status=session_data["status"],
            round=session_data["round"],
            total_candidates=total_candidates,
            responded_count=responded_count,
            accepted_count=accepted_count,
            current_match_candidate=session_data.get("current_match_candidate"),
            created_at=session_data["created_at"],
            expires_at=session_data["expires_at"],
            candidate_responses=session_data["candidate_responses"],
            accepted_queue=session_data["accepted_queue"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Session status error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"세션 상태 조회 중 오류가 발생했습니다: {str(e)}"
        )

@router.get("/my-excluded-users")
async def get_my_excluded_users(
    current_user = Depends(get_current_user)
):
    """
    내가 제외한 사용자 목록 조회
    - 이전 매칭에서 선정된 후보들
    - 30일간 보관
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
    매칭 성사 시 상대방 프로필 정보 조회
    - 매칭이 성사된 경우에만 사용 가능
    - 요청자 또는 매칭된 후보자만 조회 가능
    """
    try:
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
        
        # 매칭이 성사되지 않은 경우
        if session_data["status"] != "completed":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="매칭이 아직 성사되지 않았습니다."
            )
        
        # 권한 체크: 요청자 또는 매칭된 후보자만 조회 가능
        requester_code = session_data["requester_code"]
        matched_candidate_code = session_data["matched_candidate"]
        
        if current_user.user_code not in [requester_code, matched_candidate_code]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="이 매칭에 접근할 권한이 없습니다."
            )
        
        # 상대방의 user_code 결정
        partner_code = matched_candidate_code if current_user.user_code == requester_code else requester_code
        
        # 상대방 프로필 정보 조회
        from app.crud.user_profiles import get_user_profile_with_display_names
        partner_profile = get_user_profile_with_display_names(db, partner_code)
        
        if not partner_profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="상대방 프로필 정보를 찾을 수 없습니다."
            )
        
        return {
            "success": True,
            "matching_id": matching_id,
            "partner_profile": partner_profile,
            "matched_at": session_data.get("completed_at")
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Get matched profile error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"상대방 프로필 조회 중 오류가 발생했습니다: {str(e)}"
        )

@router.post("/admin/check-timeouts")
async def admin_check_timeouts(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    관리자용: 타임아웃 세션 수동 체크 및 처리
    """
    try:
        # TODO: 관리자 권한 체크 추가
        await enhanced_matching_service.check_timeouts(db)
        
        return {
            "success": True,
            "message": "타임아웃 체크가 완료되었습니다."
        }
        
    except Exception as e:
        logger.error(f"Admin timeout check error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"타임아웃 체크 중 오류가 발생했습니다: {str(e)}"
        )

@router.delete("/admin/clear-excluded/{user_code}")
async def admin_clear_excluded_users(
    user_code: str,
    current_user = Depends(get_current_user)
):
    """
    관리자용: 특정 사용자의 제외 목록 초기화
    """
    try:
        # TODO: 관리자 권한 체크 추가
        redis_client = await enhanced_matching_service.get_redis()
        excluded_key = f"excluded_users:{user_code}"
        await redis_client.delete(excluded_key)
        
        return {
            "success": True,
            "message": f"사용자 {user_code}의 제외 목록이 초기화되었습니다."
        }
        
    except Exception as e:
        logger.error(f"Admin clear excluded error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"제외 목록 초기화 중 오류가 발생했습니다: {str(e)}"
        ) 

# ============================================================================
# 테스트용 API 엔드포인트
# ============================================================================

@router.get("/test/get-matching-id/{user_code}")
async def get_matching_id_by_user_code(
    user_code: str,
    current_user = Depends(get_current_user)
):
    """
    테스트용: user_code로 현재 활성 매칭 ID 조회
    - 해당 사용자가 요청자이거나 후보자인 활성 세션 찾기
    - 가장 최근에 생성된 세션 반환
    """
    try:
        redis_client = await enhanced_matching_service.get_redis()
        
        # 모든 매칭 세션 조회
        session_keys = await redis_client.keys(f"enhanced_matching_session:*")
        matching_sessions = []
        
        for session_key in session_keys:
            session_data_str = await redis_client.get(session_key)
            if session_data_str:
                import json
                session_data = json.loads(session_data_str)
                
                # 사용자가 요청자이거나 후보자인지 확인
                if (session_data.get("requester_code") == user_code or 
                    user_code in session_data.get("candidate_codes", [])):
                    
                    # 세션이 만료되지 않았는지 확인
                    from datetime import datetime
                    expires_at = datetime.fromisoformat(session_data["expires_at"])
                    if datetime.now() < expires_at:
                        matching_sessions.append({
                            "matching_id": session_data["matching_id"],
                            "created_at": session_data["created_at"],
                            "expires_at": session_data["expires_at"],
                            "status": session_data["status"],
                            "role": "requester" if session_data.get("requester_code") == user_code else "candidate"
                        })
        
        if not matching_sessions:
            return {
                "success": False,
                "message": f"사용자 {user_code}의 활성 매칭 세션을 찾을 수 없습니다.",
                "user_code": user_code
            }
        
        # 가장 최근에 생성된 세션 반환
        latest_session = max(matching_sessions, key=lambda x: x["created_at"])
        
        return {
            "success": True,
            "matching_id": latest_session["matching_id"],
            "session_info": latest_session,
            "total_active_sessions": len(matching_sessions),
            "user_code": user_code
        }
        
    except Exception as e:
        logger.error(f"Get matching ID by user code error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 ID 조회 중 오류가 발생했습니다: {str(e)}"
        )

@router.post("/test/reset-matching-data/{user_code}")
async def reset_matching_data_by_user_code(
    user_code: str,
    current_user = Depends(get_current_user)
):
    """
    테스트용: 특정 user_code의 매칭 데이터 완전 초기화
    - 해당 사용자의 모든 매칭 세션 삭제
    - 제외 사용자 목록 초기화
    - Redis에서 관련 데이터 모두 삭제
    """
    try:
        redis_client = await enhanced_matching_service.get_redis()
        
        # 1. 해당 사용자의 모든 매칭 세션 찾기 및 삭제
        session_keys = await redis_client.keys(f"enhanced_matching_session:*")
        deleted_sessions = 0
        
        for session_key in session_keys:
            session_data_str = await redis_client.get(session_key)
            if session_data_str:
                import json
                session_data = json.loads(session_data_str)
                
                # 해당 사용자가 요청자이거나 후보자인 세션 삭제
                if (session_data.get("requester_code") == user_code or 
                    user_code in session_data.get("candidate_codes", [])):
                    await redis_client.delete(session_key)
                    deleted_sessions += 1
        
        # 2. 제외 사용자 목록 삭제
        excluded_key = f"excluded_users:{user_code}"
        excluded_deleted = await redis_client.delete(excluded_key)
        
        # 3. 개별 응답 데이터 삭제 (해당 사용자가 관련된 모든 세션)
        response_keys = await redis_client.keys(f"user_response:*:{user_code}")
        deleted_responses = 0
        for response_key in response_keys:
            await redis_client.delete(response_key)
            deleted_responses += 1
        
        # 4. DB에서 해당 사용자의 매칭 관련 데이터 삭제
        from app.models.user_decision import UserDecision
        db = next(get_db())
        try:
            # user_decision 테이블에서 해당 사용자 관련 데이터 삭제
            deleted_decisions = db.query(UserDecision).filter(
                (UserDecision.user_code == user_code) |
                (UserDecision.matched_user_code.like(f"%{user_code}%"))
            ).delete()
            db.commit()
        except Exception as db_error:
            logger.warning(f"DB cleanup failed: {str(db_error)}")
            db.rollback()
            deleted_decisions = 0
        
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
        logger.error(f"Reset matching data by user code error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 데이터 초기화 중 오류가 발생했습니다: {str(e)}"
        ) 