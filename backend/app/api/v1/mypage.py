from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.auth_service import get_current_user
from app.schemas.mypage import MyPageResponse, MyPageUpdateRequest, UserProfileUpdate, HeartHistoryResponse       
from app.crud.mypage import get_mypage_info, update_mypage_info, update_user_profile, get_heart_history


router = APIRouter()

@router.get("/mypage/{user_code}", response_model=MyPageResponse)
def get_mypage(
    user_code: str,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """마이페이지 정보 조회"""
    mypage_data = get_mypage_info(db, user_code)
    
    if not mypage_data:
        raise HTTPException(
            status_code=404, detail="마이페이지 정보를 찾을 수 없습니다."
        )
    return mypage_data

@router.put("/mypage/{user_code}", response_model=MyPageUpdateRequest)
def update_mypage(
    user_code: str,
    update_req: MyPageUpdateRequest,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """마이페이지 내 정보 수정"""
    updated_user = update_mypage_info(db, user_code, update_req.dict(exclude_unset=True))
    if not updated_user:
        raise HTTPException(status_code=404, detail="사용자를 찾을 수 없습니다.")
    return {"msg": "수정 완료", "user_id": updated_user.user_id}

@router.put("/mypage/{user_code}/profile", response_model=UserProfileUpdate)
def update_profile(
    user_code: str,
    update_data: UserProfileUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    updated = update_user_profile(db, user_code, update_data.dict(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=404, detail="Profile not found")
    return {"msg": "수정 완료", "수정 사항": update_data}

@router.get("/mypage/{user_code}/heart-history", response_model=HeartHistoryResponse)
def get_heart_history_api(
    user_code: str,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    data = get_heart_history(db, user_code)
    return data


