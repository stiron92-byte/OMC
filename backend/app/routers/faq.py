from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.crud.faq import (
    get_all_faqs, get_faq_by_id, create_faq, update_faq, 
    delete_faq, hide_faq, get_faqs_count
)
from app.schemas.faq import FAQCreate, FAQUpdate, FAQResponse, FAQListResponse

router = APIRouter()

@router.get("/admin/faq", response_model=FAQListResponse, tags=["관리자 FAQ"])
def get_all_faqs_api(
    skip: int = Query(0, ge=0, description="건너뛸 개수"),
    limit: int = Query(100, ge=1, le=1000, description="가져올 개수"),
    include_inactive: bool = Query(False, description="비활성화된 FAQ 포함 여부"),
    db: Session = Depends(get_db)
):
    """전체 FAQ 조회 (관리자용)"""
    faqs = get_all_faqs(db, skip=skip, limit=limit, include_inactive=include_inactive)
    total_count = get_faqs_count(db, include_inactive=include_inactive)
    
    return FAQListResponse(
        total_count=total_count,
        faqs=faqs
    )

@router.get("/admin/faq/{faq_id}", response_model=FAQResponse, tags=["관리자 FAQ"])
def get_faq_by_id_api(
    faq_id: int,
    db: Session = Depends(get_db)
):
    """특정 FAQ 조회 (관리자용)"""
    faq = get_faq_by_id(db, faq_id)
    if not faq:
        raise HTTPException(status_code=404, detail="FAQ not found")
    return faq

@router.post("/admin/faq", response_model=FAQResponse, tags=["관리자 FAQ"])
def create_faq_api(
    faq: FAQCreate,
    db: Session = Depends(get_db)
):
    """FAQ 등록 (관리자용)"""
    return create_faq(db, faq)

@router.put("/admin/faq/{faq_id}", response_model=FAQResponse, tags=["관리자 FAQ"])
def update_faq_api(
    faq_id: int,
    faq_update: FAQUpdate,
    db: Session = Depends(get_db)
):
    """FAQ 수정 (관리자용) - 부분 업데이트 지원"""
    updated_faq = update_faq(db, faq_id, faq_update)
    if not updated_faq:
        raise HTTPException(status_code=404, detail="FAQ not found")
    return updated_faq

@router.delete("/admin/faq/{faq_id}", tags=["관리자 FAQ"])
def delete_faq_api(
    faq_id: int,
    db: Session = Depends(get_db)
):
    """FAQ 삭제 (관리자용) - 실제 DB에서 삭제"""
    success = delete_faq(db, faq_id)
    if not success:
        raise HTTPException(status_code=404, detail="FAQ not found")
    return {"message": "FAQ deleted successfully"}

@router.put("/admin/faq/{faq_id}/hide", response_model=FAQResponse, tags=["관리자 FAQ"])
def hide_faq_api(
    faq_id: int,
    db: Session = Depends(get_db)
):
    """FAQ 숨김처리 (관리자용) - is_active = False"""
    hidden_faq = hide_faq(db, faq_id)
    if not hidden_faq:
        raise HTTPException(status_code=404, detail="FAQ not found")
    return hidden_faq 