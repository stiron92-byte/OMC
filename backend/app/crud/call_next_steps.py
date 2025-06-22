from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from typing import List, Optional
from ..models.call_next_steps import CallNextSteps
from ..schemas.call_next_steps import CallNextStepsCreate, CallNextStepsUpdate


def create_call_next_step(db: Session, call_next_step: CallNextStepsCreate) -> CallNextSteps:
    db_call_next_step = CallNextSteps(**call_next_step.dict())
    db.add(db_call_next_step)
    db.commit()
    db.refresh(db_call_next_step)
    return db_call_next_step


def get_call_next_step(db: Session, next_step_id: int) -> Optional[CallNextSteps]:
    return db.query(CallNextSteps).filter(CallNextSteps.id == next_step_id).first()


def get_call_next_steps_by_call_id(db: Session, call_id: int, skip: int = 0, limit: int = 100) -> List[CallNextSteps]:
    return db.query(CallNextSteps).filter(CallNextSteps.call_id == call_id).offset(skip).limit(limit).all()


def get_call_next_steps_by_user_id(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[CallNextSteps]:
    return db.query(CallNextSteps).filter(CallNextSteps.user_id == user_id).offset(skip).limit(limit).all()


def get_call_next_steps_by_status(db: Session, status: str, skip: int = 0, limit: int = 100) -> List[CallNextSteps]:
    return db.query(CallNextSteps).filter(CallNextSteps.status == status).offset(skip).limit(limit).all()


def get_call_next_steps(db: Session, skip: int = 0, limit: int = 100) -> List[CallNextSteps]:
    return db.query(CallNextSteps).offset(skip).limit(limit).all()


def update_call_next_step(db: Session, next_step_id: int, call_next_step: CallNextStepsUpdate) -> Optional[CallNextSteps]:
    db_call_next_step = db.query(CallNextSteps).filter(CallNextSteps.id == next_step_id).first()
    if db_call_next_step:
        update_data = call_next_step.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_call_next_step, field, value)
        db.commit()
        db.refresh(db_call_next_step)
    return db_call_next_step


def delete_call_next_step(db: Session, next_step_id: int) -> bool:
    db_call_next_step = db.query(CallNextSteps).filter(CallNextSteps.id == next_step_id).first()
    if db_call_next_step:
        db.delete(db_call_next_step)
        db.commit()
        return True
    return False


def get_next_step_count_by_call_id(db: Session, call_id: int) -> int:
    """통화별 다음 단계 개수를 조회합니다."""
    return db.query(CallNextSteps).filter(CallNextSteps.call_id == call_id).count()


def get_next_step_count_by_user_id(db: Session, user_id: int) -> int:
    """사용자별 다음 단계 개수를 조회합니다."""
    return db.query(CallNextSteps).filter(CallNextSteps.user_id == user_id).count() 