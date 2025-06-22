from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import List
from datetime import timedelta
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.openapi.utils import get_openapi
from fastapi.staticfiles import StaticFiles

from app.database import get_db, engine, Base
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse, Token, UserUpdate
from app.schemas.survey import SurveyResponse, PartnerPreference, MatchRequest, MatchResult
from app.services.auth_service import AuthService, ACCESS_TOKEN_EXPIRE_MINUTES
from app.services.matching_service import MatchingService
from app.api.v1 import auth, users, survey, matching, user_profiles, heart_transactions
from .routers import (
    user_ideal_preferences,
    user_notifications, user_reviews, payments, support_tickets,
    survey_questions, survey_options, user_survey_answers,
    random_calls, call_reports, call_next_steps, matching_results,
    match_meetings, user_decision, user_ideal_result, user_heart_wallet
)

# 데이터베이스 테이블 생성
Base.metadata.create_all(bind=engine)

# FastAPI 애플리케이션 생성
app = FastAPI(
    title="OMC API",
    description="OMC 백엔드 API",
    version="1.0.0",
    docs_url=None,
    redoc_url=None
)

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API 라우터 등록
app.include_router(auth.router, prefix="/api/v1/auth", tags=["인증"])
app.include_router(users.router, prefix="/api/v1/users", tags=["사용자"])
app.include_router(survey.router, prefix="/api/v1/survey", tags=["설문"])
app.include_router(matching.router, prefix="/api/v1/matching", tags=["매칭"])
app.include_router(user_profiles.router, prefix="/api/v1")
app.include_router(heart_transactions.router, prefix="/api/v1")
app.include_router(user_ideal_preferences.router, prefix="/api/v1")
app.include_router(user_notifications.router, prefix="/api/v1")
app.include_router(user_reviews.router, prefix="/api/v1")
app.include_router(payments.router, prefix="/api/v1")
app.include_router(support_tickets.router, prefix="/api/v1")
app.include_router(survey_questions.router, prefix="/api/v1")
app.include_router(survey_options.router, prefix="/api/v1")
app.include_router(user_survey_answers.router, prefix="/api/v1")
app.include_router(random_calls.router, prefix="/api/v1")
app.include_router(call_reports.router, prefix="/api/v1")
app.include_router(call_next_steps.router, prefix="/api/v1")
app.include_router(matching_results.router, prefix="/api/v1")
app.include_router(match_meetings.router, prefix="/api/v1")
app.include_router(user_decision.router, prefix="/api/v1")
app.include_router(user_ideal_result.router, prefix="/api/v1")
app.include_router(user_heart_wallet.router, prefix="/api/v1")

# 커스텀 Swagger UI 설정
def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema
    
    openapi_schema = get_openapi(
        title=app.title,
        version=app.version,
        description=app.description,
        routes=app.routes,
    )
    
    # 태그 순서 정의
    openapi_schema["tags"] = [
        {"name": "인증", "description": "사용자 인증 관련 API"},
        {"name": "사용자", "description": "사용자 관리 API"},
        {"name": "설문", "description": "성격 설문 관련 API"},
        {"name": "매칭", "description": "사용자 매칭 관련 API"},
        {"name": "users", "description": "사용자 관리 API"},
        {"name": "user-profiles", "description": "사용자 프로필 관리 API"},
        {"name": "heart-transactions", "description": "하트 거래 관리 API"},
        {"name": "user-ideal-preferences", "description": "사용자 이상형 선호도 API"},
        {"name": "user-notifications", "description": "사용자 알림 관리 API"},
        {"name": "user-reviews", "description": "사용자 리뷰 관리 API"},
        {"name": "payments", "description": "결제 관리 API"},
        {"name": "support-tickets", "description": "고객 지원 티켓 API"},
        {"name": "survey-questions", "description": "설문 질문 관리 API"},
        {"name": "survey-options", "description": "설문 옵션 관리 API"},
        {"name": "user-survey-answers", "description": "사용자 설문 응답 API"},
        {"name": "random-calls", "description": "랜덤 통화 관리 API"},
        {"name": "call-reports", "description": "통화 신고 관리 API"},
        {"name": "call-next-steps", "description": "통화 다음 단계 관리 API"},
        {"name": "matching-results", "description": "매칭 결과 관리 API"},
        {"name": "match-meetings", "description": "매칭 미팅 관리 API"},
        {"name": "user-decision", "description": "사용자 결정 관리 API"},
        {"name": "user-ideal-result", "description": "사용자 이상형 결과 API"},
        {"name": "user-heart-wallets", "description": "사용자 하트 지갑 관리 API"},
    ]
    
    # 보안 스키마 추가
    openapi_schema["components"] = {
        "securitySchemes": {
            "bearerAuth": {
                "type": "http",
                "scheme": "bearer",
                "bearerFormat": "JWT"
            }
        }
    }
    
    app.openapi_schema = openapi_schema
    return app.openapi_schema

app.openapi = custom_openapi

@app.get("/docs", include_in_schema=False)
async def custom_swagger_ui_html():
    return get_swagger_ui_html(
        openapi_url="/openapi.json",
        title=app.title + " - Swagger UI",
        oauth2_redirect_url=app.swagger_ui_oauth2_redirect_url,
        swagger_js_url="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.9.0/swagger-ui-bundle.js",
        swagger_css_url="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.9.0/swagger-ui.css",
    )

# 사용자 등록
@app.post("/users/", response_model=UserResponse)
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

# 로그인
@app.post("/token", response_model=Token)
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

# 심리 검사 응답 제출
@app.post("/users/{user_id}/survey", response_model=SurveyResponse)
async def submit_survey(
    user_id: int,
    survey_response: SurveyResponse,
    db: Session = Depends(get_db)
):
    """사용자의 심리 검사 응답 저장"""
    # 사용자 존재 확인
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # 응답 저장
    db_survey_response = SurveyResponse(**survey_response.dict())
    db.add(db_survey_response)
    db.commit()
    db.refresh(db_survey_response)
    return db_survey_response

# 파트너 선호도 설정
@app.post("/users/{user_id}/preferences", response_model=PartnerPreference)
async def set_preferences(
    user_id: int,
    preferences: PartnerPreference,
    db: Session = Depends(get_db)
):
    """사용자의 파트너 선호도 설정"""
    # 사용자 존재 확인
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # 선호도 저장
    db_preference = PartnerPreference(**preferences.dict())
    db.add(db_preference)
    db.commit()
    db.refresh(db_preference)
    return db_preference

# 매칭 결과 조회
@app.get("/users/{user_id}/matches", response_model=List[MatchResult])
async def get_matches(
    user_id: int,
    request: MatchRequest,
    db: Session = Depends(get_db)
):
    """사용자의 매칭 결과 조회"""
    # 사용자 존재 확인
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # 매칭 서비스 실행
    matching_service = MatchingService(db)
    matches = await matching_service.find_matches(
        user_id=user_id,
        limit=request.limit,
        min_score=request.min_match_score
    )
    return matches

# 마이페이지 프로필 조회
@app.get("/users/me", response_model=UserResponse)
async def read_users_me(
    current_user: User = Depends(AuthService(get_db()).get_current_active_user)
):
    """현재 로그인한 사용자의 프로필 조회"""
    return current_user

# 마이페이지 프로필 수정
@app.put("/users/me", response_model=UserResponse)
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

@app.get("/")
async def root():
    return {"message": "OMC API is running"}