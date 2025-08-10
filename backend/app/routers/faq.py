from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.crud.faq import (
    get_all_faqs, get_faq_by_id, create_faq, update_faq,
    delete_faq, hide_faq, get_faqs_count, get_faqs_by_category,
    get_faqs_count_by_category, get_faq_categories
)
from app.schemas.faq import FAQCreate, FAQUpdate, FAQResponse, FAQListResponse, FAQCategoryResponse, FAQCategoriesResponse

router = APIRouter()

@router.get("/admin/faq", response_model=FAQListResponse, tags=["관리자 FAQ"])
def get_all_faqs_api(
    skip: int = Query(0, ge=0, description="건너뛸 항목 수"),
    limit: int = Query(100, ge=1, le=1000, description="가져올 항목 수"),
    include_inactive: bool = Query(False, description="비활성화된 FAQ 포함 여부"),
    db: Session = Depends(get_db)
):
    """전체 FAQ 조회 (관리자용)"""
    total_count = get_faqs_count(db, include_inactive)
    faqs = get_all_faqs(db, skip, limit, include_inactive)
    return FAQListResponse(total_count=total_count, faqs=faqs)

@router.get("/admin/faq/{faq_id}", response_model=FAQResponse, tags=["관리자 FAQ"])
def get_faq_by_id_api(faq_id: int, db: Session = Depends(get_db)):
    """특정 FAQ 조회"""
    faq = get_faq_by_id(db, faq_id)
    if not faq:
        raise HTTPException(status_code=404, detail="FAQ를 찾을 수 없습니다")
    return faq

@router.post("/admin/faq", response_model=FAQResponse, tags=["관리자 FAQ"])
def create_faq_api(faq: FAQCreate, db: Session = Depends(get_db)):
    """FAQ 등록"""
    return create_faq(db, faq)

@router.put("/admin/faq/{faq_id}", response_model=FAQResponse, tags=["관리자 FAQ"])
def update_faq_api(faq_id: int, faq_update: FAQUpdate, db: Session = Depends(get_db)):
    """FAQ 수정 (부분 업데이트)"""
    faq = update_faq(db, faq_id, faq_update)
    if not faq:
        raise HTTPException(status_code=404, detail="FAQ를 찾을 수 없습니다")
    return faq

@router.delete("/admin/faq/{faq_id}", tags=["관리자 FAQ"])
def delete_faq_api(faq_id: int, db: Session = Depends(get_db)):
    """FAQ 삭제 (실제 삭제)"""
    success = delete_faq(db, faq_id)
    if not success:
        raise HTTPException(status_code=404, detail="FAQ를 찾을 수 없습니다")
    return {"message": "FAQ가 삭제되었습니다"}

@router.put("/admin/faq/{faq_id}/hide", response_model=FAQResponse, tags=["관리자 FAQ"])
def hide_faq_api(faq_id: int, db: Session = Depends(get_db)):
    """FAQ 숨김처리 (is_active = False)"""
    faq = hide_faq(db, faq_id)
    if not faq:
        raise HTTPException(status_code=404, detail="FAQ를 찾을 수 없습니다")
    return faq

# 사용자용 FAQ API
@router.get("/faq/categories", response_model=FAQCategoriesResponse, tags=["FAQ"])
def get_faq_categories_api(db: Session = Depends(get_db)):
    """FAQ 카테고리 목록 조회"""
    categories = get_faq_categories(db)
    return FAQCategoriesResponse(categories=categories)

@router.get("/faq/category/{category}", response_model=FAQCategoryResponse, tags=["FAQ"])
def get_faqs_by_category_api(
    category: str,
    skip: int = Query(0, ge=0, description="건너뛸 항목 수"),
    limit: int = Query(100, ge=1, le=1000, description="가져올 항목 수"),
    db: Session = Depends(get_db)
):
    """카테고리별 FAQ 조회 (사용자용)"""
    total_count = get_faqs_count_by_category(db, category)
    faqs = get_faqs_by_category(db, category, skip, limit)
    return FAQCategoryResponse(total_count=total_count, category=category, faqs=faqs) 