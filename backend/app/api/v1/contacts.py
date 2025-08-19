"""
연락처 관련 API 엔드포인트
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
import logging

from app.database import get_db
from app.services.contact_matching_service import ContactMatchingService
from app.schemas.contacts import ContactUploadRequest, ContactStatisticsResponse
from app.services.auth_service import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/contacts", tags=["contacts"])

@router.post("/upload", response_model=Dict[str, Any])
async def upload_contacts(
    request: ContactUploadRequest,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """사용자 연락처 업로드"""
    try:
        user_code = current_user.get("user_code")
        if not user_code:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="사용자 인증이 필요합니다."
            )
        
        contact_service = ContactMatchingService(db)
        
        # 연락처 데이터 검증
        if not request.contacts or len(request.contacts) == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="연락처 데이터가 필요합니다."
            )
        
        # 연락처 정보 저장
        success = contact_service.save_user_contacts(user_code, request.contacts)
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="연락처 정보 저장에 실패했습니다."
            )
        
        # 통계 정보 반환
        statistics = contact_service.get_contact_statistics(user_code)
        
        logger.info(f"연락처 업로드 완료: {user_code}, 연락처 수: {len(request.contacts)}")
        
        return {
            "success": True,
            "message": "연락처 정보가 성공적으로 저장되었습니다.",
            "statistics": statistics
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"연락처 업로드 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="연락처 업로드 중 오류가 발생했습니다."
        )

@router.get("/statistics", response_model=ContactStatisticsResponse)
async def get_contact_statistics(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """연락처 통계 정보 조회"""
    try:
        user_code = current_user.get("user_code")
        if not user_code:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="사용자 인증이 필요합니다."
            )
        
        contact_service = ContactMatchingService(db)
        statistics = contact_service.get_contact_statistics(user_code)
        
        return ContactStatisticsResponse(**statistics)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"연락처 통계 조회 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="연락처 통계 조회 중 오류가 발생했습니다."
        )

@router.delete("/deactivate")
async def deactivate_contacts(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """연락처 정보 비활성화"""
    try:
        user_code = current_user.get("user_code")
        if not user_code:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="사용자 인증이 필요합니다."
            )
        
        contact_service = ContactMatchingService(db)
        success = contact_service.deactivate_contacts(user_code)
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="활성화된 연락처 정보를 찾을 수 없습니다."
            )
        
        logger.info(f"연락처 정보 비활성화 완료: {user_code}")
        
        return {
            "success": True,
            "message": "연락처 정보가 비활성화되었습니다."
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"연락처 비활성화 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="연락처 비활성화 중 오류가 발생했습니다."
        )
