from sqlalchemy.orm import Session
from app.models.users import Users
from app.schemas.user import UserCreate, UserUpdate
from typing import List, Optional
from datetime import datetime

def create_user(db: Session, user: UserCreate) -> Users:
    db_user = Users(
        name=user.name,
        phone_number=user.phone_number,
        gender=user.gender,
        birthdate=user.birthdate,
        created_at=datetime.utcnow()
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def get_user(db: Session, user_id: int) -> Optional[Users]:
    return db.query(Users).filter(Users.user_id == user_id).first()

def get_users(db: Session, skip: int = 0, limit: int = 100) -> List[Users]:
    return db.query(Users).offset(skip).limit(limit).all()

def update_user(db: Session, user_id: int, user_update: UserUpdate) -> Optional[Users]:
    db_user = db.query(Users).filter(Users.user_id == user_id).first()
    if not db_user:
        return None
    for field, value in user_update.dict(exclude_unset=True).items():
        setattr(db_user, field, value)
    db.commit()
    db.refresh(db_user)
    return db_user

def delete_user(db: Session, user_id: int) -> bool:
    db_user = db.query(Users).filter(Users.user_id == user_id).first()
    if not db_user:
        return False
    db.delete(db_user)
    db.commit()
    return True 