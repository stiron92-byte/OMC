from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Optional
from app.models.user_ideal_result import UserIdealResult
from app.schemas.user_ideal_result import UserIdealResultCreate, UserIdealResultUpdate


def create_user_ideal_result(db: Session, user_ideal_result: UserIdealResultCreate) -> UserIdealResult:
    """사용자 이상형 결과 생성"""
    db_user_ideal_result = UserIdealResult(**user_ideal_result.model_dump())
    db.add(db_user_ideal_result)
    db.commit()
    db.refresh(db_user_ideal_result)
    return db_user_ideal_result


def get_user_ideal_result(db: Session, result_id: int) -> Optional[UserIdealResult]:
    """ID로 사용자 이상형 결과 조회"""
    return db.query(UserIdealResult).filter(UserIdealResult.id == result_id).first()


def get_user_ideal_results_by_user(
    db: Session, 
    user_id: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserIdealResult]:
    """사용자의 모든 이상형 결과 조회"""
    return db.query(UserIdealResult).filter(
        UserIdealResult.user_id == user_id
    ).offset(skip).limit(limit).all()


def get_user_ideal_result_by_type(
    db: Session, 
    user_id: int, 
    ideal_type: str
) -> Optional[UserIdealResult]:
    """사용자의 특정 타입 이상형 결과 조회"""
    return db.query(UserIdealResult).filter(
        and_(
            UserIdealResult.user_id == user_id,
            UserIdealResult.ideal_type == ideal_type
        )
    ).first()


def get_all_user_ideal_results(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserIdealResult]:
    """모든 사용자 이상형 결과 조회"""
    return db.query(UserIdealResult).offset(skip).limit(limit).all()


def update_user_ideal_result(
    db: Session, 
    result_id: int, 
    user_ideal_result_update: UserIdealResultUpdate
) -> Optional[UserIdealResult]:
    """사용자 이상형 결과 업데이트"""
    db_user_ideal_result = get_user_ideal_result(db, result_id)
    if db_user_ideal_result:
        update_data = user_ideal_result_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_user_ideal_result, field, value)
        db.commit()
        db.refresh(db_user_ideal_result)
    return db_user_ideal_result


def delete_user_ideal_result(db: Session, result_id: int) -> bool:
    """사용자 이상형 결과 삭제"""
    db_user_ideal_result = get_user_ideal_result(db, result_id)
    if db_user_ideal_result:
        db.delete(db_user_ideal_result)
        db.commit()
        return True
    return False


def get_active_user_ideal_results(
    db: Session, 
    user_id: int
) -> List[UserIdealResult]:
    """사용자의 활성 이상형 결과 조회"""
    return db.query(UserIdealResult).filter(
        and_(
            UserIdealResult.user_id == user_id,
            UserIdealResult.is_active == True
        )
    ).all()


def get_ideal_results_by_type(
    db: Session, 
    ideal_type: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserIdealResult]:
    """이상형 타입별 결과 조회"""
    return db.query(UserIdealResult).filter(
        UserIdealResult.ideal_type == ideal_type
    ).offset(skip).limit(limit).all()


def get_ideal_results_by_score_range(
    db: Session, 
    min_score: float, 
    max_score: float, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserIdealResult]:
    """점수 범위별 이상형 결과 조회"""
    return db.query(UserIdealResult).filter(
        and_(
            UserIdealResult.ideal_score >= min_score,
            UserIdealResult.ideal_score <= max_score
        )
    ).offset(skip).limit(limit).all() 