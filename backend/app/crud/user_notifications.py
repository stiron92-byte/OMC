from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Optional
from app.models.user_notifications import UserNotifications
from app.schemas.user_notifications import UserNotificationCreate, UserNotificationUpdate


def create_user_notification(db: Session, user_notification: UserNotificationCreate) -> UserNotifications:
    """사용자 알림 생성"""
    db_user_notification = UserNotifications(**user_notification.model_dump())
    db.add(db_user_notification)
    db.commit()
    db.refresh(db_user_notification)
    return db_user_notification


def get_user_notification(db: Session, notification_id: int) -> Optional[UserNotifications]:
    """알림 ID로 알림 조회"""
    return db.query(UserNotifications).filter(UserNotifications.notification_id == notification_id).first()


def get_user_notifications_by_user_code(
    db: Session, 
    user_code: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserNotifications]:
    """사용자 코드로 알림 목록 조회"""
    return db.query(UserNotifications).filter(
        and_(UserNotifications.user_code == user_code, UserNotifications.is_active == True)
    ).order_by(UserNotifications.created_at.desc()).offset(skip).limit(limit).all()


def get_unread_notifications_by_user_code(
    db: Session, 
    user_code: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserNotifications]:
    """사용자의 읽지 않은 알림 목록 조회"""
    return db.query(UserNotifications).filter(
        and_(
            UserNotifications.user_code == user_code, 
            UserNotifications.status == "unread",
            UserNotifications.is_active == True
        )
    ).order_by(UserNotifications.created_at.desc()).offset(skip).limit(limit).all()


def get_notifications_by_type(
    db: Session, 
    user_code: str, 
    notification_type: str,
    skip: int = 0, 
    limit: int = 100
) -> List[UserNotifications]:
    """알림 타입별로 조회"""
    return db.query(UserNotifications).filter(
        and_(
            UserNotifications.user_code == user_code,
            UserNotifications.notification_type == notification_type,
            UserNotifications.is_active == True
        )
    ).order_by(UserNotifications.created_at.desc()).offset(skip).limit(limit).all()


def get_all_user_notifications(db: Session, skip: int = 0, limit: int = 100) -> List[UserNotifications]:
    """모든 알림 조회 (관리자용)"""
    return db.query(UserNotifications).filter(
        UserNotifications.is_active == True
    ).order_by(UserNotifications.created_at.desc()).offset(skip).limit(limit).all()


def update_user_notification(
    db: Session, 
    notification_id: int, 
    user_notification: UserNotificationUpdate
) -> Optional[UserNotifications]:
    """알림 정보 업데이트"""
    db_user_notification = get_user_notification(db, notification_id)
    if db_user_notification:
        update_data = user_notification.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_user_notification, field, value)
        db.commit()
        db.refresh(db_user_notification)
    return db_user_notification


def delete_user_notification(db: Session, notification_id: int) -> bool:
    """알림 삭제 (비활성화)"""
    db_user_notification = get_user_notification(db, notification_id)
    if db_user_notification:
        db_user_notification.is_active = False
        db.commit()
        return True
    return False


def mark_notification_as_read(db: Session, notification_id: int) -> bool:
    """알림을 읽음 상태로 변경"""
    db_user_notification = get_user_notification(db, notification_id)
    if db_user_notification:
        db_user_notification.status = "read"
        db.commit()
        return True
    return False


def mark_all_notifications_as_read(db: Session, user_code: str) -> int:
    """사용자의 모든 알림을 읽음 상태로 변경"""
    result = db.query(UserNotifications).filter(
        and_(
            UserNotifications.user_code == user_code,
            UserNotifications.status == "unread",
            UserNotifications.is_active == True
        )
    ).update({"status": "read"})
    db.commit()
    return result


def get_notification_count_by_user_code(db: Session, user_code: str, unread_only: bool = False) -> int:
    """사용자의 알림 개수 조회"""
    query = db.query(UserNotifications).filter(
        and_(UserNotifications.user_code == user_code, UserNotifications.is_active == True)
    )
    
    if unread_only:
        query = query.filter(UserNotifications.status == "unread")
    
    return query.count() 