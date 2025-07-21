"""
사용자 서류 검증 모델

날짜 필드별 용도:
- uploaded_at: 문서 업로드 시간 (업로드 시 자동 설정)
- verification_at: 검증 완료 시간 (검증 성공/실패 시 설정)
- expires_at: 자동 삭제 예정 시간 (업로드 시 6개월 후로 설정)
- deleted_at: 소프트 삭제 시간 (사용자/관리자 삭제 요청 시 설정)
- file_deleted_at: 실제 파일 삭제 시간 (Celery 태스크에서 만료된 파일 삭제 시 설정)
"""

from sqlalchemy import Column, String, DateTime, Text, Enum, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime
import enum

class DocumentType(enum.Enum):
    """서류 유형"""
    FAMILY_REGISTER = "family_register"  # 가족관계증명서
    RESIDENT_REGISTER = "resident_register"  # 주민등록등본
    MARRIAGE_CERTIFICATE = "marriage_certificate"  # 혼인관계증명서

class DocumentStatus(enum.Enum):
    """서류 검증 상태"""
    UPLOADED = "uploaded"  # 업로드됨
    PROCESSING = "processing"  # 검증 중
    VERIFIED = "verified"  # 검증 완료
    REJECTED = "rejected"  # 검증 실패

class UserDocuments(Base):
    """사용자 서류 관리 테이블"""
    __tablename__ = "user_documents"

    document_id = Column(String(50), primary_key=True)  # DOC_YYYYMMDD_HHMMSS_랜덤
    user_code = Column(String(8), ForeignKey("users.user_code"), nullable=False, index=True)
    document_type = Column(Enum(DocumentType), nullable=False)
    document_status = Column(Enum(DocumentStatus), default=DocumentStatus.UPLOADED, nullable=False)
    
    # 파일 정보
    original_filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)  # 실제 저장 경로
    file_size = Column(String(20), nullable=False)  # 파일 크기 (바이트)
    mime_type = Column(String(100), nullable=False)  # image/jpeg, application/pdf 등
    
    # 추출된 정보
    extracted_issue_number = Column(String(100), nullable=True)  # OCR/파싱으로 추출된 발급번호
    extracted_qr_code = Column(Text, nullable=True)  # 추출된 QR 코드 데이터
    
    # 검증 결과
    verification_result = Column(Text, nullable=True)  # JSON 형태 검증 결과
    verification_at = Column(DateTime, nullable=True)  # 검증 완료 시간
    rejection_reason = Column(Text, nullable=True)  # 거절 사유
    
    # 타임스탬프
    uploaded_at = Column(DateTime, default=datetime.utcnow, nullable=False)  # 업로드 시간
    expires_at = Column(DateTime, nullable=False)  # 6개월 후 자동 삭제 예정 시간
    deleted_at = Column(DateTime, nullable=True)  # 사용자/관리자 삭제 요청 시간 (소프트 삭제)
    file_deleted_at = Column(DateTime, nullable=True)  # Celery 태스크에서 실제 파일 삭제 시간
    
    # 관계
    user = relationship("Users", back_populates="documents")

class DocumentVerificationLog(Base):
    """서류 검증 로그 테이블"""
    __tablename__ = "document_verification_logs"

    log_id = Column(String(50), primary_key=True)  # LOG_YYYYMMDD_HHMMSS_랜덤
    user_code = Column(String(8), ForeignKey("users.user_code"), nullable=False, index=True)
    document_id = Column(String(50), ForeignKey("user_documents.document_id"), nullable=True)
    
    action = Column(String(50), nullable=False)  # UPLOAD, VERIFY, REJECT, DELETE, etc.
    action_detail = Column(Text, nullable=True)  # 상세 내용 (JSON)
    ip_address = Column(String(45), nullable=True)  # IPv4/IPv6 지원
    user_agent = Column(String(500), nullable=True)  # 브라우저 정보
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # 관계
    user = relationship("Users")
    document = relationship("UserDocuments") 