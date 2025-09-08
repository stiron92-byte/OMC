from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.user_notifications import UserNotificationCreate, UserNotification, UserNotificationUpdate
from app.crud.user_notifications import (
    create_user_notification, 
    get_all_user_notifications, 
    get_user_notification, 
    update_user_notification, 
    delete_user_notification,
    get_user_notifications_by_user_code,
    get_unread_notifications_by_user_code,
    mark_notification_as_read,
    mark_all_notifications_as_read,
    get_notification_count_by_user_code
)
from app.database import get_db

router = APIRouter(prefix="/user_notifications", tags=["user_notifications"])

@router.post("/", response_model=UserNotification)
def create_notification(notification: UserNotificationCreate, db: Session = Depends(get_db)):
    return create_user_notification(db, notification)

@router.get("/", response_model=List[UserNotification])
def read_notifications(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return get_all_user_notifications(db, skip=skip, limit=limit)

@router.get("/{notification_id}", response_model=UserNotification)
def read_notification(notification_id: int, db: Session = Depends(get_db)):
    notification = get_user_notification(db, notification_id)
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    return notification

@router.put("/{notification_id}", response_model=UserNotification)
def update_notification(notification_id: int, notification: UserNotificationUpdate, db: Session = Depends(get_db)):
    updated_notification = update_user_notification(db, notification_id, notification)
    if not updated_notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    return updated_notification

@router.delete("/{notification_id}", response_model=dict)
def delete_notification(notification_id: int, db: Session = Depends(get_db)):
    success = delete_user_notification(db, notification_id)
    if not success:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {"message": "Notification deleted successfully"}

# 사용자별 알림 조회 API들
@router.get("/user/{user_code}", response_model=List[UserNotification])
def get_user_notifications(
    user_code: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """특정 사용자의 모든 알림 조회"""
    return get_user_notifications_by_user_code(db, user_code, skip, limit)

@router.get("/user/{user_code}/unread", response_model=List[UserNotification])
def get_unread_notifications(
    user_code: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """특정 사용자의 읽지 않은 알림 조회"""
    return get_unread_notifications_by_user_code(db, user_code, skip, limit)

@router.get("/user/{user_code}/count")
def get_notification_count(
    user_code: str,
    unread_only: bool = False,
    db: Session = Depends(get_db)
):
    """특정 사용자의 알림 개수 조회"""
    count = get_notification_count_by_user_code(db, user_code, unread_only)
    return {
        "user_code": user_code,
        "total_count": count,
        "unread_only": unread_only
    }

@router.put("/{notification_id}/read")
def mark_as_read(notification_id: int, db: Session = Depends(get_db)):
    """특정 알림을 읽음 상태로 변경"""
    success = mark_notification_as_read(db, notification_id)
    if not success:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {"message": "Notification marked as read", "notification_id": notification_id}

@router.put("/user/{user_code}/read-all")
def mark_all_as_read(user_code: str, db: Session = Depends(get_db)):
    """특정 사용자의 모든 알림을 읽음 상태로 변경"""
    count = mark_all_notifications_as_read(db, user_code)
    return {
        "message": f"Marked {count} notifications as read",
        "user_code": user_code,
        "updated_count": count
    } 