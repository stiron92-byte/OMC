from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.utility.database import get_db
from app.schemas.user import UserCreate, UserResponse, UserUpdate
from app.models.user import User
from app.services.auth_service import AuthService

router = APIRouter(
    prefix="/users",
    tags=["사용자"],
    responses={
        400: {"description": "잘못된 요청"},
        401: {"description": "인증 실패"},
        403: {"description": "접근 권한 없음"},
        404: {"description": "리소스를 찾을 수 없음"}
    }
)

@router.post(
    "/",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="새로운 사용자 등록",
    description="""
    새로운 사용자를 등록합니다.
    
    필수 입력 항목:
    - **email**: 사용자 이메일 (중복 불가)
    - **password**: 비밀번호 (8자 이상)
    - **name**: 사용자 이름
    - **birth_date**: 생년월일
    - **gender**: 성별
    - **location**: 거주 지역
    
    선택 입력 항목:
    - **profile_image**: 프로필 이미지 URL
    - **height**: 키
    - **political_views**: 정치 성향
    - **marriage_intention**: 결혼 의향
    - **other_preferences**: 기타 선호사항
    """
)
async def create_user(user: UserCreate, db: Session = Depends(get_db)):
    """새로운 사용자 등록"""
    # 이메일 중복 확인
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # 비밀번호 해싱
    auth_service = AuthService(db)
    hashed_password = auth_service.get_password_hash(user.password)
    
    # 사용자 생성
    db_user = User(
        email=user.email,
        password_hash=hashed_password,
        name=user.name,
        birth_date=user.birth_date,
        gender=user.gender,
        location=user.location,
        profile_image=user.profile_image,
        height=user.height,
        political_views=user.political_views,
        marriage_intention=user.marriage_intention,
        other_preferences=user.other_preferences
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@router.get(
    "/me",
    response_model=UserResponse,
    summary="현재 사용자 프로필 조회",
    description="""
    현재 로그인한 사용자의 프로필 정보를 조회합니다.
    
    - JWT 토큰이 필요합니다.
    - 토큰은 Authorization 헤더에 'Bearer {token}' 형식으로 포함되어야 합니다.
    """
)
async def read_users_me(
    current_user: User = Depends(AuthService(get_db()).get_current_active_user)
):
    """현재 로그인한 사용자의 프로필 조회"""
    return current_user

@router.put(
    "/me",
    response_model=UserResponse,
    summary="현재 사용자 프로필 수정",
    description="""
    현재 로그인한 사용자의 프로필 정보를 수정합니다.
    
    수정 가능한 항목:
    - **name**: 사용자 이름
    - **profile_image**: 프로필 이미지 URL
    - **height**: 키
    - **political_views**: 정치 성향
    - **marriage_intention**: 결혼 의향
    - **other_preferences**: 기타 선호사항
    
    - JWT 토큰이 필요합니다.
    - 토큰은 Authorization 헤더에 'Bearer {token}' 형식으로 포함되어야 합니다.
    """
)
async def update_user_me(
    user_update: UserUpdate,
    current_user: User = Depends(AuthService(get_db()).get_current_active_user),
    db: Session = Depends(get_db)
):
    """현재 로그인한 사용자의 프로필 수정"""
    for field, value in user_update.dict(exclude_unset=True).items():
        setattr(current_user, field, value)
    db.commit()
    db.refresh(current_user)
    return current_user 