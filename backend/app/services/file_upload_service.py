"""
파일 업로드 서비스
로컬 저장과 클라우드 저장 옵션 제공
"""
import os
import uuid
import shutil
from typing import Optional, Dict, Any, List
from pathlib import Path
import logging
from datetime import datetime
import mimetypes
from PIL import Image
import io

logger = logging.getLogger(__name__)

class FileUploadService:
    """파일 업로드 서비스"""
    
    def __init__(self, storage_type: str = "local", base_path: str = "uploads"):
        """
        Args:
            storage_type: "local" 또는 "cloud" (현재는 local만 구현)
            base_path: 로컬 저장 시 기본 경로
        """
        self.storage_type = storage_type
        self.base_path = Path(base_path)
        
        # 기본 디렉토리와 하위 디렉토리들 생성
        self.base_path.mkdir(parents=True, exist_ok=True)
        (self.base_path / "profile_photos").mkdir(parents=True, exist_ok=True)
        (self.base_path / "documents").mkdir(parents=True, exist_ok=True)
        
        # 허용된 이미지 타입
        self.allowed_image_types = {
            'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'
        }
        
        # 최대 파일 크기 (10MB)
        self.max_file_size = 10 * 1024 * 1024
        
        # 이미지 최대 크기
        self.max_image_dimensions = (2000, 2000)
        
    def upload_profile_photo(self, file_data: bytes, filename: str, user_code: str) -> Dict[str, Any]:
        """프로필 사진 업로드"""
        try:
            # 파일 타입 검증
            mime_type = self._get_mime_type(filename)
            if mime_type not in self.allowed_image_types:
                raise ValueError(f"지원하지 않는 파일 타입입니다: {mime_type}")
            
            # 파일 크기 검증
            if len(file_data) > self.max_file_size:
                raise ValueError(f"파일 크기가 너무 큽니다. 최대 {self.max_file_size // (1024*1024)}MB까지 허용됩니다.")
            
            # 이미지 처리 및 최적화
            processed_image_data = self._process_image(file_data)
            
            # 파일명 생성
            file_extension = Path(filename).suffix.lower()
            unique_filename = f"profile_{uuid.uuid4().hex}{file_extension}"
            
            # 저장 경로 설정 (사용자별 폴더 구조)
            relative_path = f"profile_photos/{user_code}/{unique_filename}"
            full_path = self.base_path / relative_path
            
            # 디렉토리 생성
            full_path.parent.mkdir(parents=True, exist_ok=True)
            
            # 기존 프로필 사진 삭제 (같은 사용자 폴더 내에서)
            self._cleanup_old_profile_photos(user_code)
            
            # 파일 저장
            if self.storage_type == "local":
                return self._save_to_local(processed_image_data, full_path, relative_path)
            else:
                raise NotImplementedError("클라우드 저장은 아직 구현되지 않았습니다.")
                
        except Exception as e:
            logger.error(f"프로필 사진 업로드 실패: {e}")
            raise
    
    def _get_mime_type(self, filename: str) -> str:
        """파일의 MIME 타입 반환"""
        # 파일 확장자 기반 MIME 타입 매핑
        extension_to_mime = {
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.png': 'image/png',
            '.gif': 'image/gif',
            '.webp': 'image/webp'
        }
        
        file_extension = Path(filename).suffix.lower()
        mime_type = extension_to_mime.get(file_extension)
        
        if not mime_type:
            # fallback to mimetypes library
            mime_type, _ = mimetypes.guess_type(filename)
            mime_type = mime_type or 'application/octet-stream'
        
        return mime_type
    
    def _process_image(self, image_data: bytes) -> bytes:
        """이미지 처리 및 최적화"""
        try:
            # PIL로 이미지 열기
            image = Image.open(io.BytesIO(image_data))
            
            # EXIF 정보 제거 (보안상 이유)
            if hasattr(image, '_getexif'):
                image = image.convert('RGB')
            
            # 크기 조정 (필요한 경우)
            if image.size[0] > self.max_image_dimensions[0] or image.size[1] > self.max_image_dimensions[1]:
                image.thumbnail(self.max_image_dimensions, Image.Resampling.LANCZOS)
            
            # JPEG로 변환하여 최적화
            output_buffer = io.BytesIO()
            image.save(output_buffer, format='JPEG', quality=85, optimize=True)
            output_buffer.seek(0)
            
            return output_buffer.getvalue()
            
        except Exception as e:
            logger.error(f"이미지 처리 실패: {e}")
            raise ValueError("이미지 처리 중 오류가 발생했습니다.")
    
    def _save_to_local(self, file_data: bytes, full_path: Path, relative_path: str) -> Dict[str, Any]:
        """로컬에 파일 저장"""
        try:
            with open(full_path, 'wb') as f:
                f.write(file_data)
            
            # 파일 크기 확인
            file_size = len(file_data)
            
            logger.info(f"파일 로컬 저장 완료: {full_path}, 크기: {file_size} bytes")
            
            return {
                "success": True,
                "file_path": str(full_path),
                "file_url": f"/uploads/{relative_path}",
                "file_size": file_size,
                "filename": full_path.name,
                "storage_type": "local"
            }
            
        except Exception as e:
            logger.error(f"로컬 파일 저장 실패: {e}")
            raise
    
    def delete_file(self, file_path: str) -> bool:
        """파일 삭제"""
        try:
            if self.storage_type == "local":
                full_path = Path(file_path)
                if full_path.exists():
                    full_path.unlink()
                    logger.info(f"파일 삭제 완료: {file_path}")
                    return True
                else:
                    logger.warning(f"삭제할 파일이 존재하지 않음: {file_path}")
                    return False
            else:
                raise NotImplementedError("클라우드 저장소 파일 삭제는 아직 구현되지 않았습니다.")
                
        except Exception as e:
            logger.error(f"파일 삭제 실패: {e}")
            return False
    
    def get_file_info(self, file_path: str) -> Optional[Dict[str, Any]]:
        """파일 정보 조회"""
        try:
            if self.storage_type == "local":
                full_path = Path(file_path)
                if full_path.exists():
                    stat = full_path.stat()
                    return {
                        "file_path": str(full_path),
                        "file_size": stat.st_size,
                        "created_at": datetime.fromtimestamp(stat.st_ctime),
                        "modified_at": datetime.fromtimestamp(stat.st_mtime),
                        "exists": True
                    }
                else:
                    return {"exists": False}
            else:
                raise NotImplementedError("클라우드 저장소 파일 정보 조회는 아직 구현되지 않았습니다.")
                
        except Exception as e:
            logger.error(f"파일 정보 조회 실패: {e}")
            return None
    
    def cleanup_old_files(self, days: int = 30) -> int:
        """오래된 파일 정리"""
        try:
            if self.storage_type != "local":
                raise NotImplementedError("클라우드 저장소 정리는 아직 구현되지 않았습니다.")
            
            cutoff_date = datetime.utcnow().timestamp() - (days * 24 * 60 * 60)
            deleted_count = 0
            
            for file_path in self.base_path.rglob("*"):
                if file_path.is_file():
                    if file_path.stat().st_mtime < cutoff_date:
                        try:
                            file_path.unlink()
                            deleted_count += 1
                            logger.info(f"오래된 파일 삭제: {file_path}")
                        except Exception as e:
                            logger.error(f"파일 삭제 실패: {file_path}, {e}")
            
            logger.info(f"오래된 파일 정리 완료: {deleted_count}개 삭제")
            return deleted_count
            
        except Exception as e:
            logger.error(f"오래된 파일 정리 실패: {e}")
            return 0
    
    def _cleanup_old_profile_photos(self, user_code: str):
        """사용자의 기존 프로필 사진들 정리 (새 사진 업로드 시)"""
        try:
            user_photo_dir = self.base_path / "profile_photos" / user_code
            if user_photo_dir.exists():
                # 기존 프로필 사진들 삭제 (모든 이미지 확장자)
                for pattern in ["profile_*.jpg", "profile_*.jpeg", "profile_*.png", "profile_*.gif", "profile_*.webp"]:
                    for photo_file in user_photo_dir.glob(pattern):
                        try:
                            photo_file.unlink()
                            logger.info(f"기존 프로필 사진 삭제: {photo_file}")
                        except Exception as e:
                            logger.warning(f"기존 프로필 사진 삭제 실패: {photo_file}, {e}")
        except Exception as e:
            logger.error(f"기존 프로필 사진 정리 실패: {user_code}, {e}")
    
    def get_user_profile_photos(self, user_code: str) -> List[Dict[str, Any]]:
        """사용자의 프로필 사진 목록 조회"""
        try:
            user_photo_dir = self.base_path / "profile_photos" / user_code
            photos = []
            
            if user_photo_dir.exists():
                # 모든 이미지 확장자 검색
                for pattern in ["profile_*.jpg", "profile_*.jpeg", "profile_*.png", "profile_*.gif", "profile_*.webp"]:
                    for photo_file in user_photo_dir.glob(pattern):
                        file_info = self.get_file_info(str(photo_file))
                        if file_info and file_info.get("exists"):
                            photos.append({
                                "filename": photo_file.name,
                                "file_path": str(photo_file),
                                "file_url": f"/uploads/profile_photos/{user_code}/{photo_file.name}",
                                "file_size": file_info.get("file_size", 0),
                                "created_at": file_info.get("created_at"),
                                "modified_at": file_info.get("modified_at")
                            })
            
            return photos
        except Exception as e:
            logger.error(f"사용자 프로필 사진 목록 조회 실패: {user_code}, {e}")
            return []
    
    def delete_user_profile_photos(self, user_code: str) -> bool:
        """사용자의 모든 프로필 사진 삭제"""
        try:
            user_photo_dir = self.base_path / "profile_photos" / user_code
            if user_photo_dir.exists():
                # 디렉토리와 모든 파일 삭제
                shutil.rmtree(user_photo_dir)
                logger.info(f"사용자 프로필 사진 폴더 삭제 완료: {user_code}")
                return True
            else:
                logger.info(f"삭제할 프로필 사진 폴더가 없음: {user_code}")
                return True
        except Exception as e:
            logger.error(f"사용자 프로필 사진 삭제 실패: {user_code}, {e}")
            return False
