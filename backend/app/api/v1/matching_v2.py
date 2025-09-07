"""
새로운 매칭 시스템 API v2
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import logging

from app.database import get_db
from app.services.auth_service import get_current_user
from app.services.matching_v2_service import matching_v2_service
from app.schemas.matching_v2 import (
    MatchingStartRequest,
    MatchingStartResponse,
    MatchingResponseRequest,
    MatchingResponseResponse,
    MatchingStatusResponse,
    MatchedUserResponse,
    PlaceProposalRequest,
    PlaceProposalResponse,
    PlaceInfoResponse,
    PlaceSelectionRequest,
    PlaceSelectionResponse,
    MatchingCompleteRequest,
    MatchingCompleteResponse,
    UserMatchingListResponse,
    ErrorResponse
)
from app.schemas.enhanced_matching import NaverPlaceSearchRequest
from app.models.users import Users

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/matching-v2", tags=["Matching V2"])

@router.post("/start", response_model=MatchingStartResponse, summary="매칭 시작")
async def start_matching(
    request: MatchingStartRequest,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    새로운 매칭 시스템으로 매칭을 시작합니다.
    
    - 5명의 후보자를 선정합니다.
    - 후보자들에게 푸시 알림을 발송합니다.
    - 매칭 세션을 생성합니다.
    """
    try:
        result = await matching_v2_service.start_matching(
            db=db,
            requester_code=current_user.user_code,
            max_candidates=request.max_candidates,
            min_score=request.min_score
        )
        
        if not result["success"]:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=result["error"]
            )
        
        return MatchingStartResponse(
            success=True,
            matching_id=result["matching_id"],
            candidates_count=result["candidates_count"],
            message=result["message"],
            expires_in_hours=result["expires_in_hours"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"매칭 시작 중 오류: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 시작 중 서버 오류가 발생했습니다: {str(e)}"
        )

@router.post("/respond", response_model=MatchingResponseResponse, summary="매칭 응답")
async def respond_to_matching(
    request: MatchingResponseRequest,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    매칭 요청에 대한 응답을 처리합니다.
    
    - 후보자가 매칭을 수락하거나 거절합니다.
    - 수락 시 매칭이 성사됩니다.
    - 거절 시 다른 후보자들의 응답을 확인합니다.
    """
    try:
        result = await matching_v2_service.respond_to_matching(
            db=db,
            matching_id=request.matching_id,
            candidate_code=current_user.user_code,
            response=request.response,
            rejection_reason=request.rejection_reason
        )
        
        if not result["success"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=result["error"]
            )
        
        return MatchingResponseResponse(
            success=True,
            message=result["message"],
            next_status=result.get("next_status")
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"매칭 응답 처리 중 오류: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 응답 처리 중 서버 오류가 발생했습니다: {str(e)}"
        )

@router.get("/status/{matching_id}", response_model=MatchingStatusResponse, summary="매칭 상태 조회")
async def get_matching_status(
    matching_id: str,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    매칭 상태를 조회합니다.
    
    - 매칭 ID로 해당 매칭의 현재 상태를 확인합니다.
    - 요청자, 후보자, 매칭된 상대방만 접근 가능합니다.
    """
    try:
        result = await matching_v2_service.get_matching_status(
            db=db,
            matching_id=matching_id,
            user_code=current_user.user_code
        )
        
        if not result["success"]:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=result["error"]
            )
        
        return MatchingStatusResponse(
            success=True,
            matching_id=result["matching_id"],
            status=result["status"],
            requester_code=result["requester_code"],
            matched_user_code=result["matched_user_code"],
            candidates=result["candidates"],
            expires_at=result["expires_at"],
            created_at=result["created_at"],
            updated_at=result["updated_at"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"매칭 상태 조회 중 오류: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 상태 조회 중 서버 오류가 발생했습니다: {str(e)}"
        )

@router.get("/matched-user/{matching_id}", response_model=MatchedUserResponse, summary="매칭된 상대방 프로필 조회")
async def get_matched_user_profile(
    matching_id: str,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    매칭된 상대방의 프로필을 조회합니다.
    
    - 매칭이 성사된 상태에서만 조회 가능합니다.
    - 요청자와 매칭된 상대방만 접근 가능합니다.
    """
    try:
        result = await matching_v2_service.get_matched_user_profile(
            db=db,
            matching_id=matching_id,
            user_code=current_user.user_code
        )
        
        if not result["success"]:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=result["error"]
            )
        
        return MatchedUserResponse(
            success=True,
            matched_user=result["matched_user"],
            message=result["message"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"매칭된 상대방 프로필 조회 중 오류: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭된 상대방 프로필 조회 중 서버 오류가 발생했습니다: {str(e)}"
        )

@router.post("/propose-places", response_model=PlaceProposalResponse, summary="만남 장소 제안")
async def propose_meeting_places(
    request: PlaceProposalRequest,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    만남 장소를 제안합니다.
    
    - 매칭이 성사된 상태에서만 가능합니다.
    - 매칭된 상대방만 장소를 제안할 수 있습니다.
    - 최대 4개의 장소를 제안할 수 있습니다.
    """
    try:
        result = await matching_v2_service.propose_meeting_places(
            db=db,
            matching_id=request.matching_id,
            user_code=current_user.user_code,
            places=request.places,
            available_dates=request.available_dates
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
        logger.error(f"장소 제안 중 오류: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"장소 제안 중 서버 오류가 발생했습니다: {str(e)}"
        )

@router.get("/meeting-places/{matching_id}", response_model=PlaceInfoResponse, summary="만남 장소 조회")
async def get_meeting_places(
    matching_id: str,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    제안된 만남 장소들을 조회합니다.
    
    - 매칭과 관련된 사용자만 접근 가능합니다.
    - 제안된 장소들과 가능한 날짜들을 반환합니다.
    """
    try:
        result = await matching_v2_service.get_meeting_places(
            db=db,
            matching_id=matching_id,
            user_code=current_user.user_code
        )
        
        if not result["success"]:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=result["error"]
            )
        
        return PlaceInfoResponse(
            success=True,
            places=result["places"],
            available_dates=result["available_dates"],
            message=result["message"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"만남 장소 조회 중 오류: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"만남 장소 조회 중 서버 오류가 발생했습니다: {str(e)}"
        )

@router.post("/select-place", response_model=PlaceSelectionResponse, summary="장소 선택")
async def select_meeting_place(
    request: PlaceSelectionRequest,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    제안된 장소 중 하나를 선택합니다.
    
    - 매칭과 관련된 사용자만 접근 가능합니다.
    - 선택한 장소와 일정을 저장합니다.
    """
    try:
        # TODO: 장소 선택 로직 구현
        # 현재는 기본 응답만 반환
        return PlaceSelectionResponse(
            success=True,
            message="장소가 성공적으로 선택되었습니다."
        )
        
    except Exception as e:
        logger.error(f"장소 선택 중 오류: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"장소 선택 중 서버 오류가 발생했습니다: {str(e)}"
        )

@router.post("/complete", response_model=MatchingCompleteResponse, summary="매칭 완료")
async def complete_matching(
    request: MatchingCompleteRequest,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    매칭을 완료합니다.
    
    - 요청자만 매칭을 완료할 수 있습니다.
    - 최종 장소와 일정을 선택하거나 조율 메시지를 남깁니다.
    - 요청자의 하트가 차감됩니다.
    """
    try:
        result = await matching_v2_service.complete_matching(
            db=db,
            matching_id=request.matching_id,
            user_code=current_user.user_code,
            final_place_id=request.final_place_id,
            final_date=request.final_date,
            final_time=request.final_time,
            coordination_message=request.coordination_message
        )
        
        if not result["success"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=result["error"]
            )
        
        return MatchingCompleteResponse(
            success=True,
            message=result["message"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"매칭 완료 중 오류: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 완료 중 서버 오류가 발생했습니다: {str(e)}"
        )

@router.get("/my-matchings", response_model=UserMatchingListResponse, summary="내 매칭 목록 조회")
async def get_my_matchings(
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    사용자의 매칭 목록을 조회합니다.
    
    - 요청자로 참여한 매칭과 후보자로 참여한 매칭을 모두 조회합니다.
    - 매칭된 상대방 정보도 함께 반환합니다.
    """
    try:
        result = await matching_v2_service.get_user_matching_list(
            db=db,
            user_code=current_user.user_code
        )
        
        if not result["success"]:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=result["error"]
            )
        
        return UserMatchingListResponse(
            success=True,
            matchings=result["matchings"],
            message=result["message"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"매칭 목록 조회 중 오류: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 목록 조회 중 서버 오류가 발생했습니다: {str(e)}"
        )

@router.post("/naver-places", summary="네이버 플레이스 검색")
async def search_naver_places(
    request: "NaverPlaceSearchRequest",
    current_user: Users = Depends(get_current_user)
):
    """
    네이버 플레이스 API를 사용하여 장소를 검색합니다. (POST 방식)
    
    - 시니어 친화적인 장소들을 검색합니다.
    - 매칭을 위한 장소 추천에 사용됩니다.
    """
    try:
        from app.services.naver_place_service import naver_place_service
        
        places = await naver_place_service.search_places(
            query=request.query,
            location=request.location,
            limit=request.limit or 3
        )
        
        return {
            "success": True,
            "places": places,
            "message": "장소 검색이 완료되었습니다."
        }
        
    except Exception as e:
        logger.error(f"네이버 플레이스 검색 중 오류: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"장소 검색 중 서버 오류가 발생했습니다: {str(e)}"
        )
