"""
서류 검증 서비스
- 파일 업로드/저장
- OCR/PDF 파싱
- 발급번호 기반 진위확인
- 검증 결과 처리
"""

import os
import uuid
import json
import logging
from typing import Dict, Any, Optional, Tuple
from datetime import datetime, timedelta
from pathlib import Path
import aiofiles
import hashlib
import re
import fitz  # PyMuPDF
import cv2
import numpy as np
from PIL import Image
import easyocr
from sqlalchemy.orm import Session
from fastapi import UploadFile, HTTPException

from app.models.user_documents import UserDocuments, DocumentVerificationLog, DocumentType, DocumentStatus
from app.models.users import Users

logger = logging.getLogger(__name__)

class DocumentVerificationService:
    """서류 검증 서비스"""
    
    def __init__(self):
        self.upload_dir = Path("uploads/documents")
        self.upload_dir.mkdir(parents=True, exist_ok=True)
        
        # OCR 리더 초기화 (한국어, 영어)
        self.ocr_reader = easyocr.Reader(['ko', 'en'])
        
        # 허용된 파일 형식
        self.allowed_extensions = {'.pdf', '.png', '.jpg', '.jpeg'}
        self.allowed_mime_types = {
            'application/pdf',
            'image/png', 
            'image/jpeg',
            'image/jpg'
        }
        
    async def upload_document(
        self, 
        file: UploadFile, 
        user_code: str, 
        document_type: DocumentType,
        db: Session,
        ip_address: str = None,
        user_agent: str = None
    ) -> Dict[str, Any]:
        """
        서류 업로드 및 초기 처리
        """
        try:
            # 1. 파일 유효성 검사
            await self._validate_file(file)
            
            # 2. 파일 저장
            document_id = self._generate_document_id()
            file_path = await self._save_file(file, document_id)
            
            # 3. 데이터베이스 기록
            document_record = UserDocuments(
                document_id=document_id,
                user_code=user_code,
                document_type=document_type,
                document_status=DocumentStatus.UPLOADED,
                original_filename=file.filename,
                file_path=str(file_path),
                file_size=str(file.size),
                mime_type=file.content_type,
                uploaded_at=datetime.utcnow(),  # 업로드 시간 설정
                expires_at=datetime.utcnow() + timedelta(days=180)  # 6개월 후 만료
                # verification_at: 검증 완료 시 설정
                # deleted_at: 삭제 요청 시 설정
                # file_deleted_at: Celery 태스크에서 파일 삭제 시 설정
            )
            
            db.add(document_record)
            db.commit()
            
            # 4. 로그 기록
            await self._log_action(
                db, user_code, document_id, "UPLOAD",
                {"filename": file.filename, "file_size": file.size, "mime_type": file.content_type},
                ip_address, user_agent
            )
            
            # 5. 백그라운드 검증 시작 (실제로는 Celery로 처리)
            verification_result = await self._process_document(document_record, db)
            
            return {
                "success": True,
                "document_id": document_id,
                "status": "uploaded",
                "message": "서류가 성공적으로 업로드되었습니다.",
                "verification_result": verification_result
            }
            
        except Exception as e:
            logger.error(f"Document upload failed: {str(e)}")
            
            # 로그 기록
            await self._log_action(
                db, user_code, None, "UPLOAD_FAILED",
                {"error": str(e), "filename": file.filename if file else "unknown"},
                ip_address, user_agent
            )
            
            raise HTTPException(status_code=500, detail=f"서류 업로드 실패: {str(e)}")

    async def _validate_file(self, file: UploadFile):
        """파일 유효성 검사"""
        # 확장자 검사
        file_ext = Path(file.filename).suffix.lower()
        if file_ext not in self.allowed_extensions:
            raise HTTPException(
                status_code=400, 
                detail=f"지원하지 않는 파일 형식입니다. 허용: {', '.join(self.allowed_extensions)}"
            )
        
        # MIME 타입 검사
        if file.content_type not in self.allowed_mime_types:
            raise HTTPException(
                status_code=400,
                detail=f"지원하지 않는 파일 형식입니다. 허용: {', '.join(self.allowed_mime_types)}"
            )
        
        # 파일 크기 검사 (10MB 제한)
        if file.size > 10 * 1024 * 1024:
            raise HTTPException(
                status_code=400,
                detail="파일 크기는 10MB를 초과할 수 없습니다."
            )

    def _generate_document_id(self) -> str:
        """문서 ID 생성"""
        timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
        random_suffix = uuid.uuid4().hex[:8]
        return f"DOC_{timestamp}_{random_suffix}"

    async def _save_file(self, file: UploadFile, document_id: str) -> Path:
        """파일 저장"""
        file_ext = Path(file.filename).suffix.lower()
        filename = f"{document_id}{file_ext}"
        file_path = self.upload_dir / filename
        
        async with aiofiles.open(file_path, 'wb') as f:
            content = await file.read()
            await f.write(content)
            
        return file_path

    async def _process_document(
        self, 
        document: UserDocuments, 
        db: Session
    ) -> Dict[str, Any]:
        """
        서류 처리 (OCR/PDF 파싱 + 진위확인)
        """
        try:
            # 상태 업데이트: 처리 중
            document.document_status = DocumentStatus.PROCESSING
            db.commit()
            
            # 1. 발급번호 추출
            issue_number = await self._extract_issue_number(document.file_path)
            if not issue_number:
                return await self._reject_document(
                    document, db, "발급번호를 찾을 수 없습니다."
                )
            
            document.extracted_issue_number = issue_number
            
            # 2. QR 코드 추출 (선택적)
            qr_data = await self._extract_qr_code(document.file_path)
            if qr_data:
                document.extracted_qr_code = qr_data
            
            # 3. 진위확인 API 호출
            verification_result = await self._verify_document_authenticity(
                issue_number, document.document_type
            )
            
            if verification_result["is_valid"]:
                # 검증 성공
                document.document_status = DocumentStatus.VERIFIED
                document.verification_result = json.dumps(verification_result)
                document.verification_at = datetime.utcnow()  # 검증 완료 시간 설정
                
                # 로그 기록
                await self._log_action(
                    db, document.user_code, document.document_id, "VERIFIED",
                    {"issue_number": issue_number, "verification_result": verification_result}
                )
                
                db.commit()
                
                return {
                    "status": "verified",
                    "message": "서류 검증이 완료되었습니다.",
                    "issue_number": issue_number,
                    "verification_details": verification_result
                }
            else:
                # 검증 실패
                return await self._reject_document(
                    document, db, f"서류 검증 실패: {verification_result.get('reason', '알 수 없는 오류')}"
                )
                
        except Exception as e:
            logger.error(f"Document processing failed: {str(e)}")
            return await self._reject_document(
                document, db, f"서류 처리 중 오류 발생: {str(e)}"
            )

    async def _extract_issue_number(self, file_path: str) -> Optional[str]:
        """파일에서 발급번호 추출"""
        try:
            file_ext = Path(file_path).suffix.lower()
            
            if file_ext == '.pdf':
                return await self._extract_from_pdf(file_path)
            else:
                return await self._extract_from_image(file_path)
                
        except Exception as e:
            logger.error(f"Issue number extraction failed: {str(e)}")
            return None

    async def _extract_from_pdf(self, file_path: str) -> Optional[str]:
        """PDF에서 발급번호 추출"""
        try:
            doc = fitz.open(file_path)
            
            for page_num in range(doc.page_count):
                page = doc[page_num]
                text = page.get_text()
                
                # 발급번호 패턴 검색 (예: A1234567890, B1234567890 등)
                issue_number = self._find_issue_number_pattern(text)
                if issue_number:
                    doc.close()
                    return issue_number
                    
            doc.close()
            return None
            
        except Exception as e:
            logger.error(f"PDF extraction failed: {str(e)}")
            return None

    async def _extract_from_image(self, file_path: str) -> Optional[str]:
        """이미지에서 OCR로 발급번호 추출"""
        try:
            # OCR 실행
            results = self.ocr_reader.readtext(file_path)
            
            # 추출된 텍스트에서 발급번호 찾기
            extracted_text = ' '.join([result[1] for result in results])
            return self._find_issue_number_pattern(extracted_text)
            
        except Exception as e:
            logger.error(f"OCR extraction failed: {str(e)}")
            return None

    def _find_issue_number_pattern(self, text: str) -> Optional[str]:
        """텍스트에서 발급번호 패턴 찾기"""
        # 발급번호 패턴들 (실제 정부 서류 형식에 맞춰 조정 필요)
        patterns = [
            r'[A-Z]\d{10,15}',  # A1234567890123
            r'\d{10,15}',       # 1234567890123
            r'발급번호[:\s]*([A-Z0-9]+)',  # 발급번호: A1234567890
            r'번호[:\s]*([A-Z0-9]+)',     # 번호: A1234567890
        ]
        
        for pattern in patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            if matches:
                return matches[0] if isinstance(matches[0], str) else matches[0]
        
        return None

    async def _extract_qr_code(self, file_path: str) -> Optional[str]:
        """QR 코드 추출"""
        try:
            import cv2
            from pyzbar import pyzbar
            
            if Path(file_path).suffix.lower() == '.pdf':
                # PDF의 첫 페이지를 이미지로 변환
                doc = fitz.open(file_path)
                page = doc[0]
                pix = page.get_pixmap()
                img_data = pix.tobytes("png")
                doc.close()
                
                # NumPy 배열로 변환
                nparr = np.frombuffer(img_data, np.uint8)
                image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            else:
                image = cv2.imread(file_path)
            
            # QR 코드 디코딩
            qr_codes = pyzbar.decode(image)
            
            if qr_codes:
                return qr_codes[0].data.decode('utf-8')
            
            return None
            
        except Exception as e:
            logger.error(f"QR code extraction failed: {str(e)}")
            return None

    async def _verify_document_authenticity(
        self, 
        issue_number: str, 
        document_type: DocumentType
    ) -> Dict[str, Any]:
        """
        발급번호 기반 진위확인 (모의 함수)
        실제 환경에서는 정부 API 연동
        """
        try:
            # 개발 환경: 모의 검증
            # A로 시작하면 유효, 그 외는 무효
            is_valid = issue_number.upper().startswith('A')
            
            if is_valid:
                return {
                    "is_valid": True,
                    "issue_number": issue_number,
                    "document_type": document_type.value,
                    "verified_at": datetime.utcnow().isoformat(),
                    "verification_method": "mock_api",
                    "details": {
                        "issuer": "정부24",
                        "issue_date": "2024-01-01",
                        "status": "valid"
                    }
                }
            else:
                return {
                    "is_valid": False,
                    "issue_number": issue_number,
                    "document_type": document_type.value,
                    "verified_at": datetime.utcnow().isoformat(),
                    "verification_method": "mock_api",
                    "reason": "발급번호가 유효하지 않습니다.",
                    "details": {
                        "error_code": "INVALID_ISSUE_NUMBER",
                        "description": "발급 이력을 찾을 수 없습니다."
                    }
                }
                
        except Exception as e:
            logger.error(f"Document verification failed: {str(e)}")
            return {
                "is_valid": False,
                "issue_number": issue_number,
                "verified_at": datetime.utcnow().isoformat(),
                "verification_method": "mock_api",
                "reason": f"검증 중 오류 발생: {str(e)}"
            }

    async def _reject_document(
        self, 
        document: UserDocuments, 
        db: Session, 
        reason: str
    ) -> Dict[str, Any]:
        """서류 거절 처리"""
        document.document_status = DocumentStatus.REJECTED
        document.rejection_reason = reason
        document.verification_at = datetime.utcnow()  # 검증 완료 시간 설정 (실패 시에도)
        
        # 사용자 상태에 거절 플래그 추가 (Users 테이블 확장 필요)
        # user = db.query(Users).filter(Users.user_code == document.user_code).first()
        # if user:
        #     user.document_verification_status = "REJECTED_DOCUMENT"
        
        # 로그 기록
        await self._log_action(
            db, document.user_code, document.document_id, "REJECTED",
            {"reason": reason, "issue_number": document.extracted_issue_number}
        )
        
        db.commit()
        
        return {
            "status": "rejected",
            "message": f"서류 검증 실패: {reason}",
            "reason": reason
        }

    async def _log_action(
        self,
        db: Session,
        user_code: str,
        document_id: Optional[str],
        action: str,
        action_detail: Dict[str, Any] = None,
        ip_address: str = None,
        user_agent: str = None
    ):
        """행위 로그 기록"""
        try:
            log_id = f"LOG_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:8]}"
            
            log_record = DocumentVerificationLog(
                log_id=log_id,
                user_code=user_code,
                document_id=document_id,
                action=action,
                action_detail=json.dumps(action_detail) if action_detail else None,
                ip_address=ip_address,
                user_agent=user_agent,
                created_at=datetime.utcnow()
            )
            
            db.add(log_record)
            db.commit()
            
        except Exception as e:
            logger.error(f"Logging failed: {str(e)}")

    async def get_document_status(
        self, 
        user_code: str, 
        document_id: str, 
        db: Session
    ) -> Dict[str, Any]:
        """서류 상태 조회"""
        document = db.query(UserDocuments).filter(
            UserDocuments.document_id == document_id,
            UserDocuments.user_code == user_code
        ).first()
        
        if not document:
            raise HTTPException(status_code=404, detail="서류를 찾을 수 없습니다.")
        
        return {
            "document_id": document.document_id,
            "document_type": document.document_type.value,
            "status": document.document_status.value,
            "uploaded_at": document.uploaded_at.isoformat(),
            "verification_at": document.verification_at.isoformat() if document.verification_at else None,
            "expires_at": document.expires_at.isoformat(),
            "extracted_issue_number": document.extracted_issue_number,
            "verification_result": json.loads(document.verification_result) if document.verification_result else None,
            "rejection_reason": document.rejection_reason
        }

    async def list_user_documents(
        self, 
        user_code: str, 
        db: Session
    ) -> Dict[str, Any]:
        """사용자의 모든 서류 목록 조회"""
        documents = db.query(UserDocuments).filter(
            UserDocuments.user_code == user_code,
            UserDocuments.deleted_at.is_(None)
        ).order_by(UserDocuments.uploaded_at.desc()).all()
        
        document_list = []
        for doc in documents:
            document_list.append({
                "document_id": doc.document_id,
                "document_type": doc.document_type.value,
                "status": doc.document_status.value,
                "original_filename": doc.original_filename,
                "uploaded_at": doc.uploaded_at.isoformat(),
                "verification_at": doc.verification_at.isoformat() if doc.verification_at else None,
                "expires_at": doc.expires_at.isoformat()
            })
        
        return {
            "success": True,
            "user_code": user_code,
            "documents": document_list,
            "total_count": len(document_list)
        }

# 싱글톤 인스턴스
document_verification_service = DocumentVerificationService() 