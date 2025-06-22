from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.user_notifications import UserNotificationCreate, UserNotification, UserNotificationUpdate
from app.crud.user_notifications import create_user_notification, get_all_user_notifications, get_user_notification, update_user_notification, delete_user_notification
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