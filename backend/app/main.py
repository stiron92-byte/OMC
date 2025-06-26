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
from app.models.users import Users
from app.schemas.survey import SurveyResponse, PartnerPreference, MatchRequest, MatchResult
from app.services.matching_service import MatchingService
from app.api.v1 import auth, users, survey, matching, user_profiles, heart_transactions
from .routers import (
    user_ideal_preferences,
    user_notifications, user_reviews, payments, support_tickets,
    survey_questions, survey_options, user_survey_answers,
    random_calls, call_reports, call_next_steps, matching_results,
    match_meetings, user_decision, user_ideal_result, user_heart_wallet,
    master_tables
)
from app.openapi_examples import signup_example, login_example, refresh_example, verify_access_example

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
app.include_router(auth.router, prefix="/api/v1", tags=["인증"])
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
app.include_router(master_tables.router, prefix="/api/v1")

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
        {"name": "마스터 데이터", "description": "마스터 데이터 관리 API"},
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

    # 사용자 회원가입 예시 강제 삽입
    try:
        signup_path = openapi_schema["paths"]["/api/v1/users/signup"]["post"]
        signup_path["requestBody"]["content"]["application/json"]["example"] = signup_example
    except Exception as e:
        pass  # 경로가 없으면 무시

    # 인증 관련 예시 강제 삽입
    try:
        login_path = openapi_schema["paths"]["/api/v1/auth/login"]["post"]
        login_path["requestBody"]["content"]["application/json"]["example"] = login_example
    except Exception as e:
        pass
    try:
        refresh_path = openapi_schema["paths"]["/api/v1/auth/refresh"]["post"]
        refresh_path["requestBody"]["content"]["application/json"]["example"] = refresh_example
    except Exception as e:
        pass
    try:
        logout_path = openapi_schema["paths"]["/api/v1/auth/logout"]["post"]
        logout_path["requestBody"]["content"]["application/json"]["example"] = refresh_example
    except Exception as e:
        pass
    try:
        verify_access_path = openapi_schema["paths"]["/api/v1/auth/verify-access"]["post"]
        verify_access_path["requestBody"]["content"]["application/json"]["example"] = verify_access_example
    except Exception as e:
        pass
    try:
        verify_refresh_path = openapi_schema["paths"]["/api/v1/auth/verify-refresh"]["post"]
        verify_refresh_path["requestBody"]["content"]["application/json"]["example"] = refresh_example
    except Exception as e:
        pass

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

@app.get("/")
async def root():
    return {"message": "OMC API is running"}