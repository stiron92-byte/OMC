from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from app.schemas.auth import LoginRequest, LoginResponse, TokenRefreshRequest, TokenRefreshResponse, TokenVerifyRequest, TokenVerifyResponse
from app.services.auth_service import *
from app.database import get_db
from app.models.users import Users

router = APIRouter(prefix="/auth", tags=["인증"])

@router.post("/login", response_model=LoginResponse)
def login(request: Request, data: LoginRequest, db: Session = Depends(get_db)):
    user = authenticate_user(db, data.user_id, data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    access_token = create_access_token(user.user_id, user.role)
    refresh_token = create_refresh_token()
    expires_at = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    save_refresh_token(
        db, user.user_code, refresh_token, expires_at,
        data.device_info, request.client.host, request.headers.get("user-agent")
    )
    return LoginResponse(user_code=user.user_code, access_token=access_token, refresh_token=refresh_token)

@router.post("/refresh", response_model=TokenRefreshResponse)
def refresh_token(data: TokenRefreshRequest, db: Session = Depends(get_db)):
    db_token = get_valid_refresh_token(db, data.refresh_token)
    if not db_token:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")
    user = db.query(Users).filter(Users.user_code == db_token.user_code).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    access_token = create_access_token(user.user_id, user.role)
    return TokenRefreshResponse(access_token=access_token, refresh_token=db_token.token)

@router.post("/logout")
def logout(data: TokenRefreshRequest, db: Session = Depends(get_db)):
    revoke_refresh_token(db, data.refresh_token)
    return {"msg": "Logged out"}

@router.post("/verify-access", response_model=TokenVerifyResponse)
def verify_access_token(data: TokenVerifyRequest):
    payload = decode_access_token(data.access_token)
    if not payload:
        return TokenVerifyResponse(valid=False)
    return TokenVerifyResponse(valid=True, user_id=payload["sub"], role=payload["role"])

@router.post("/verify-refresh", response_model=TokenRefreshResponse)
def verify_refresh_token(data: TokenRefreshRequest, db: Session = Depends(get_db)):
    db_token = get_valid_refresh_token(db, data.refresh_token)
    if not db_token:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")
    user = db.query(Users).filter(Users.user_code == db_token.user_code).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    # 새 access_token 발급
    access_token = create_access_token(user.user_id, user.role)
    return TokenRefreshResponse(access_token=access_token, refresh_token=db_token.token) 