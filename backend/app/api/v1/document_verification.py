"""
서류 검증 API 엔드포인트
"""
from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Request, Form
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.auth_service import get_current_user
from app.services.document_verification_service import document_verification_service
from app.services.user_stage_service import user_stage_service
from app.schemas.document_verification import (
    DocumentUploadResponse,
    DocumentStatusResponse,
    DocumentListResponse,
    DocumentVerificationRequest,
    DocumentUploadRequest,
    DocumentTypeEnum
)
from app.models.user_documents import DocumentType
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/document-verification", tags=["document-verification"])

@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(
    request: Request,
    document_type: DocumentTypeEnum = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    서류 업로드 및 검증 시작 (document_type을 쿼리스트링이 아닌 body/form-data로 받음)
    """
    try:
        # 클라이언트 정보 추출
        ip_address = request.client.host
        user_agent = request.headers.get("user-agent")
        
        logger.info(f"Document upload request: user={current_user.user_code}, type={document_type.value}, file={file.filename}")
        
        # DocumentTypeEnum을 DocumentType으로 변환
        from app.models.user_documents import DocumentType
        model_document_type = DocumentType(document_type.value)
        
        # 서류 업로드 및 검증
        result = await document_verification_service.upload_document(
            file=file,
            user_code=current_user.user_code,
            document_type=model_document_type,
            db=db,
            ip_address=ip_address,
            user_agent=user_agent
        )
        
        # 3단계: 필수요청 서류 검증 완료 처리
        if result["success"] and result.get("verification_result", {}).get("status") == "verified":
            stage_result = user_stage_service.complete_document_verification(db, current_user.user_code)
            if stage_result["success"]:
                print(f"User {current_user.user_code} completed document verification stage")
        
        return DocumentUploadResponse(
            success=result["success"],
            message=result["message"],
            document_id=result["document_id"],
            status=result["status"],
            verification_result=result.get("verification_result")
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Document upload API error: {str(e)}")
        raise HTTPException(status_code=500, detail="서류 업로드 중 오류가 발생했습니다.")

@router.get("/status/{document_id}", response_model=DocumentStatusResponse)
async def get_document_status(
    document_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    서류 검증 상태 조회
    """
    try:
        logger.info(f"Document status request: user={current_user.user_code}, document_id={document_id}")
        
        result = await document_verification_service.get_document_status(
            user_code=current_user.user_code,
            document_id=document_id,
            db=db
        )
        
        return DocumentStatusResponse(**result)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Document status API error: {str(e)}")
        raise HTTPException(status_code=500, detail="서류 상태 조회 중 오류가 발생했습니다.")

@router.get("/list", response_model=DocumentListResponse)
async def list_user_documents(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    사용자의 모든 서류 목록 조회
    """
    try:
        logger.info(f"Document list request: user={current_user.user_code}")
        
        result = await document_verification_service.list_user_documents(
            user_code=current_user.user_code,
            db=db
        )
        
        return DocumentListResponse(**result)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Document list API error: {str(e)}")
        raise HTTPException(status_code=500, detail="서류 목록 조회 중 오류가 발생했습니다.")

@router.post("/verify")
async def verify_document_manually(
    request: DocumentVerificationRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    수동 서류 검증 (관리자용)
    """
    try:
        logger.info(f"Manual verification request: user={current_user.user_code}, document_id={request.document_id}")
        
        # 관리자 권한 확인 (실제 구현에서는 권한 체크 로직 필요)
        # if not is_admin(current_user):
        #     raise HTTPException(status_code=403, detail="관리자 권한이 필요합니다.")
        
        # 수동 검증 로직 구현
        # 현재는 기본 검증 서비스 호출
        result = await document_verification_service.get_document_status(
            user_code=request.user_code,
            document_id=request.document_id,
            db=db
        )
        
        return {
            "success": True,
            "message": "서류 검증이 완료되었습니다.",
            "document_id": request.document_id,
            "verification_result": result
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Manual verification API error: {str(e)}")
        raise HTTPException(status_code=500, detail="수동 검증 중 오류가 발생했습니다.")

@router.delete("/delete/{document_id}")
async def delete_document(
    document_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    서류 삭제 (소프트 삭제)
    """
    try:
        logger.info(f"Document delete request: user={current_user.user_code}, document_id={document_id}")
        
        from app.models.user_documents import UserDocuments
        from datetime import datetime
        
        # 서류 조회
        document = db.query(UserDocuments).filter(
            UserDocuments.document_id == document_id,
            UserDocuments.user_code == current_user.user_code,
            UserDocuments.deleted_at.is_(None)
        ).first()
        
        if not document:
            raise HTTPException(status_code=404, detail="서류를 찾을 수 없습니다.")
        
        # 소프트 삭제 - deleted_at 설정
        document.deleted_at = datetime.utcnow()
        db.commit()
        
        # 로그 기록
        await document_verification_service._log_action(
            db, current_user.user_code, document_id, "DELETED",
            {"reason": "user_request"}
        )
        
        return {
            "success": True,
            "message": "서류가 성공적으로 삭제되었습니다.",
            "document_id": document_id
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Document delete API error: {str(e)}")
        raise HTTPException(status_code=500, detail="서류 삭제 중 오류가 발생했습니다.")

@router.get("/logs")
async def get_verification_logs(
    document_id: Optional[str] = None,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    서류 검증 로그 조회 (관리자용)
    """
    try:
        logger.info(f"Verification logs request: user={current_user.user_code}, document_id={document_id}")
        
        # 관리자 권한 확인 (실제 구현에서는 권한 체크 로직 필요)
        # if not is_admin(current_user):
        #     raise HTTPException(status_code=403, detail="관리자 권한이 필요합니다.")
        
        from app.models.user_documents import DocumentVerificationLog
        
        query = db.query(DocumentVerificationLog)
        
        if document_id:
            query = query.filter(DocumentVerificationLog.document_id == document_id)
        
        logs = query.order_by(DocumentVerificationLog.created_at.desc()).limit(limit).all()
        
        log_list = []
        for log in logs:
            log_list.append({
                "log_id": log.log_id,
                "user_code": log.user_code,
                "document_id": log.document_id,
                "action": log.action,
                "action_detail": log.action_detail,
                "ip_address": log.ip_address,
                "user_agent": log.user_agent,
                "created_at": log.created_at.isoformat()
            })
        
        return {
            "success": True,
            "logs": log_list,
            "total_count": len(log_list)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Verification logs API error: {str(e)}")
        raise HTTPException(status_code=500, detail="로그 조회 중 오류가 발생했습니다.") 