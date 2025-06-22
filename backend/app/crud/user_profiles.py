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