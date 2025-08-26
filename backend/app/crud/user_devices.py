from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Optional
from app.models.user_devices import UserDevices
from app.schemas.user_devices import UserDeviceCreate, UserDeviceUpdate

def create_user_device(db: Session, user_device: UserDeviceCreate) -> UserDevices:
    """사용자 디바이스 생성"""
    db_user_device = UserDevices(**user_device.model_dump())
    db.add(db_user_device)
    db.commit()
    db.refresh(db_user_device)
    return db_user_device

def get_user_device(db: Session, device_id: int) -> Optional[UserDevices]:
    """디바이스 ID로 디바이스 조회"""
    return db.query(UserDevices).filter(UserDevices.id == device_id).first()

def get_user_device_by_device_id(db: Session, device_id: str) -> Optional[UserDevices]:
    """문자열 device_id로 디바이스 조회"""
    return db.query(UserDevices).filter(UserDevices.device_id == device_id).first()

def get_user_devices_by_user_code(db: Session, user_code: str, skip: int = 0, limit: int = 100) -> List[UserDevices]:
    """사용자 코드로 디바이스 목록 조회"""
    return db.query(UserDevices).filter(
        and_(UserDevices.user_code == user_code, UserDevices.is_active == 'Y')
    ).offset(skip).limit(limit).all()

def get_active_fcm_tokens_by_user_code(db: Session, user_code: str) -> List[str]:
    """사용자의 활성 FCM 토큰 목록 조회"""
    devices = db.query(UserDevices).filter(
        and_(UserDevices.user_code == user_code, UserDevices.is_active == 'Y')
    ).all()
    return [device.fcm_token for device in devices]

def get_device_by_fcm_token(db: Session, fcm_token: str) -> Optional[UserDevices]:
    """FCM 토큰으로 디바이스 조회"""
    return db.query(UserDevices).filter(
        and_(UserDevices.fcm_token == fcm_token, UserDevices.is_active == 'Y')
    ).first()

def update_user_device(db: Session, device_id: int, user_device: UserDeviceUpdate) -> Optional[UserDevices]:
    """디바이스 정보 업데이트 (정수 ID 사용)"""
    db_user_device = get_user_device(db, device_id)
    if db_user_device:
        update_data = user_device.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_user_device, field, value)
        db.commit()
        db.refresh(db_user_device)
    return db_user_device

def update_user_device_by_device_id(db: Session, device_id: str, user_device: UserDeviceUpdate) -> Optional[UserDevices]:
    """디바이스 정보 업데이트 (문자열 device_id 사용)"""
    db_user_device = get_user_device_by_device_id(db, device_id)
    if db_user_device:
        update_data = user_device.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_user_device, field, value)
        db.commit()
        db.refresh(db_user_device)
    return db_user_device

def deactivate_user_device(db: Session, device_id: int) -> bool:
    """디바이스 비활성화 (정수 ID 사용)"""
    db_user_device = get_user_device(db, device_id)
    if db_user_device:
        db_user_device.is_active = 'N'
        db.commit()
        return True
    return False

def deactivate_user_device_by_device_id(db: Session, device_id: str) -> bool:
    """디바이스 비활성화 (문자열 device_id 사용)"""
    db_user_device = get_user_device_by_device_id(db, device_id)
    if db_user_device:
        db_user_device.is_active = 'N'
        db.commit()
        return True
    return False

def register_or_update_device(db: Session, user_code: str, device_data: dict) -> UserDevices:
    """디바이스 등록 또는 업데이트 (FCM 토큰 기준)"""
    # 기존 FCM 토큰으로 디바이스 조회
    existing_device = get_device_by_fcm_token(db, device_data['fcm_token'])
    
    if existing_device:
        # 기존 디바이스가 다른 사용자 것인 경우 비활성화
        if existing_device.user_code != user_code:
            existing_device.is_active = 'N'
            db.commit()
            existing_device = None
    
    if existing_device:
        # 기존 디바이스 업데이트 - 문자열 device_id 사용
        update_data = UserDeviceUpdate(**device_data)
        return update_user_device_by_device_id(db, existing_device.device_id, update_data)
    else:
        # 새 디바이스 생성
        create_data = UserDeviceCreate(user_code=user_code, **device_data)
        return create_user_device(db, create_data)

def delete_user_device(db: Session, device_id: int) -> bool:
    """디바이스 삭제 (정수 ID 사용)"""
    db_user_device = get_user_device(db, device_id)
    if db_user_device:
        db.delete(db_user_device)
        db.commit()
        return True
    return False

def delete_user_device_by_device_id(db: Session, device_id: str) -> bool:
    """디바이스 삭제 (문자열 device_id 사용)"""
    db_user_device = get_user_device_by_device_id(db, device_id)
    if db_user_device:
        db.delete(db_user_device)
        db.commit()
        return True
    return False

def get_all_active_fcm_tokens(db: Session) -> List[str]:
    """모든 활성 FCM 토큰 목록 조회 (테스트용)"""
    devices = db.query(UserDevices).filter(UserDevices.is_active == 'Y').all()
    return [device.fcm_token for device in devices if device.fcm_token] 