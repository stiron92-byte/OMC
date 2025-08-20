"""
프로필 사진 업로드 API 엔드포인트
"""
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import Dict, Any
import logging

from app.database import get_db
from app.services.file_upload_service import FileUploadService
from app.services.auth_service import get_current_user
from app.models.user_profiles import UserProfiles
from app.schemas.profile_photos import ProfilePhotoUploadResponse

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/profile-photos", tags=["프로필 사진"])

@router.post("/upload", response_model=ProfilePhotoUploadResponse)
async def upload_profile_photo(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """프로필 사진 업로드"""
    try:
        user_code = current_user.get("user_code")
        if not user_code:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="사용자 인증이 필요합니다."
            )
        
        # 파일 검증
        if not file.filename:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="파일명이 필요합니다."
            )
        
        # 파일 내용 읽기
        file_content = await file.read()
        if not file_content:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="파일 내용이 비어있습니다."
            )
        
        # 파일 업로드 서비스 초기화
        upload_service = FileUploadService(storage_type="local", base_path="uploads")
        
        # 프로필 사진 업로드
        upload_result = upload_service.upload_profile_photo(
            file_content, 
            file.filename, 
            user_code
        )
        
        if not upload_result.get("success"):
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="파일 업로드에 실패했습니다."
            )
        
        # 기존 프로필 사진 정보 조회
        user_profile = db.query(UserProfiles).filter(
            UserProfiles.user_code == user_code
        ).first()
        
        if not user_profile:
            # 프로필이 없으면 생성
            user_profile = UserProfiles(user_code=user_code)
            db.add(user_profile)
        
        # 기존 프로필 사진은 자동으로 정리됨 (upload_service에서 처리)
        # 별도 삭제 로직 불필요
        
        # 새로운 프로필 사진 URL 저장
        user_profile.profile_photo_url = upload_result["file_url"]
        db.commit()
        
        logger.info(f"프로필 사진 업로드 완료: {user_code}, 파일: {upload_result['filename']}")
        
        return ProfilePhotoUploadResponse(
            success=True,
            message="프로필 사진이 성공적으로 업로드되었습니다.",
            file_url=upload_result["file_url"],
            file_size=upload_result["file_size"],
            filename=upload_result["filename"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"프로필 사진 업로드 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="프로필 사진 업로드 중 오류가 발생했습니다."
        )

@router.delete("/delete")
async def delete_profile_photo(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """프로필 사진 삭제"""
    try:
        user_code = current_user.get("user_code")
        if not user_code:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="사용자 인증이 필요합니다."
            )
        
        # 사용자 프로필 조회
        user_profile = db.query(UserProfiles).filter(
            UserProfiles.user_code == user_code
        ).first()
        
        if not user_profile or not user_profile.profile_photo_url:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="삭제할 프로필 사진이 없습니다."
            )
        
        # 파일 삭제
        upload_service = FileUploadService(storage_type="local", base_path="uploads")
        file_path = user_profile.profile_photo_url.replace("/uploads/", "uploads/")
        delete_success = upload_service.delete_file(file_path)
        
        if not delete_success:
            logger.warning(f"프로필 사진 파일 삭제 실패: {file_path}")
        
        # DB에서 URL 제거
        user_profile.profile_photo_url = None
        db.commit()
        
        logger.info(f"프로필 사진 삭제 완료: {user_code}")
        
        return {
            "success": True,
            "message": "프로필 사진이 삭제되었습니다."
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"프로필 사진 삭제 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="프로필 사진 삭제 중 오류가 발생했습니다."
        )

@router.get("/user-photos")
async def get_user_profile_photos(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """사용자의 모든 프로필 사진 목록 조회"""
    try:
        user_code = current_user.get("user_code")
        if not user_code:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="사용자 인증이 필요합니다."
            )
        
        upload_service = FileUploadService(storage_type="local", base_path="uploads")
        user_photos = upload_service.get_user_profile_photos(user_code)
        
        return {
            "success": True,
            "user_code": user_code,
            "total_photos": len(user_photos),
            "photos": user_photos
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"사용자 프로필 사진 목록 조회 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="프로필 사진 목록 조회 중 오류가 발생했습니다."
        )

@router.get("/info")
async def get_profile_photo_info(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """프로필 사진 정보 조회"""
    try:
        user_code = current_user.get("user_code")
        if not user_code:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="사용자 인증이 필요합니다."
            )
        
        # 사용자 프로필 조회
        user_profile = db.query(UserProfiles).filter(
            UserProfiles.user_code == user_code
        ).first()
        
        if not user_profile or not user_profile.profile_photo_url:
            return {
                "has_photo": False,
                "file_url": None,
                "file_info": None
            }
        
        # 파일 정보 조회
        upload_service = FileUploadService(storage_type="local", base_path="uploads")
        file_path = user_profile.profile_photo_url.replace("/uploads/", "uploads/")
        file_info = upload_service.get_file_info(file_path)
        
        # 사용자의 모든 프로필 사진 목록 조회
        user_photos = upload_service.get_user_profile_photos(user_code)
        
        return {
            "has_photo": True,
            "file_url": user_profile.profile_photo_url,
            "file_info": file_info,
            "user_photos": user_photos
        }
        
    except Exception as e:
        logger.error(f"프로필 사진 정보 조회 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="프로필 사진 정보 조회 중 오류가 발생했습니다."
        )
