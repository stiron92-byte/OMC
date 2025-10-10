from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from typing import List, Optional
from ..models.random_calls import RandomCalls, CallStatus, NextAction
from ..schemas.random_calls import RandomCallsCreate, RandomCallsUpdate


def create_random_call(db: Session, random_call: RandomCallsCreate) -> RandomCalls:
    """랜덤 통화 생성"""
    db_random_call = RandomCalls(**random_call.dict())
    db.add(db_random_call)
    db.commit()
    db.refresh(db_random_call)
    return db_random_call


def get_random_call(db: Session, call_id: str) -> Optional[RandomCalls]:
    """call_id로 랜덤 통화 조회"""
    return db.query(RandomCalls).filter(RandomCalls.call_id == call_id).first()


def get_random_calls_by_user_code(db: Session, user_code: str, skip: int = 0, limit: int = 100) -> List[RandomCalls]:
    """사용자별 랜덤 통화 목록 조회"""
    return db.query(RandomCalls).filter(
        or_(RandomCalls.user1_code == user_code, RandomCalls.user2_code == user_code)
    ).offset(skip).limit(limit).all()


def get_random_calls_by_status(db: Session, call_status: CallStatus, skip: int = 0, limit: int = 100) -> List[RandomCalls]:
    """상태별 랜덤 통화 목록 조회"""
    return db.query(RandomCalls).filter(RandomCalls.call_status == call_status).offset(skip).limit(limit).all()


def get_random_calls(db: Session, skip: int = 0, limit: int = 100) -> List[RandomCalls]:
    """모든 랜덤 통화 조회"""
    return db.query(RandomCalls).offset(skip).limit(limit).all()


def update_random_call(db: Session, call_id: str, random_call: RandomCallsUpdate) -> Optional[RandomCalls]:
    """랜덤 통화 업데이트"""
    db_random_call = db.query(RandomCalls).filter(RandomCalls.call_id == call_id).first()
    if db_random_call:
        update_data = random_call.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_random_call, field, value)
        db.commit()
        db.refresh(db_random_call)
    return db_random_call


def delete_random_call(db: Session, call_id: str) -> bool:
    """랜덤 통화 삭제"""
    db_random_call = db.query(RandomCalls).filter(RandomCalls.call_id == call_id).first()
    if db_random_call:
        db.delete(db_random_call)
        db.commit()
        return True
    return False


def get_active_calls_by_user(db: Session, user_code: str) -> List[RandomCalls]:
    """사용자의 활성 통화 조회 (진행 중인 통화)"""
    return db.query(RandomCalls).filter(
        and_(
            or_(RandomCalls.user1_code == user_code, RandomCalls.user2_code == user_code),
            RandomCalls.call_status.in_([CallStatus.SCHEDULED, CallStatus.COMPLETED])
        )
    ).all()


def get_pending_calls(db: Session, limit: int = 100) -> List[RandomCalls]:
    """대기 중인 통화 목록 조회"""
    return db.query(RandomCalls).filter(
        RandomCalls.call_status == CallStatus.SCHEDULED
    ).limit(limit).all()


def update_call_status(db: Session, call_id: str, status: CallStatus, ended_by_user_code: Optional[str] = None) -> Optional[RandomCalls]:
    """통화 상태 업데이트"""
    db_random_call = db.query(RandomCalls).filter(RandomCalls.call_id == call_id).first()
    if db_random_call:
        db_random_call.call_status = status
        if ended_by_user_code:
            db_random_call.ended_by_user_code = ended_by_user_code
        if status == CallStatus.COMPLETED or status == CallStatus.ENDED_BY_USER:
            from datetime import datetime
            db_random_call.ended_at = datetime.utcnow()
        db.commit()
        db.refresh(db_random_call)
    return db_random_call 