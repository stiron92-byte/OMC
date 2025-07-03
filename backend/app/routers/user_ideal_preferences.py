from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.schemas.user_ideal_preferences import (
    UserIdealPreferencesInDB, 
    UserIdealPreferencesCreate, 
    UserIdealPreferencesUpdate
)
from app.crud import user_ideal_preferences as crud

router = APIRouter(prefix="/user-ideal-preferences", tags=["user-ideal-preferences"])


@router.post("/", response_model=UserIdealPreferencesInDB, summary="사용자 이상형 선호도 생성")
def create_user_ideal_preferences(
    user_ideal_preferences: UserIdealPreferencesCreate,
    db: Session = Depends(get_db)
):
    """새로운 사용자 이상형 선호도를 생성합니다."""
    return crud.create_user_ideal_preferences(db=db, user_ideal_preferences=user_ideal_preferences)


@router.get("/{preference_id}", response_model=UserIdealPreferencesInDB, summary="이상형 선호도 조회")
def get_user_ideal_preferences(preference_id: int, db: Session = Depends(get_db)):
    """ID로 사용자 이상형 선호도를 조회합니다."""
    db_user_ideal_preferences = crud.get_user_ideal_preferences(db, preference_id=preference_id)
    if db_user_ideal_preferences is None:
        raise HTTPException(status_code=404, detail="이상형 선호도를 찾을 수 없습니다")
    return db_user_ideal_preferences


@router.get("/user/{user_code}", response_model=List[UserIdealPreferencesInDB], summary="사용자별 이상형 선호도 조회")
def get_user_ideal_preferences_by_user(user_code: str, db: Session = Depends(get_db)):
    """사용자 코드로 모든 이상형 선호도를 조회합니다."""
    return crud.get_user_ideal_preferences_by_user(db, user_code=user_code)


@router.put("/{preference_id}", response_model=UserIdealPreferencesInDB, summary="이상형 선호도 수정")
def update_user_ideal_preferences(
    preference_id: int,
    user_ideal_preferences_update: UserIdealPreferencesUpdate,
    db: Session = Depends(get_db)
):
    """사용자 이상형 선호도를 수정합니다."""
    db_user_ideal_preferences = crud.update_user_ideal_preferences(
        db, preference_id=preference_id, user_ideal_preferences_update=user_ideal_preferences_update
    )
    if db_user_ideal_preferences is None:
        raise HTTPException(status_code=404, detail="이상형 선호도를 찾을 수 없습니다")
    return db_user_ideal_preferences


@router.delete("/{preference_id}", summary="이상형 선호도 삭제")
def delete_user_ideal_preferences(preference_id: int, db: Session = Depends(get_db)):
    """사용자 이상형 선호도를 삭제합니다."""
    success = crud.delete_user_ideal_preferences(db, preference_id=preference_id)
    if not success:
        raise HTTPException(status_code=404, detail="이상형 선호도를 찾을 수 없습니다")
    return {"message": "이상형 선호도가 삭제되었습니다"}


@router.delete("/user/{user_code}", summary="사용자별 모든 이상형 선호도 삭제")
def delete_user_ideal_preferences_by_user(user_code: str, db: Session = Depends(get_db)):
    """사용자의 모든 이상형 선호도를 삭제합니다."""
    success = crud.delete_user_ideal_preferences_by_user(db, user_code=user_code)
    if not success:
        raise HTTPException(status_code=404, detail="삭제할 이상형 선호도가 없습니다")
    return {"message": "모든 이상형 선호도가 삭제되었습니다"} 