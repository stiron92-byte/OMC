from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from app.models.faq import FAQ
from app.schemas.faq import FAQCreate, FAQUpdate

def get_all_faqs(db: Session, skip: int = 0, limit: int = 100, include_inactive: bool = False) -> List[FAQ]:
    """전체 FAQ 조회 (관리자용)"""
    query = db.query(FAQ)
    if not include_inactive:
        query = query.filter(FAQ.is_active == True)
    return query.order_by(FAQ.sort_order.asc(), FAQ.created_at.desc()).offset(skip).limit(limit).all()

def get_faq_by_id(db: Session, faq_id: int) -> Optional[FAQ]:
    """특정 FAQ 조회"""
    return db.query(FAQ).filter(FAQ.faq_id == faq_id).first()

def get_faqs_by_category(db: Session, category: str, skip: int = 0, limit: int = 100) -> List[FAQ]:
    """카테고리별 FAQ 조회 (사용자용 - 활성화된 것만)"""
    return db.query(FAQ).filter(
        FAQ.category == category,
        FAQ.is_active == True
    ).order_by(FAQ.sort_order.asc(), FAQ.created_at.desc()).offset(skip).limit(limit).all()

def get_faqs_count_by_category(db: Session, category: str) -> int:
    """카테고리별 FAQ 개수"""
    return db.query(FAQ).filter(
        FAQ.category == category,
        FAQ.is_active == True
    ).count()

def get_faq_categories(db: Session) -> List[str]:
    """FAQ 카테고리 목록 조회"""
    categories = db.query(FAQ.category).filter(
        FAQ.is_active == True,
        FAQ.category.isnot(None)
    ).distinct().all()
    return [cat[0] for cat in categories if cat[0]]

def create_faq(db: Session, faq: FAQCreate) -> FAQ:
    """FAQ 등록"""
    db_faq = FAQ(**faq.dict())
    db.add(db_faq)
    db.commit()
    db.refresh(db_faq)
    return db_faq

def update_faq(db: Session, faq_id: int, faq_update: FAQUpdate) -> Optional[FAQ]:
    """FAQ 수정 (부분 업데이트)"""
    db_faq = get_faq_by_id(db, faq_id)
    if not db_faq:
        return None
    
    update_data = faq_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_faq, field, value)
    
    db.commit()
    db.refresh(db_faq)
    return db_faq

def delete_faq(db: Session, faq_id: int) -> bool:
    """FAQ 삭제 (실제 삭제)"""
    db_faq = get_faq_by_id(db, faq_id)
    if not db_faq:
        return False
    
    db.delete(db_faq)
    db.commit()
    return True

def hide_faq(db: Session, faq_id: int) -> Optional[FAQ]:
    """FAQ 숨김처리 (is_active = False)"""
    db_faq = get_faq_by_id(db, faq_id)
    if not db_faq:
        return None
    
    db_faq.is_active = False
    db.commit()
    db.refresh(db_faq)
    return db_faq

def get_faqs_count(db: Session, include_inactive: bool = False) -> int:
    """FAQ 총 개수"""
    query = db.query(FAQ)
    if not include_inactive:
        query = query.filter(FAQ.is_active == True)
    return query.count() 