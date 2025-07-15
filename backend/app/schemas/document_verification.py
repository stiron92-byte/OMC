"""
서류 검증 API 스키마
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

class DocumentTypeEnum(str, Enum):
    """서류 유형"""
    FAMILY_REGISTER = "family_register"
    RESIDENT_REGISTER = "resident_register"  
    MARRIAGE_CERTIFICATE = "marriage_certificate"

class DocumentStatusEnum(str, Enum):
    """서류 상태"""
    UPLOADED = "uploaded"
    PROCESSING = "processing"
    VERIFIED = "verified"
    REJECTED = "rejected"

class DocumentUploadRequest(BaseModel):
    """서류 업로드 요청"""
    document_type: DocumentTypeEnum = Field(..., description="서류 유형")

class DocumentVerificationRequest(BaseModel):
    """서류 검증 요청 (수동 검증용)"""
    document_id: str = Field(..., description="서류 ID")
    user_code: str = Field(..., description="사용자 코드")

class DocumentUploadResponse(BaseModel):
    """서류 업로드 응답"""
    success: bool
    document_id: str
    status: str
    message: str
    verification_result: Optional[Dict[str, Any]] = None

class DocumentStatusResponse(BaseModel):
    """서류 상태 조회 응답"""
    document_id: str
    document_type: str
    status: str
    uploaded_at: str
    verification_at: Optional[str] = None
    expires_at: str
    extracted_issue_number: Optional[str] = None
    verification_result: Optional[Dict[str, Any]] = None
    rejection_reason: Optional[str] = None

class DocumentListItem(BaseModel):
    """서류 목록 아이템"""
    document_id: str
    document_type: str
    status: str
    original_filename: str
    uploaded_at: str
    verification_at: Optional[str] = None
    expires_at: str

class DocumentListResponse(BaseModel):
    """서류 목록 응답"""
    success: bool
    user_code: str
    documents: List[DocumentListItem]
    total_count: int

class VerificationResultDetail(BaseModel):
    """검증 결과 상세"""
    is_valid: bool
    issue_number: str
    document_type: str
    verified_at: str
    verification_method: str
    reason: Optional[str] = None
    details: Optional[Dict[str, Any]] = None

class DocumentLogItem(BaseModel):
    """서류 로그 아이템"""
    log_id: str
    action: str
    action_detail: Optional[Dict[str, Any]] = None
    ip_address: Optional[str] = None
    created_at: str

class DocumentLogsResponse(BaseModel):
    """서류 로그 응답"""
    success: bool
    user_code: str
    document_id: Optional[str] = None
    logs: List[DocumentLogItem]
    total_count: int 