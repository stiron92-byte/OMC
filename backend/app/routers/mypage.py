from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.auth_service import get_current_user
from app.crud.mypage import get_mypage_info, update_mypage_info
from app.schemas.mypage import MyPageResponse, MyPageUpdateRequest

router = APIRouter()

@router.get("/mypage", response_model=MyPageResponse, tags=["mypage"])
def read_mypage(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    data = get_mypage_info(db, current_user)
    if not data:
        raise HTTPException(status_code=404, detail="User not found")
    return data 


@router.put("/mypage", tags=["mypage"])
def update_mypage(
    update_req: MyPageUpdateRequest,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    updated_user = update_mypage_info(db, current_user, update_req.dict(exclude_unset=True))
    changed_fields = update_req.dict(exclude_unset=True)
    if not updated_user:
        raise HTTPException(status_code=404, detail="User not found")
    return {"msg": "수정 완료", "수정 사항": changed_fields}