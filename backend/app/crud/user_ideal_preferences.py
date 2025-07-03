from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Optional
from app.models.user_ideal_preferences import UserIdealPreferences
from app.schemas.user_ideal_preferences import UserIdealPreferencesCreate, UserIdealPreferencesUpdate


def create_user_ideal_preferences(db: Session, user_ideal_preferences: UserIdealPreferencesCreate) -> UserIdealPreferences:
    """사용자 이상형 선호도 생성"""
    db_user_ideal_preferences = UserIdealPreferences(**user_ideal_preferences.model_dump())
    db.add(db_user_ideal_preferences)
    db.commit()
    db.refresh(db_user_ideal_preferences)
    return db_user_ideal_preferences


def get_user_ideal_preferences(db: Session, preference_id: int) -> Optional[UserIdealPreferences]:
    """ID로 이상형 선호도 조회"""
    return db.query(UserIdealPreferences).filter(UserIdealPreferences.preference_id == preference_id).first()


def get_user_ideal_preferences_by_user(db: Session, user_code: str) -> List[UserIdealPreferences]:
    """사용자 코드로 이상형 선호도 조회"""
    return db.query(UserIdealPreferences).filter(UserIdealPreferences.user_code == user_code).order_by(UserIdealPreferences.priority_order).all()


def get_all_user_ideal_preferences(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserIdealPreferences]:
    """모든 사용자 이상형 선호도 조회"""
    return db.query(UserIdealPreferences).offset(skip).limit(limit).all()


def update_user_ideal_preferences(
    db: Session, 
    preference_id: int, 
    user_ideal_preferences_update: UserIdealPreferencesUpdate
) -> Optional[UserIdealPreferences]:
    """사용자 이상형 선호도 업데이트"""
    db_user_ideal_preferences = get_user_ideal_preferences(db, preference_id)
    if db_user_ideal_preferences:
        update_data = user_ideal_preferences_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_user_ideal_preferences, field, value)
        db.commit()
        db.refresh(db_user_ideal_preferences)
    return db_user_ideal_preferences


def delete_user_ideal_preferences(db: Session, preference_id: int) -> bool:
    """사용자 이상형 선호도 삭제"""
    db_user_ideal_preferences = get_user_ideal_preferences(db, preference_id)
    if db_user_ideal_preferences:
        db.delete(db_user_ideal_preferences)
        db.commit()
        return True
    return False


def get_active_user_ideal_preferences(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserIdealPreferences]:
    """활성 사용자 이상형 선호도 조회"""
    return db.query(UserIdealPreferences).filter(
        UserIdealPreferences.is_active == True
    ).offset(skip).limit(limit).all()


def get_preferences_by_location(
    db: Session, 
    location: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserIdealPreferences]:
    """지역별 이상형 선호도 조회"""
    return db.query(UserIdealPreferences).filter(
        UserIdealPreferences.location == location
    ).offset(skip).limit(limit).all()


def get_preferences_by_personality_type(
    db: Session, 
    personality_type: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserIdealPreferences]:
    """성격 유형별 이상형 선호도 조회"""
    return db.query(UserIdealPreferences).filter(
        UserIdealPreferences.personality_type == personality_type
    ).offset(skip).limit(limit).all()


def get_preferences_by_age_range(
    db: Session, 
    min_age: int, 
    max_age: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserIdealPreferences]:
    """나이 범위별 이상형 선호도 조회"""
    return db.query(UserIdealPreferences).filter(
        and_(
            UserIdealPreferences.age_min >= min_age,
            UserIdealPreferences.age_max <= max_age
        )
    ).offset(skip).limit(limit).all()


def get_preferences_by_height_range(
    db: Session, 
    min_height: int, 
    max_height: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserIdealPreferences]:
    """키 범위별 이상형 선호도 조회"""
    return db.query(UserIdealPreferences).filter(
        and_(
            UserIdealPreferences.height_min >= min_height,
            UserIdealPreferences.height_max <= max_height
        )
    ).offset(skip).limit(limit).all()


def get_user_ideal_preferences_by_field(
    db: Session, 
    user_code: str,
    field_code: str
) -> Optional[UserIdealPreferences]:
    """사용자 코드와 필드 코드로 이상형 선호도 조회"""
    return db.query(UserIdealPreferences).filter(
        and_(
            UserIdealPreferences.user_code == user_code,
            UserIdealPreferences.field_code == field_code
        )
    ).first()


def delete_user_ideal_preferences_by_user(db: Session, user_code: str) -> bool:
    """사용자의 모든 이상형 선호도 삭제"""
    preferences = get_user_ideal_preferences_by_user(db, user_code)
    if preferences:
        for preference in preferences:
            db.delete(preference)
        db.commit()
        return True
    return False 