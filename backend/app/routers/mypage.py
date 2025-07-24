from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.auth_service import get_current_user
from app.crud.mypage import get_mypage_info, update_mypage_info, update_user_profile, get_heart_history
from app.crud.user_ideal_preferences import get_user_ideal_preferences_by_user, delete_user_ideal_preferences_by_user, create_user_ideal_preferences, get_user_ideal_preferences_by_field, update_user_ideal_preferences
from app.schemas.mypage import MyPageResponse,MyPageUpdateRequest, UserProfileUpdate, HeartHistoryResponse
from app.schemas.user_ideal_preferences import UserIdealPreferenceItem, UserIdealPreferencesUpdate
from app.crud.user_likes import (
    get_user_likes_with_user_info, get_user_likes_count_by_from_user,
    get_user_likes_count_by_to_user, get_user_likes_count_by_type,
    get_user_likes_received_with_user_info
)
from app.schemas.user_likes import (
    UserLikesResponse, UserLikeItem, UserLikesReceivedResponse, 
    UserLikeReceivedItem, UserLikesStatsResponse
)

router = APIRouter()

@router.get("/mypage/{user_code}", response_model=MyPageResponse, tags=["mypage"])
def read_mypage(
    user_code: str,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    data = get_mypage_info(db, user_code)
    if not data:
        raise HTTPException(status_code=404, detail="User not found")
    return data 

@router.put("/mypage/{user_code}", tags=["mypage"])
def update_mypage(
    user_code: str,
    update_req: MyPageUpdateRequest,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    updated_user = update_mypage_info(db, user_code, update_req.dict(exclude_unset=True))
    changed_fields = update_req.dict(exclude_unset=True)
    if not updated_user:
        raise HTTPException(status_code=404, detail="User not found")
    return {"msg": "수정 완료", "수정 사항": changed_fields}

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
    # 실제로 수정된 값만 반환
    return {"msg": "수정 완료", "수정 사항": update_data}

@router.get("/mypage/{user_code}/heart-history", response_model=HeartHistoryResponse, tags=["mypage"])
def get_heart_history_api(
    user_code: str,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    data = get_heart_history(db, user_code)
    return data

@router.put("/mypage/{user_code}/ideal-preferences", tags=["mypage"])
def update_user_ideal_preferences(
    user_code: str,
    preferences: list[UserIdealPreferenceItem],
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    for pref in preferences:
        # 기존 preference 찾기 (user_code + field_code)
        existing = get_user_ideal_preferences_by_field(db, user_code, pref.field_code)
        if existing:
            update_user_ideal_preferences(db, existing.preference_id, UserIdealPreferencesUpdate(**pref.dict(exclude_unset=True)))
        else:
            create_user_ideal_preferences(db, UserIdealPreferenceItem(user_code=user_code, **pref.dict()))
    return {"msg": "이상형 선호도 수정 완료", "수정 사항": preferences}

@router.get("/mypage/{user_code}/my-likes", response_model=UserLikesResponse, tags=["mypage"])
def get_my_likes(
    user_code: str,
    skip: int = 0,
    limit: int = 100,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """내가 좋아요한 목록 조회"""
    # 총 개수 조회
    total_count = get_user_likes_count_by_from_user(db, user_code)
    
    # 상세 목록 조회
    likes_data = get_user_likes_with_user_info(db, user_code, skip, limit)
    
    # 응답 데이터 구성
    likes = []
    for like, to_user_name in likes_data:
        likes.append(UserLikeItem(
            like_id=like.like_id,
            to_user_code=like.to_user_code,
            to_user_name=to_user_name,
            like_type=like.like_type,
            liked_at=like.liked_at,
            related_review_id=like.related_review_id
        ))
    
    return UserLikesResponse(total_count=total_count, likes=likes)

@router.get("/mypage/{user_code}/received-likes", response_model=UserLikesReceivedResponse, tags=["mypage"])
def get_received_likes(
    user_code: str,
    skip: int = 0,
    limit: int = 100,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """내가 받은 좋아요 목록 조회"""
    # 총 개수 조회
    total_count = get_user_likes_count_by_to_user(db, user_code)
    
    # 상세 목록 조회
    likes_data = get_user_likes_received_with_user_info(db, user_code, skip, limit)
    
    # 응답 데이터 구성
    likes = []
    for like, from_user_name in likes_data:
        likes.append(UserLikeReceivedItem(
            like_id=like.like_id,
            from_user_code=like.from_user_code,
            from_user_name=from_user_name,
            like_type=like.like_type,
            liked_at=like.liked_at,
            related_review_id=like.related_review_id
        ))
    
    return UserLikesReceivedResponse(total_count=total_count, likes=likes)

@router.get("/mypage/{user_code}/likes-stats", response_model=UserLikesStatsResponse, tags=["mypage"])
def get_likes_stats(
    user_code: str,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """좋아요 통계 조회 (보낸 총 수, 받은 총 수, 타입별 보낸 수)"""
    # 보낸 좋아요 총 수
    sent_total = get_user_likes_count_by_from_user(db, user_code)
    
    # 받은 좋아요 총 수
    received_total = get_user_likes_count_by_to_user(db, user_code)
    
    # 타입별 보낸 좋아요 수
    sent_by_type = get_user_likes_count_by_type(db, user_code)
    
    return UserLikesStatsResponse(
        sent_total=sent_total,
        received_total=received_total,
        sent_by_type=sent_by_type
    )