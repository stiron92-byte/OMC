from sqlalchemy.orm import Session
from app.models.user_profiles import UserProfiles
from app.schemas.user_profiles import UserProfileCreate, UserProfileUpdate
from typing import List, Optional

def create_user_profile(db: Session, profile: UserProfileCreate) -> UserProfiles:
    db_profile = UserProfiles(**profile.dict())
    db.add(db_profile)
    db.commit()
    db.refresh(db_profile)
    return db_profile

def get_user_profile(db: Session, profile_id: int) -> Optional[UserProfiles]:
    return db.query(UserProfiles).filter(UserProfiles.profile_id == profile_id).first()

def get_user_profiles(db: Session, skip: int = 0, limit: int = 100) -> List[UserProfiles]:
    return db.query(UserProfiles).offset(skip).limit(limit).all()

def update_user_profile(db: Session, profile_id: int, profile_update: UserProfileUpdate) -> Optional[UserProfiles]:
    db_profile = db.query(UserProfiles).filter(UserProfiles.profile_id == profile_id).first()
    if not db_profile:
        return None
    for field, value in profile_update.dict(exclude_unset=True).items():
        setattr(db_profile, field, value)
    db.commit()
    db.refresh(db_profile)
    return db_profile

def delete_user_profile(db: Session, profile_id: int) -> bool:
    db_profile = db.query(UserProfiles).filter(UserProfiles.profile_id == profile_id).first()
    if not db_profile:
        return False
    db.delete(db_profile)
    db.commit()
    return True

def get_user_profile_by_code(db: Session, user_code: str) -> Optional[UserProfiles]:
    """user_code로 사용자 프로필 조회"""
    return db.query(UserProfiles).filter(UserProfiles.user_code == user_code).first()

def get_user_profile_with_display_names(db: Session, user_code: str) -> Optional[dict]:
    """user_code로 사용자 프로필과 표시명을 함께 조회"""
    from app.models.users import Users
    from app.crud.mypage import (
        get_job_display_name_by_code, 
        get_location_display_name_by_code,
        get_age_from_birthdate
    )
    
    # 사용자 기본 정보 조회
    user = db.query(Users).filter(Users.user_code == user_code).first()
    if not user:
        return None
    
    # 프로필 정보 조회
    profile = db.query(UserProfiles).filter(UserProfiles.user_code == user_code).first()
    if not profile:
        return None
    
    # 나이 계산
    age = get_age_from_birthdate(user.birthdate) if user.birthdate else None
    
    return {
        "user_code": user_code,
        "name": user.name,
        "age": age,
        "gender": user.gender,
        "height": profile.height,
        "weight": profile.weight,
        "location": get_location_display_name_by_code(db, profile.location) if profile.location else None,
        "financial_status": profile.financial_status,
        "religion": profile.religion,
        "drinking": profile.drinking,
        "smoking": profile.smoking,
        "marital_status": profile.marital_status,
        "children": profile.children,
        "education": profile.education,
        "income": profile.income,
        "job": get_job_display_name_by_code(db, profile.job) if profile.job else None,
        "hobby": profile.hobby,
        "profile_photo_url": profile.profile_photo_url,
        "id_photo_url": profile.id_photo_url,
        "photo_match_result": profile.photo_match_result
    } 