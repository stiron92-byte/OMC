from fastapi import APIRouter, Depends, HTTPException, Query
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
from app.services.auth_service import get_current_user
from app.models.users import Users

router = APIRouter(prefix="/user-notifications", tags=["user-notifications"])

@router.post("/", response_model=UserNotification, summary="사용자 알림 생성")
def create_notification(
    notification: UserNotificationCreate, 
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """새로운 사용자 알림을 생성합니다."""
    return create_user_notification(db, notification)

@router.get("/", response_model=List[UserNotification], summary="사용자 알림 목록 조회")
def read_notifications(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """모든 사용자 알림을 조회합니다."""
    return get_all_user_notifications(db, skip=skip, limit=limit)

@router.get("/{notification_id}", response_model=UserNotification, summary="사용자 알림 조회")
def read_notification(notification_id: int, db: Session = Depends(get_db)):
    """ID로 사용자 알림을 조회합니다."""
    notification = get_user_notification(db, notification_id)
    if not notification:
        raise HTTPException(status_code=404, detail="사용자 알림을 찾을 수 없습니다")
    return notification

@router.put("/{notification_id}", response_model=UserNotification, summary="사용자 알림 업데이트")
def update_notification(
    notification_id: int, 
    notification: UserNotificationUpdate, 
    db: Session = Depends(get_db)
):
    """사용자 알림을 업데이트합니다."""
    updated_notification = update_user_notification(db, notification_id, notification)
    if not updated_notification:
        raise HTTPException(status_code=404, detail="사용자 알림을 찾을 수 없습니다")
    return updated_notification

@router.delete("/{notification_id}", summary="사용자 알림 삭제")
def delete_notification(
    notification_id: int, 
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """사용자 알림을 삭제합니다."""
    # 먼저 알림이 존재하는지 확인
    notification = get_user_notification(db, notification_id)
    if not notification:
        raise HTTPException(status_code=404, detail="사용자 알림을 찾을 수 없습니다")
    
    # 본인의 알림인지 확인
    if current_user.user_code != notification.user_code:
        raise HTTPException(status_code=403, detail="본인의 알림만 삭제할 수 있습니다.")
    
    success = delete_user_notification(db, notification_id)
    if not success:
        raise HTTPException(status_code=404, detail="사용자 알림을 찾을 수 없습니다")
    return {"message": "사용자 알림이 성공적으로 삭제되었습니다"}

# 사용자별 알림 조회 API들
@router.get("/user/{user_code}", response_model=List[UserNotification], summary="사용자의 알림 조회")
def get_user_notifications(
    user_code: str,
    current_user: Users = Depends(get_current_user),
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 사용자의 모든 알림을 조회합니다."""
    # 본인만 조회 가능
    if current_user.user_code != user_code:
        raise HTTPException(status_code=403, detail="본인의 알림만 조회할 수 있습니다.")
    return get_user_notifications_by_user_code(db, user_code, skip, limit)

@router.get("/user/{user_code}/unread", response_model=List[UserNotification], summary="사용자의 읽지 않은 알림 조회")
def get_unread_notifications(
    user_code: str,
    current_user: Users = Depends(get_current_user),
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """사용자의 읽지 않은 알림을 조회합니다."""
    # 본인만 조회 가능
    if current_user.user_code != user_code:
        raise HTTPException(status_code=403, detail="본인의 알림만 조회할 수 있습니다.")
    return get_unread_notifications_by_user_code(db, user_code, skip, limit)

@router.get("/user/{user_code}/count", summary="사용자의 알림 개수 조회")
def get_notification_count(
    user_code: str,
    current_user: Users = Depends(get_current_user),
    unread_only: bool = False,
    db: Session = Depends(get_db)
):
    """특정 사용자의 알림 개수를 조회합니다."""
    # 본인만 조회 가능
    if current_user.user_code != user_code:
        raise HTTPException(status_code=403, detail="본인의 알림만 조회할 수 있습니다.")
    count = get_notification_count_by_user_code(db, user_code, unread_only)
    return {
        "user_code": user_code,
        "total_count": count,
        "unread_only": unread_only
    }

@router.put("/{notification_id}/read", summary="알림 읽음 처리")
def mark_as_read(
    notification_id: int, 
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """알림을 읽음 상태로 변경합니다."""
    # 먼저 알림이 존재하는지 확인
    notification = get_user_notification(db, notification_id)
    if not notification:
        raise HTTPException(status_code=404, detail="사용자 알림을 찾을 수 없습니다")
    
    # 본인의 알림인지 확인
    if current_user.user_code != notification.user_code:
        raise HTTPException(status_code=403, detail="본인의 알림만 처리할 수 있습니다.")
    
    success = mark_notification_as_read(db, notification_id)
    if not success:
        raise HTTPException(status_code=404, detail="사용자 알림을 찾을 수 없습니다")
    return {"message": "알림이 읽음 상태로 변경되었습니다", "notification_id": notification_id}

@router.put("/user/{user_code}/read-all", summary="모든 알림 읽음 처리")
def mark_all_as_read(
    user_code: str, 
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """사용자의 모든 알림을 읽음 상태로 변경합니다."""
    # 본인만 처리 가능
    if current_user.user_code != user_code:
        raise HTTPException(status_code=403, detail="본인의 알림만 처리할 수 있습니다.")
    count = mark_all_notifications_as_read(db, user_code)
    return {
        "message": f"{count}개의 알림이 읽음 상태로 변경되었습니다",
        "user_code": user_code,
        "updated_count": count
    } 