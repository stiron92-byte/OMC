from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Optional
from app.models.user_decision import UserDecision
from app.schemas.user_decision import UserDecisionCreate, UserDecisionUpdate


def create_user_decision(db: Session, user_decision: UserDecisionCreate) -> UserDecision:
    """사용자 결정 생성"""
    db_user_decision = UserDecision(**user_decision.model_dump())
    db.add(db_user_decision)
    db.commit()
    db.refresh(db_user_decision)
    return db_user_decision


def get_user_decision(db: Session, decision_id: int) -> Optional[UserDecision]:
    """ID로 사용자 결정 조회"""
    return db.query(UserDecision).filter(UserDecision.id == decision_id).first()


def get_user_decisions_by_user(
    db: Session, 
    user_id: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserDecision]:
    """사용자의 모든 결정 조회"""
    return db.query(UserDecision).filter(
        UserDecision.user_id == user_id
    ).offset(skip).limit(limit).all()


def get_user_decisions_by_target_user(
    db: Session, 
    target_user_id: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserDecision]:
    """대상 사용자에 대한 모든 결정 조회"""
    return db.query(UserDecision).filter(
        UserDecision.target_user_id == target_user_id
    ).offset(skip).limit(limit).all()


def get_user_decision_by_users(
    db: Session, 
    user_id: int, 
    target_user_id: int
) -> Optional[UserDecision]:
    """특정 사용자 간의 결정 조회"""
    return db.query(UserDecision).filter(
        and_(
            UserDecision.user_id == user_id,
            UserDecision.target_user_id == target_user_id
        )
    ).first()


def get_all_user_decisions(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserDecision]:
    """모든 사용자 결정 조회"""
    return db.query(UserDecision).offset(skip).limit(limit).all()


def update_user_decision(
    db: Session, 
    decision_id: int, 
    user_decision_update: UserDecisionUpdate
) -> Optional[UserDecision]:
    """사용자 결정 업데이트"""
    db_user_decision = get_user_decision(db, decision_id)
    if db_user_decision:
        update_data = user_decision_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_user_decision, field, value)
        db.commit()
        db.refresh(db_user_decision)
    return db_user_decision


def delete_user_decision(db: Session, decision_id: int) -> bool:
    """사용자 결정 삭제"""
    db_user_decision = get_user_decision(db, decision_id)
    if db_user_decision:
        db.delete(db_user_decision)
        db.commit()
        return True
    return False


def get_active_user_decisions(
    db: Session, 
    user_id: int
) -> List[UserDecision]:
    """사용자의 활성 결정 조회"""
    return db.query(UserDecision).filter(
        and_(
            UserDecision.user_id == user_id,
            UserDecision.is_active == True
        )
    ).all()


def get_decisions_by_type(
    db: Session, 
    decision_type: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserDecision]:
    """결정 타입별 조회"""
    return db.query(UserDecision).filter(
        UserDecision.decision_type == decision_type
    ).offset(skip).limit(limit).all() 