from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.schemas.user_notifications import (
    UserNotification, 
    UserNotificationCreate, 
    UserNotificationUpdate,
    NotificationType,
    NotificationStatus
)
from app.crud import user_notifications as crud

router = APIRouter(prefix="/user-notifications", tags=["user-notifications"])


@router.post("/", response_model=UserNotification, summary="사용자 알림 생성")
def create_user_notification(
    user_notification: UserNotificationCreate,
    db: Session = Depends(get_db)
):
    """새로운 사용자 알림을 생성합니다."""
    return crud.create_user_notification(db=db, user_notification=user_notification)


@router.get("/{notification_id}", response_model=UserNotification, summary="사용자 알림 조회")
def read_user_notification(notification_id: int, db: Session = Depends(get_db)):
    """ID로 사용자 알림을 조회합니다."""
    db_user_notification = crud.get_user_notification(db, notification_id=notification_id)
    if db_user_notification is None:
        raise HTTPException(status_code=404, detail="사용자 알림을 찾을 수 없습니다")
    return db_user_notification


@router.get("/", response_model=List[UserNotification], summary="사용자 알림 목록 조회")
def read_user_notifications(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """모든 사용자 알림을 조회합니다."""
    user_notifications = crud.get_all_user_notifications(db, skip=skip, limit=limit)
    return user_notifications


@router.get("/user/{user_id}", response_model=List[UserNotification], summary="사용자의 알림 조회")
def read_user_notifications_by_user(
    user_id: int,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 사용자의 모든 알림을 조회합니다."""
    user_notifications = crud.get_user_notifications_by_user(
        db, user_id=user_id, skip=skip, limit=limit
    )
    return user_notifications


@router.get("/user/{user_id}/unread", response_model=List[UserNotification], summary="사용자의 읽지 않은 알림 조회")
def read_unread_user_notifications(
    user_id: int,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """사용자의 읽지 않은 알림을 조회합니다."""
    user_notifications = crud.get_unread_user_notifications(
        db, user_id=user_id, skip=skip, limit=limit
    )
    return user_notifications


@router.get("/user/{user_id}/type/{notification_type}", response_model=List[UserNotification], summary="사용자의 특정 타입 알림 조회")
def read_notifications_by_type(
    user_id: int,
    notification_type: NotificationType,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """사용자의 특정 타입 알림을 조회합니다."""
    user_notifications = crud.get_notifications_by_type(
        db, user_id=user_id, notification_type=notification_type, skip=skip, limit=limit
    )
    return user_notifications


@router.get("/user/{user_id}/active", response_model=List[UserNotification], summary="사용자의 활성 알림 조회")
def read_active_user_notifications(
    user_id: int,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """사용자의 활성 알림을 조회합니다."""
    user_notifications = crud.get_active_user_notifications(
        db, user_id=user_id, skip=skip, limit=limit
    )
    return user_notifications


@router.get("/related/{related_id}", response_model=List[UserNotification], summary="관련 ID별 알림 조회")
def read_notifications_by_related_id(
    related_id: int,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 관련 ID의 알림을 조회합니다."""
    user_notifications = crud.get_notifications_by_related_id(
        db, related_id=related_id, skip=skip, limit=limit
    )
    return user_notifications


@router.put("/{notification_id}", response_model=UserNotification, summary="사용자 알림 업데이트")
def update_user_notification(
    notification_id: int,
    user_notification_update: UserNotificationUpdate,
    db: Session = Depends(get_db)
):
    """사용자 알림을 업데이트합니다."""
    db_user_notification = crud.update_user_notification(
        db, notification_id=notification_id, user_notification_update=user_notification_update
    )
    if db_user_notification is None:
        raise HTTPException(status_code=404, detail="사용자 알림을 찾을 수 없습니다")
    return db_user_notification


@router.put("/{notification_id}/read", response_model=UserNotification, summary="알림 읽음 처리")
def mark_notification_as_read(notification_id: int, db: Session = Depends(get_db)):
    """알림을 읽음 상태로 변경합니다."""
    db_user_notification = crud.mark_notification_as_read(db, notification_id=notification_id)
    if db_user_notification is None:
        raise HTTPException(status_code=404, detail="사용자 알림을 찾을 수 없습니다")
    return db_user_notification


@router.put("/user/{user_id}/read-all", summary="모든 알림 읽음 처리")
def mark_all_notifications_as_read(user_id: int, db: Session = Depends(get_db)):
    """사용자의 모든 알림을 읽음 상태로 변경합니다."""
    count = crud.mark_all_notifications_as_read(db, user_id=user_id)
    return {"message": f"{count}개의 알림이 읽음 상태로 변경되었습니다"}


@router.delete("/{notification_id}", summary="사용자 알림 삭제")
def delete_user_notification(notification_id: int, db: Session = Depends(get_db)):
    """사용자 알림을 삭제합니다."""
    success = crud.delete_user_notification(db, notification_id=notification_id)
    if not success:
        raise HTTPException(status_code=404, detail="사용자 알림을 찾을 수 없습니다")
    return {"message": "사용자 알림이 성공적으로 삭제되었습니다"} 