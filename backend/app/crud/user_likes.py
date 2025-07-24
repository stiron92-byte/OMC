from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Dict
from app.models.user_likes import UserLikes
from app.models.users import Users

def get_user_likes_by_from_user(db: Session, from_user_code: str, skip: int = 0, limit: int = 100) -> List[UserLikes]:
    """내가 좋아요한 목록 조회"""
    return db.query(UserLikes).filter(
        UserLikes.from_user_code == from_user_code
    ).order_by(UserLikes.liked_at.desc()).offset(skip).limit(limit).all()

def get_user_likes_with_user_info(db: Session, from_user_code: str, skip: int = 0, limit: int = 100):
    """내가 좋아요한 목록 조회 (대상 사용자 정보 포함)"""
    likes = db.query(UserLikes, Users.name.label('to_user_name')).join(
        Users, UserLikes.to_user_code == Users.user_code
    ).filter(
        UserLikes.from_user_code == from_user_code
    ).order_by(UserLikes.liked_at.desc()).offset(skip).limit(limit).all()
    
    return likes

def get_user_likes_count_by_from_user(db: Session, from_user_code: str) -> int:
    """내가 좋아요한 총 개수"""
    return db.query(UserLikes).filter(
        UserLikes.from_user_code == from_user_code
    ).count()

def get_user_likes_count_by_to_user(db: Session, to_user_code: str) -> int:
    """내가 받은 좋아요 총 개수"""
    return db.query(UserLikes).filter(
        UserLikes.to_user_code == to_user_code
    ).count()

def get_user_likes_count_by_type(db: Session, from_user_code: str) -> Dict[str, int]:
    """내가 보낸 좋아요 타입별 개수"""
    result = db.query(
        UserLikes.like_type,
        func.count(UserLikes.like_id).label('count')
    ).filter(
        UserLikes.from_user_code == from_user_code
    ).group_by(UserLikes.like_type).all()
    
    return {row.like_type: row.count for row in result}

def get_user_likes_received_with_user_info(db: Session, to_user_code: str, skip: int = 0, limit: int = 100):
    """내가 받은 좋아요 목록 조회 (보낸 사용자 정보 포함)"""
    likes = db.query(UserLikes, Users.name.label('from_user_name')).join(
        Users, UserLikes.from_user_code == Users.user_code
    ).filter(
        UserLikes.to_user_code == to_user_code
    ).order_by(UserLikes.liked_at.desc()).offset(skip).limit(limit).all()
    
    return likes 