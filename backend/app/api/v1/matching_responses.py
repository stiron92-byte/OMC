from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional
from pydantic import BaseModel, Field
from app.database import get_db
from app.services.auth_service import get_current_user
from app.models.users import Users
from app.services.matching_response_service import matching_response_service
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/matching-responses", tags=["matching-responses"])

class MatchingResponseRequest(BaseModel):
    matching_id: str = Field(..., description="매칭 ID")
    response: str = Field(..., description="응답 (accept 또는 reject)")

class MatchingResponseResponse(BaseModel):
    success: bool = Field(..., description="응답 성공 여부")
    message: str = Field(..., description="응답 메시지")
    response: Optional[str] = Field(None, description="응답 값")

class MatchingSessionStatusResponse(BaseModel):
    matching_id: str = Field(..., description="매칭 ID")
    status: str = Field(..., description="세션 상태")
    user_codes: list = Field(..., description="참여 사용자 코드 목록")
    responses: dict = Field(..., description="응답 기록")
    created_at: str = Field(..., description="생성 시간")
    expires_at: str = Field(..., description="만료 시간")

@router.post("/respond", response_model=MatchingResponseResponse, summary="매칭 응답 (수락/거절)")
async def respond_to_matching(
    request: MatchingResponseRequest,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """매칭에 대한 응답을 기록합니다 (수락 또는 거절)."""
    try:
        if request.response not in ["accept", "reject"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Response must be either 'accept' or 'reject'"
            )

        result = await matching_response_service.record_user_response(
            request.matching_id,
            current_user.user_code,
            request.response,
            db
        )

        if result["success"]:
            return MatchingResponseResponse(
                success=True,
                message="응답이 성공적으로 기록되었습니다.",
                response=result["response"]
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=result["error"]
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error recording matching response: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="응답 기록 중 오류가 발생했습니다."
        )

@router.get("/session/{matching_id}", response_model=MatchingSessionStatusResponse, summary="매칭 세션 상태 조회")
async def get_matching_session_status(
    matching_id: str,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """매칭 세션의 현재 상태를 조회합니다."""
    try:
        session_data = await matching_response_service.get_session_status(matching_id)
        
        if not session_data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="매칭 세션을 찾을 수 없습니다."
            )

        # 사용자가 해당 세션에 참여하고 있는지 확인
        if current_user.user_code not in session_data["user_codes"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="해당 매칭 세션에 접근할 권한이 없습니다."
            )

        return MatchingSessionStatusResponse(
            matching_id=session_data["matching_id"],
            status=session_data["status"],
            user_codes=session_data["user_codes"],
            responses=session_data["responses"],
            created_at=session_data["created_at"],
            expires_at=session_data["expires_at"]
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting matching session status: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="세션 상태 조회 중 오류가 발생했습니다."
        )

@router.get("/my-response/{matching_id}", summary="내 응답 조회")
async def get_my_response(
    matching_id: str,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """특정 매칭에 대한 내 응답을 조회합니다."""
    try:
        response = await matching_response_service.get_user_response(
            matching_id, 
            current_user.user_code
        )
        
        if response is None:
            return {"response": None, "message": "아직 응답하지 않았습니다."}
        
        return {"response": response, "message": "응답을 찾았습니다."}

    except Exception as e:
        logger.error(f"Error getting user response: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="응답 조회 중 오류가 발생했습니다."
        )

@router.post("/create-session", summary="매칭 세션 생성 (관리자용)")
async def create_matching_session(
    matching_id: str,
    user_codes: list,
    matching_data: dict,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """매칭 세션을 생성합니다 (관리자 또는 시스템용)."""
    try:
        # 관리자 권한 확인 (필요시)
        if current_user.role != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="관리자 권한이 필요합니다."
            )

        session_data = await matching_response_service.create_matching_session(
            matching_id,
            user_codes,
            matching_data
        )

        return {
            "success": True,
            "message": "매칭 세션이 성공적으로 생성되었습니다.",
            "session_data": session_data
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating matching session: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="세션 생성 중 오류가 발생했습니다."
        )

@router.get("/timeout-check", summary="타임아웃 체크 (관리자용)")
async def check_timeouts(
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """타임아웃된 세션을 확인하고 처리합니다 (관리자용)."""
    try:
        # 관리자 권한 확인
        if current_user.role != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="관리자 권한이 필요합니다."
            )

        timeout_sessions = await matching_response_service.check_and_process_timeouts(db)
        
        return {
            "success": True,
            "message": f"{len(timeout_sessions)}개의 타임아웃 세션이 처리되었습니다.",
            "timeout_sessions": timeout_sessions
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error checking timeouts: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="타임아웃 체크 중 오류가 발생했습니다."
        ) 