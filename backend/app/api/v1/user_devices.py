from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.schemas.user_devices import (
    UserDevice, 
    UserDeviceCreate, 
    UserDeviceUpdate,
    DeviceRegistrationRequest,
    DeviceRegistrationResponse
)
from app.crud import user_devices as crud
from app.services.auth_service import get_current_user
from app.models.users import Users

router = APIRouter(prefix="/user-devices", tags=["user-devices"])

@router.post("/register", response_model=DeviceRegistrationResponse, summary="[REGISTER] 디바이스 FCM 토큰 등록 (1계정 1디바이스)")
def register_device(
    device_data: DeviceRegistrationRequest,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    디바이스 FCM 토큰을 등록합니다. (1계정 1디바이스 정책)
    
    **동작 방식:**
    1. 사용자의 기존 모든 디바이스를 비활성화
    2. 동일한 FCM 토큰을 가진 다른 사용자의 디바이스 비활성화
    3. 새로운 디바이스 등록
    
    **Request 예시:**
    ```json
    {
      "device_id": "device_12345",
      "fcm_token": "fcm_token_here",
      "os_type": "android",
      "app_version": "1.0.0"
    }
    ```
    
    **Response 예시:**
    ```json
    {
      "success": true,
      "message": "디바이스가 성공적으로 등록되었습니다.",
      "device_id": "device_12345"
    }
    ```
    """
    try:
        device = crud.register_or_update_device(db, current_user.user_code, device_data.model_dump())
        return DeviceRegistrationResponse(
            success=True,
            message="디바이스가 성공적으로 등록되었습니다.",
            device_id=device.device_id  # 문자열 device_id 반환
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"디바이스 등록 중 오류가 발생했습니다: {str(e)}"
        )

@router.get("/", response_model=List[UserDevice], summary="등록된 디바이스 사용자 디바이스 목록 조회")
def get_user_devices(
    skip: int = 0,
    limit: int = 100,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """등록된 디바이스 사용자의 등록된 디바이스 목록을 조회합니다."""
    devices = crud.get_user_devices_by_user_code(db, current_user.user_code, skip=skip, limit=limit)
    return devices

@router.get("/{device_id}", response_model=UserDevice, summary="등록된 디바이스 상세 조회")
def get_device(
    device_id: str,  # 문자열로 변경
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """등록된 디바이스 특정 디바이스의 상세 정보를 조회합니다."""
    device = crud.get_user_device_by_device_id(db, device_id)  # 새로운 함수 사용
    if not device:
        raise HTTPException(status_code=404, detail="디바이스를 찾을 수 없습니다.")
    
    if device.user_code != current_user.user_code:
        raise HTTPException(status_code=403, detail="해당 디바이스에 접근할 권한이 없습니다.")
    
    return device

@router.put("/{device_id}", response_model=UserDevice, summary="등록된 디바이스 정보 업데이트")
def update_device(
    device_id: str,  # 문자열로 변경
    device_update: UserDeviceUpdate,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """등록된 디바이스 정보를 업데이트합니다."""
    device = crud.get_user_device_by_device_id(db, device_id)  # 새로운 함수 사용
    if not device:
        raise HTTPException(status_code=404, detail="디바이스를 찾을 수 없습니다.")
    
    if device.user_code != current_user.user_code:
        raise HTTPException(status_code=403, detail="해당 디바이스에 접근할 권한이 없습니다.")
    
    updated_device = crud.update_user_device_by_device_id(db, device_id, device_update)  # 새로운 함수 사용
    if not updated_device:
        raise HTTPException(status_code=500, detail="디바이스 업데이트에 실패했습니다.")
    
    return updated_device

@router.delete("/{device_id}", summary="등록된 디바이스 비활성화")
def deactivate_device(
    device_id: str,  # 문자열로 변경
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """등록된 디바이스를 비활성화합니다."""
    device = crud.get_user_device_by_device_id(db, device_id)  # 새로운 함수 사용
    if not device:
        raise HTTPException(status_code=404, detail="디바이스를 찾을 수 없습니다.")
    
    if device.user_code != current_user.user_code:
        raise HTTPException(status_code=403, detail="해당 디바이스에 접근할 권한이 없습니다.")
    
    success = crud.deactivate_user_device_by_device_id(db, device_id)  # 새로운 함수 사용
    if not success:
        raise HTTPException(status_code=500, detail="디바이스 비활성화에 실패했습니다.")
    
    return {"message": "디바이스가 성공적으로 비활성화되었습니다."} 