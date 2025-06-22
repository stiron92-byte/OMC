from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.schemas.user_ideal_preferences import (
    UserIdealPreferences, 
    UserIdealPreferencesCreate, 
    UserIdealPreferencesUpdate
)
from app.crud import user_ideal_preferences as crud

router = APIRouter(prefix="/user-ideal-preferences", tags=["user-ideal-preferences"])


@router.post("/", response_model=UserIdealPreferences, summary="사용자 이상형 선호도 생성")
def create_user_ideal_preferences(
    user_ideal_preferences: UserIdealPreferencesCreate,
    db: Session = Depends(get_db)
):
    """새로운 사용자 이상형 선호도를 생성합니다."""
    return crud.create_user_ideal_preferences(db=db, user_ideal_preferences=user_ideal_preferences)


@router.get("/{preferences_id}", response_model=UserIdealPreferences, summary="사용자 이상형 선호도 조회")
def read_user_ideal_preferences(preferences_id: int, db: Session = Depends(get_db)):
    """ID로 사용자 이상형 선호도를 조회합니다."""
    db_user_ideal_preferences = crud.get_user_ideal_preferences(db, preferences_id=preferences_id)
    if db_user_ideal_preferences is None:
        raise HTTPException(status_code=404, detail="사용자 이상형 선호도를 찾을 수 없습니다")
    return db_user_ideal_preferences


@router.get("/", response_model=List[UserIdealPreferences], summary="사용자 이상형 선호도 목록 조회")
def read_user_ideal_preferences_list(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """모든 사용자 이상형 선호도를 조회합니다."""
    user_ideal_preferences = crud.get_all_user_ideal_preferences(db, skip=skip, limit=limit)
    return user_ideal_preferences


@router.get("/user/{user_id}", response_model=UserIdealPreferences, summary="사용자의 이상형 선호도 조회")
def read_user_ideal_preferences_by_user(user_id: int, db: Session = Depends(get_db)):
    """특정 사용자의 이상형 선호도를 조회합니다."""
    db_user_ideal_preferences = crud.get_user_ideal_preferences_by_user(db, user_id=user_id)
    if db_user_ideal_preferences is None:
        raise HTTPException(status_code=404, detail="사용자 이상형 선호도를 찾을 수 없습니다")
    return db_user_ideal_preferences


@router.get("/active/", response_model=List[UserIdealPreferences], summary="활성 이상형 선호도 조회")
def read_active_user_ideal_preferences(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """활성 사용자 이상형 선호도를 조회합니다."""
    user_ideal_preferences = crud.get_active_user_ideal_preferences(db, skip=skip, limit=limit)
    return user_ideal_preferences


@router.get("/location/{location}", response_model=List[UserIdealPreferences], summary="지역별 이상형 선호도 조회")
def read_preferences_by_location(
    location: str,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 지역의 이상형 선호도를 조회합니다."""
    user_ideal_preferences = crud.get_preferences_by_location(
        db, location=location, skip=skip, limit=limit
    )
    return user_ideal_preferences


@router.get("/personality/{personality_type}", response_model=List[UserIdealPreferences], summary="성격 유형별 이상형 선호도 조회")
def read_preferences_by_personality_type(
    personality_type: str,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 성격 유형의 이상형 선호도를 조회합니다."""
    user_ideal_preferences = crud.get_preferences_by_personality_type(
        db, personality_type=personality_type, skip=skip, limit=limit
    )
    return user_ideal_preferences


@router.get("/age-range/", response_model=List[UserIdealPreferences], summary="나이 범위별 이상형 선호도 조회")
def read_preferences_by_age_range(
    min_age: int = Query(..., ge=0, description="최소 나이"),
    max_age: int = Query(..., ge=0, description="최대 나이"),
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 나이 범위의 이상형 선호도를 조회합니다."""
    user_ideal_preferences = crud.get_preferences_by_age_range(
        db, min_age=min_age, max_age=max_age, skip=skip, limit=limit
    )
    return user_ideal_preferences


@router.get("/height-range/", response_model=List[UserIdealPreferences], summary="키 범위별 이상형 선호도 조회")
def read_preferences_by_height_range(
    min_height: int = Query(..., ge=0, description="최소 키"),
    max_height: int = Query(..., ge=0, description="최대 키"),
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 키 범위의 이상형 선호도를 조회합니다."""
    user_ideal_preferences = crud.get_preferences_by_height_range(
        db, min_height=min_height, max_height=max_height, skip=skip, limit=limit
    )
    return user_ideal_preferences


@router.put("/{preferences_id}", response_model=UserIdealPreferences, summary="사용자 이상형 선호도 업데이트")
def update_user_ideal_preferences(
    preferences_id: int,
    user_ideal_preferences_update: UserIdealPreferencesUpdate,
    db: Session = Depends(get_db)
):
    """사용자 이상형 선호도를 업데이트합니다."""
    db_user_ideal_preferences = crud.update_user_ideal_preferences(
        db, preferences_id=preferences_id, user_ideal_preferences_update=user_ideal_preferences_update
    )
    if db_user_ideal_preferences is None:
        raise HTTPException(status_code=404, detail="사용자 이상형 선호도를 찾을 수 없습니다")
    return db_user_ideal_preferences


@router.delete("/{preferences_id}", summary="사용자 이상형 선호도 삭제")
def delete_user_ideal_preferences(preferences_id: int, db: Session = Depends(get_db)):
    """사용자 이상형 선호도를 삭제합니다."""
    success = crud.delete_user_ideal_preferences(db, preferences_id=preferences_id)
    if not success:
        raise HTTPException(status_code=404, detail="사용자 이상형 선호도를 찾을 수 없습니다")
    return {"message": "사용자 이상형 선호도가 성공적으로 삭제되었습니다"} 