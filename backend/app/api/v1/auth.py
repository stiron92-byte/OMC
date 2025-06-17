from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta

from app.utility.database import get_db
from app.schemas.user import Token
from app.services.auth_service import AuthService, ACCESS_TOKEN_EXPIRE_MINUTES

router = APIRouter(
    prefix="/auth",
    tags=["인증"],
    responses={
        401: {"description": "인증 실패"},
        403: {"description": "접근 권한 없음"},
        404: {"description": "리소스를 찾을 수 없음"}
    }
)

@router.post(
    "/token",
    response_model=Token,
    summary="로그인 및 토큰 발급",
    description="""
    사용자 이메일과 비밀번호를 사용하여 로그인하고 JWT 토큰을 발급받습니다.
    
    - **email**: 사용자 이메일
    - **password**: 사용자 비밀번호
    
    성공 시 JWT 토큰이 발급되며, 이후 API 요청 시 이 토큰을 Authorization 헤더에 포함해야 합니다.
    """
)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """사용자 로그인 및 토큰 발급"""
    auth_service = AuthService(db)
    user = auth_service.authenticate_user(form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth_service.create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"} 