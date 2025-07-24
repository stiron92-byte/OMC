"""
랜덤전화 API v1
- 실시간 랜덤 매칭
- 통화 상태 관리
- 통화 기록 조회
"""
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from datetime import datetime, timedelta
import uuid
import logging

from app.database import get_db
from app.services.auth_service import get_current_user
from app.schemas.random_calls import (
    RandomCalls, RandomCallsCreate, RandomCallsUpdate, 
    RandomMatchingRequest, RandomMatchingResponse, CallStatusUpdate,
    CallStatusEnum, NextActionEnum
)
from app.crud import random_calls as crud
from app.models.random_calls import CallStatus, NextAction
from app.services.matching_service import MatchingService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/random-calls", tags=["Random Calls"])


@router.post("/start-matching", response_model=RandomMatchingResponse)
async def start_random_matching(
    request: RandomMatchingRequest,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    실시간 랜덤 매칭 시작
    - 대기열에 참가
    - 매칭 대기
    - 매칭 성공 시 통화 세션 생성
    """
    try:
        logger.info(f"Random matching request from user: {current_user.user_code}")
        
        # 사용자가 이미 활성 통화 중인지 확인
        active_calls = crud.get_active_calls_by_user(db, current_user.user_code)
        if active_calls:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="이미 진행 중인 통화가 있습니다."
            )
        
        # 매칭 서비스 초기화
        matching_service = MatchingService(db)
        
        # 사용자 정보 구성
        from datetime import datetime
        age = datetime.now().year - current_user.birthdate.year
        if datetime.now().month < current_user.birthdate.month or (
            datetime.now().month == current_user.birthdate.month and 
            datetime.now().day < current_user.birthdate.day
        ):
            age -= 1
        
        profile = current_user.profile
        user_data = {
            "name": current_user.name,
            "age": age,
            "gender": current_user.gender,
            "location": profile.location if profile else None,
            "avatar": profile.profile_photo_url if profile else None
        }
        
        # 대기열에 추가
        await matching_service.add_user_to_queue(current_user.user_code, user_data)
        
        # 즉시 매칭 시도
        matched_pairs = await matching_service.match_users(db)
        
        if matched_pairs:
            # 매칭 성공 - 현재 사용자가 포함된 매칭 찾기
            user_match = None
            for pair in matched_pairs:
                if (pair["user1"]["user_code"] == current_user.user_code or 
                    pair["user2"]["user_code"] == current_user.user_code):
                    user_match = pair
                    break
            
            if user_match:
                # 랜덤 통화 레코드 생성
                call_id = f"RC_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:8]}"
                
                random_call = RandomCallsCreate(
                    call_id=call_id,
                    user1_code=user_match["user1"]["user_code"],
                    user2_code=user_match["user2"]["user_code"],
                    scheduled_time=datetime.utcnow(),
                    call_status=CallStatusEnum.SCHEDULED
                )
                
                db_call = crud.create_random_call(db, random_call)
                
                # 상대방 정보
                partner_info = user_match["user2"] if user_match["user1"]["user_code"] == current_user.user_code else user_match["user1"]
                
                return RandomMatchingResponse(
                    success=True,
                    message="매칭이 성공했습니다!",
                    call_id=call_id,
                    partner_info=partner_info,
                    estimated_wait_time=0
                )
        
        # 매칭 실패 - 대기 상태
        waiting_users = await matching_service.get_waiting_users()
        estimated_wait = max(1, (len(waiting_users) // 2) * 2)  # 대략적인 대기 시간 (분)
        
        return RandomMatchingResponse(
            success=True,
            message=f"매칭 대기 중입니다. 예상 대기 시간: {estimated_wait}분",
            call_id=None,
            partner_info=None,
            estimated_wait_time=estimated_wait
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Random matching error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 시작 중 오류가 발생했습니다: {str(e)}"
        )


@router.post("/cancel-matching")
async def cancel_random_matching(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    랜덤 매칭 취소
    - 대기열에서 제거
    """
    try:
        matching_service = MatchingService(db)
        await matching_service.remove_user_from_queue(current_user.user_code)
        
        return {
            "success": True,
            "message": "매칭이 취소되었습니다."
        }
        
    except Exception as e:
        logger.error(f"Cancel matching error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 취소 중 오류가 발생했습니다: {str(e)}"
        )


@router.post("/update-status", response_model=RandomCalls)
async def update_call_status(
    request: CallStatusUpdate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    통화 상태 업데이트
    - 통화 시작/종료
    - 상태 변경
    """
    try:
        # 통화 권한 확인
        call = crud.get_random_call(db, request.call_id)
        if not call:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="통화를 찾을 수 없습니다."
            )
        
        if call.user1_code != current_user.user_code and call.user2_code != current_user.user_code:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="이 통화에 대한 권한이 없습니다."
            )
        
        # 상태 업데이트
        updated_call = crud.update_call_status(
            db, 
            request.call_id, 
            CallStatus(request.status.value),
            request.ended_by_user_id
        )
        
        if not updated_call:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="통화 상태 업데이트에 실패했습니다."
            )
        
        return updated_call
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Update call status error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"상태 업데이트 중 오류가 발생했습니다: {str(e)}"
        )


@router.get("/my-calls", response_model=List[RandomCalls])
async def get_my_calls(
    skip: int = 0,
    limit: int = 20,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    내 통화 기록 조회
    """
    try:
        calls = crud.get_random_calls_by_user_code(db, current_user.user_code, skip, limit)
        return calls
        
    except Exception as e:
        logger.error(f"Get my calls error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"통화 기록 조회 중 오류가 발생했습니다: {str(e)}"
        )


@router.get("/call/{call_id}", response_model=RandomCalls)
async def get_call_details(
    call_id: str,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    특정 통화 상세 정보 조회
    """
    try:
        call = crud.get_random_call(db, call_id)
        if not call:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="통화를 찾을 수 없습니다."
            )
        
        # 권한 확인
        if call.user1_code != current_user.user_code and call.user2_code != current_user.user_code:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="이 통화에 대한 권한이 없습니다."
            )
        
        return call
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Get call details error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"통화 정보 조회 중 오류가 발생했습니다: {str(e)}"
        )


@router.get("/queue-status")
async def get_queue_status(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    현재 대기열 상태 조회
    """
    try:
        matching_service = MatchingService(db)
        waiting_users = await matching_service.get_waiting_users()
        
        # 성별별 대기자 수
        gender_stats = {"male": 0, "female": 0}
        for user in waiting_users:
            gender = user.get("gender", "unknown")
            if gender in gender_stats:
                gender_stats[gender] += 1
        
        return {
            "total_waiting": len(waiting_users),
            "gender_distribution": gender_stats,
            "estimated_wait_minutes": max(1, len(waiting_users) // 2),
            "user_in_queue": any(user.get("user_code") == current_user.user_code for user in waiting_users)
        }
        
    except Exception as e:
        logger.error(f"Get queue status error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"대기열 상태 조회 중 오류가 발생했습니다: {str(e)}"
        ) 