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
    """ID로 사용자 알림 조회"""
    return db.query(UserNotifications).filter(UserNotifications.id == notification_id).first()


def get_user_notifications_by_user(
    db: Session, 
    user_id: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserNotifications]:
    """사용자의 모든 알림 조회"""
    return db.query(UserNotifications).filter(
        UserNotifications.user_id == user_id
    ).offset(skip).limit(limit).all()


def get_unread_user_notifications(
    db: Session, 
    user_id: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserNotifications]:
    """사용자의 읽지 않은 알림 조회"""
    return db.query(UserNotifications).filter(
        and_(
            UserNotifications.user_id == user_id,
            UserNotifications.status == "unread"
        )
    ).offset(skip).limit(limit).all()


def get_notifications_by_type(
    db: Session, 
    user_id: int, 
    notification_type: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserNotifications]:
    """사용자의 특정 타입 알림 조회"""
    return db.query(UserNotifications).filter(
        and_(
            UserNotifications.user_id == user_id,
            UserNotifications.notification_type == notification_type
        )
    ).offset(skip).limit(limit).all()


def get_all_user_notifications(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserNotifications]:
    """모든 사용자 알림 조회"""
    return db.query(UserNotifications).offset(skip).limit(limit).all()


def update_user_notification(
    db: Session, 
    notification_id: int, 
    user_notification_update: UserNotificationUpdate
) -> Optional[UserNotifications]:
    """사용자 알림 업데이트"""
    db_user_notification = get_user_notification(db, notification_id)
    if db_user_notification:
        update_data = user_notification_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_user_notification, field, value)
        db.commit()
        db.refresh(db_user_notification)
    return db_user_notification


def delete_user_notification(db: Session, notification_id: int) -> bool:
    """사용자 알림 삭제"""
    db_user_notification = get_user_notification(db, notification_id)
    if db_user_notification:
        db.delete(db_user_notification)
        db.commit()
        return True
    return False


def mark_notification_as_read(
    db: Session, 
    notification_id: int
) -> Optional[UserNotifications]:
    """알림을 읽음 상태로 변경"""
    db_user_notification = get_user_notification(db, notification_id)
    if db_user_notification:
        db_user_notification.status = "read"
        db.commit()
        db.refresh(db_user_notification)
    return db_user_notification


def mark_all_notifications_as_read(
    db: Session, 
    user_id: int
) -> int:
    """사용자의 모든 알림을 읽음 상태로 변경"""
    result = db.query(UserNotifications).filter(
        and_(
            UserNotifications.user_id == user_id,
            UserNotifications.status == "unread"
        )
    ).update({"status": "read"})
    db.commit()
    return result


def get_active_user_notifications(
    db: Session, 
    user_id: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserNotifications]:
    """사용자의 활성 알림 조회"""
    return db.query(UserNotifications).filter(
        and_(
            UserNotifications.user_id == user_id,
            UserNotifications.is_active == True
        )
    ).offset(skip).limit(limit).all()


def get_notifications_by_related_id(
    db: Session, 
    related_id: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserNotifications]:
    """관련 ID별 알림 조회"""
    return db.query(UserNotifications).filter(
        UserNotifications.related_id == related_id
    ).offset(skip).limit(limit).all() 