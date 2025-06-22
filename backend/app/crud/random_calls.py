from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from typing import List, Optional
from ..models.random_calls import RandomCalls
from ..schemas.random_calls import RandomCallsCreate, RandomCallsUpdate


def create_random_call(db: Session, random_call: RandomCallsCreate) -> RandomCalls:
    db_random_call = RandomCalls(**random_call.dict())
    db.add(db_random_call)
    db.commit()
    db.refresh(db_random_call)
    return db_random_call


def get_random_call(db: Session, call_id: int) -> Optional[RandomCalls]:
    return db.query(RandomCalls).filter(RandomCalls.id == call_id).first()


def get_random_calls_by_user_id(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[RandomCalls]:
    return db.query(RandomCalls).filter(or_(RandomCalls.caller_id == user_id, RandomCalls.receiver_id == user_id)).offset(skip).limit(limit).all()


def get_random_calls_by_status(db: Session, call_status: str, skip: int = 0, limit: int = 100) -> List[RandomCalls]:
    return db.query(RandomCalls).filter(RandomCalls.call_status == call_status).offset(skip).limit(limit).all()


def get_random_calls(db: Session, skip: int = 0, limit: int = 100) -> List[RandomCalls]:
    return db.query(RandomCalls).offset(skip).limit(limit).all()


def update_random_call(db: Session, call_id: int, random_call: RandomCallsUpdate) -> Optional[RandomCalls]:
    db_random_call = db.query(RandomCalls).filter(RandomCalls.id == call_id).first()
    if db_random_call:
        update_data = random_call.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_random_call, field, value)
        db.commit()
        db.refresh(db_random_call)
    return db_random_call


def delete_random_call(db: Session, call_id: int) -> bool:
    db_random_call = db.query(RandomCalls).filter(RandomCalls.id == call_id).first()
    if db_random_call:
        db.delete(db_random_call)
        db.commit()
        return True
    return False


def get_call_count_by_user_id(db: Session, user_id: int) -> int:
    """사용자별 랜덤 통화 개수를 조회합니다."""
    return db.query(RandomCalls).filter(or_(RandomCalls.caller_id == user_id, RandomCalls.receiver_id == user_id)).count()


def get_call_count_by_status(db: Session, call_status: str) -> int:
    """상태별 랜덤 통화 개수를 조회합니다."""
    return db.query(RandomCalls).filter(RandomCalls.call_status == call_status).count()


def get_recent_calls_by_user_id(db: Session, user_id: int, days: int = 30) -> List[RandomCalls]:
    """사용자의 최근 랜덤 통화 내역을 조회합니다."""
    from datetime import datetime, timedelta
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    return db.query(RandomCalls).filter(
        and_(or_(RandomCalls.caller_id == user_id, RandomCalls.receiver_id == user_id), RandomCalls.created_at >= cutoff_date)
    ).order_by(RandomCalls.created_at.desc()).all() 