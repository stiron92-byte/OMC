from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import List, Dict
from datetime import timedelta
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.openapi.utils import get_openapi
from fastapi.staticfiles import StaticFiles

from app.database import get_db, engine, Base
from app.models.personality import User, UserResponse, PersonalityQuestion
from app.schemas.user import UserCreate, UserResponse, Token, UserUpdate, User as UserSchema
from app.schemas.survey import SurveyResponse, PartnerPreference, MatchRequest, MatchResult
from app.services.auth_service import AuthService, ACCESS_TOKEN_EXPIRE_MINUTES
from app.services.matching_service import MatchingService
from app.api.v1 import auth, users, survey, matching

# 데이터베이스 테이블 생성
Base.metadata.create_all(bind=engine)

# FastAPI 애플리케이션 생성
app = FastAPI(
    title="Senior Dating API",
    description="시니어 커플 매칭을 위한 API",
    version="1.0.0",
    docs_url=None,
    redoc_url=None
)

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 실제 운영 환경에서는 특정 도메인만 허용하도록 수정
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API 라우터 등록
app.include_router(auth.router, prefix="/api/v1/auth", tags=["인증"])
app.include_router(users.router, prefix="/api/v1/users", tags=["사용자"])
app.include_router(survey.router, prefix="/api/v1/survey", tags=["설문"])
app.include_router(matching.router, prefix="/api/v1/matching", tags=["매칭"])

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

@app.get("/questions")
async def get_questions(db: Session = Depends(get_db)):
    """모든 성격 검사 질문을 반환합니다."""
    questions = db.query(PersonalityQuestion).all()
    return questions 