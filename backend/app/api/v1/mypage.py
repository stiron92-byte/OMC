from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.auth_service import get_current_user
from app.schemas.mypage import MyPageResponse, MyPageUpdateRequest
from app.crud.mypage import get_mypage_info, update_mypage_info


router = APIRouter()

@router.get("/mypage", response_model=MyPageResponse)
def get_mypage(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """마이페이지 정보 조회"""
    mypage_data = get_mypage_info(db, current_user)
    
    if not mypage_data:
        raise HTTPException(
            status_code=404, 
            detail="마이페이지 정보를 찾을 수 없습니다."
        )
    
    return mypage_data

@router.put("/mypage", response_model=MyPageUpdateRequest)
def update_mypage(
    update_req: MyPageUpdateRequest,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    updated_user = update_mypage_info(db, current_user, update_req.dict(exclude_unset=True))
    if not updated_user:
        raise HTTPException(status_code=404, detail="사용자를 찾을 수 없습니다.")
    return {"msg": "수정 완료", "user_id": updated_user.user_id}
