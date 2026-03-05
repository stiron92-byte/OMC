from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import List
from datetime import timedelta
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.httpsredirect import HTTPSRedirectMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.openapi.utils import get_openapi
from fastapi.staticfiles import StaticFiles

from app.database import get_db, engine, Base
from app.models import *
from app.services.matching_service import MatchingService
from app.services.daily_matching_scheduler import daily_matching_scheduler
from app.services.call_timeout_manager import call_timeout_manager
from app.services.call_duration_manager import call_duration_manager
from app.services.realtime_stt_service import realtime_stt_service
from app.services.circuit_breaker import circuit_breaker_registry
from app.services.logging_setup import init_logging, set_request_context, clear_request_context, new_request_id
import os
import requests

from app.api.v1 import auth, users, matching, user_profiles, heart_transactions, webrtc, system_monitor, oneonone_matching, psychological_matching, survey, test_fcm, user_notifications
from .routers import (
    user_ideal_preferences,
    user_reviews, payments, support_tickets,
    call_reports, call_next_steps, matching_results,
    match_meetings, user_decision, user_ideal_result, user_heart_wallet,
    master_tables, mypage, faq
)
from app.openapi_examples import signup_example, login_example, refresh_example, verify_access_example, check_user_id_example

# 데이터베이스 테이블 생성
Base.metadata.create_all(bind=engine)

# FastAPI 애플리케이션 생성
app = FastAPI(
    title="OMC API - Senior Matching Platform",
    description="OMC 백엔드 API",
    version="1.0.0",
    docs_url=None,
    redoc_url=None
)

# 애플리케이션 시작 이벤트
@app.on_event("startup")
async def startup_event():
    """애플리케이션 시작시 초기화"""
    import logging
    from app.services.janus_failover_service import janus_failover_service
    logger = logging.getLogger(__name__)
    
    try:
        # 로깅 초기화
        init_logging()
        # OpenTelemetry (optional, enabled via env OTEL_EXPORTER_OTLP_ENDPOINT)
        try:
            otlp_endpoint = os.getenv("OTEL_EXPORTER_OTLP_ENDPOINT")
            if otlp_endpoint:
                from opentelemetry import trace
                from opentelemetry.sdk.resources import Resource
                from opentelemetry.sdk.trace import TracerProvider
                from opentelemetry.sdk.trace.export import BatchSpanProcessor
                from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
                from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
                from opentelemetry.instrumentation.requests import RequestsInstrumentor
                resource = Resource(attributes={"service.name": "omc-backend"})
                provider = TracerProvider(resource=resource)
                processor = BatchSpanProcessor(OTLPSpanExporter(endpoint=otlp_endpoint))
                provider.add_span_processor(processor)
                trace.set_tracer_provider(provider)
                FastAPIInstrumentor.instrument_app(app)
                RequestsInstrumentor().instrument()
                logger.info("OpenTelemetry tracing initialized")
        except Exception as e:
            logger.warning(f"OpenTelemetry init skipped: {e}")
        # Janus Failover 서비스 초기화
        await janus_failover_service.initialize_default_instances()
        await janus_failover_service.health_check_all_instances()
        logger.info("Janus failover service initialized successfully")
        
        # 일일 매칭 스케줄러 시작
        await daily_matching_scheduler.start_scheduler()
        logger.info("Daily matching scheduler started")
        
        # STT 서비스 초기화
        if realtime_stt_service.stt_client:
            logger.info("STT service initialized")
        else:
            logger.warning("STT service not available")
        
        logger.info("🚀 OMC API startup completed successfully")
        
    except Exception as e:
        logger.error(f"Error during startup: {e}")

# HTTP 미들웨어: Request ID 및 사용자 컨텍스트 설정
@app.middleware("http")
async def request_context_middleware(request, call_next):
    try:
        rid = request.headers.get("X-Request-ID") or new_request_id()
        # 사용자 컨텍스트는 인증 이후 내부 로거에서 갱신될 수 있음
        set_request_context(rid, None)
        response = await call_next(request)
        response.headers["X-Request-ID"] = rid
        return response
    finally:
        clear_request_context()
# 애플리케이션 종료 이벤트
@app.on_event("shutdown")
async def shutdown_event():
    """애플리케이션 종료시 정리"""
    import logging
    logger = logging.getLogger(__name__)
    
    try:
        # 스케줄러 중지
        await daily_matching_scheduler.stop_scheduler()
        logger.info("Daily matching scheduler stopped")
        
        # 활성 타임아웃 정리
        for call_id in list(call_timeout_manager.active_timeouts.keys()):
            await call_timeout_manager.cancel_call_timeout(call_id)
        
        # 활성 통화 타이머 정리
        for call_id in list(call_duration_manager.active_call_timers.keys()):
            await call_duration_manager.stop_call_duration_timer(call_id)
        
        # 랜덤 통화 타이머 정리
        from app.services.random_call_timer_service import random_call_timer_service
        await random_call_timer_service.cleanup_all_timers()
        logger.info("Random call timers cleaned up")
        
        # STT 스트림 정리
        for call_id in list(realtime_stt_service.active_streams.keys()):
            await realtime_stt_service.stop_stt_stream(call_id)
        
        logger.info("🛑 OMC API shutdown completed")
        
    except Exception as e:
        logger.error(f"Error during shutdown: {e}")

# 보안 미들웨어 추가
app.add_middleware(
    TrustedHostMiddleware, 
    allowed_hosts=["localhost", "127.0.0.1", "*.omc.local", "omc249k.com", "*.omc249k.com"]
)

##TODO
# 1. 프로덕션 환경에서는 특정 도메인만 허용
# 2. 주석 처리된 부분으로 처리해야 보안강화에 특화됨

# CORS 설정 (프로덕션에서는 특정 도메인만 허용)
_default_origins = [
    "http://localhost:3000",
    "https://localhost:3000", 
    "http://127.0.0.1:3000",
    "https://127.0.0.1:3000",
    "https://omc249k.com",
    "http://omc249k.com",
    "https://www.omc249k.com",
    "http://www.omc249k.com",
]
_env_origins = os.getenv("ALLOWED_ORIGINS")
allow_origins = [o.strip() for o in _env_origins.split(",")] if _env_origins else _default_origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# HTTPS 강제 (프록시/터널 환경에서는 X-Forwarded-Proto 설정 필요)
if os.getenv("ENFORCE_HTTPS", "false").lower() == "true":
    app.add_middleware(HTTPSRedirectMiddleware)

# 보안 헤더(HSTS) 추가 미들웨어
@app.middleware("http")
async def security_headers_middleware(request, call_next):
    response = await call_next(request)
    try:
        hsts_max_age = int(os.getenv("SECURE_HSTS_SECONDS", "0"))
    except Exception:
        hsts_max_age = 0
    if hsts_max_age > 0:
        response.headers["Strict-Transport-Security"] = f"max-age={hsts_max_age}; includeSubDomains; preload"
    return response

# API 라우터 등록
app.include_router(auth.router, prefix="/api/v1", tags=["인증"])
app.include_router(users.router, prefix="/api/v1/users", tags=["사용자"])
app.include_router(matching.router, prefix="/api/v1/matching", tags=["매칭"])
app.include_router(user_profiles.router, prefix="/api/v1")
app.include_router(heart_transactions.router, prefix="/api/v1")
app.include_router(user_ideal_preferences.router, prefix="/api/v1")
app.include_router(user_notifications.router, prefix="/api/v1")
app.include_router(user_reviews.router, prefix="/api/v1")
app.include_router(payments.router, prefix="/api/v1")
app.include_router(support_tickets.router, prefix="/api/v1")
# app.include_router(random_calls.router, prefix="/api/v1")  # 새로운 API로 교체됨
app.include_router(call_reports.router, prefix="/api/v1")
app.include_router(call_next_steps.router, prefix="/api/v1")
app.include_router(matching_results.router, prefix="/api/v1")
app.include_router(match_meetings.router, prefix="/api/v1")
app.include_router(user_decision.router, prefix="/api/v1")
app.include_router(user_ideal_result.router, prefix="/api/v1")
app.include_router(user_heart_wallet.router, prefix="/api/v1")
app.include_router(master_tables.router, prefix="/api/v1")
app.include_router(faq.router, prefix="/api/v1", tags=["관리자 FAQ"])
app.include_router(webrtc.router, prefix="/api/v1/webrtc", tags=["WebRTC"])
app.include_router(system_monitor.router, prefix="/api/v1/system", tags=["시스템 모니터링"])
# mypage는 아래에서 별도로 등록됨

app.include_router(oneonone_matching.router, prefix="/api/v1", tags=["OneOnOne Matching"])
app.include_router(psychological_matching.router, prefix="/api/v1", tags=["Psychological Matching"])
app.include_router(survey.router, prefix="/api/v1", tags=["survey"])
app.include_router(test_fcm.router, prefix="/api/v1", tags=["FCM 테스트"])

# Log Viewer API
from app.api.v1 import log_viewer
app.include_router(log_viewer.router, prefix="/api/v1", tags=["로그 뷰어"])

# User Devices API (정상 등록)
from app.api.v1 import user_devices
app.include_router(user_devices.router, prefix="/api/v1", tags=["User Devices"])

# Matching Responses API
from app.api.v1 import matching_responses
app.include_router(matching_responses.router, prefix="/api/v1", tags=["Matching Responses"])

# Enhanced Matching API (개선된 1:1 매칭)
from app.api.v1 import enhanced_matching
app.include_router(enhanced_matching.router, prefix="/api/v1/enhanced-matching", tags=["Enhanced Matching"])

# Matching V2 API (새로운 매칭 시스템)
from app.api.v1 import matching_v2
app.include_router(matching_v2.router, prefix="/api/v1", tags=["Matching V2"])

# Document Verification API (서류 검증)
from app.api.v1 import document_verification
app.include_router(document_verification.router, prefix="/api/v1", tags=["Document Verification"])

# Random Calls API (새로운 랜덤전화)
from app.api.v1 import random_calls as new_random_calls
app.include_router(new_random_calls.router, prefix="/api/v1/random-calls")

# Profile Photos API (프로필 사진 업로드)
from app.api.v1 import profile_photos
app.include_router(profile_photos.router, prefix="/api/v1", tags=["프로필 사진"])

# Contacts API (연락처 업로드 및 지인 배제)
from app.api.v1 import contacts
app.include_router(contacts.router, prefix="/api/v1", tags=["연락처"])

# Mypage API (마이페이지)
from app.api.v1 import mypage
app.include_router(mypage.router, prefix="/api/v1", tags=["mypage"])

# 정적 파일 서빙 설정 (업로드된 파일들)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# 헬스체크 엔드포인트
@app.get("/health")
async def health_check():
    """애플리케이션 헬스체크"""
    import logging
    logger = logging.getLogger(__name__)
    
    try:
        # 데이터베이스 연결 확인
        from sqlalchemy import text
        db = next(get_db())
        db.execute(text("SELECT 1"))
        db.close()
        # Redis 연결 확인
        try:
            from app.database import get_redis
            redis = await get_redis()
            await redis.ping()
            redis_ok = True
        except Exception as e:
            redis_ok = False
            logger.warning(f"Redis ping failed: {e}")
        # Janus HTTP 인터페이스 확인(선택)
        janus_ok = None
        try:
            janus_url = os.getenv("JANUS_URL", "http://janus:8088")
            # Janus Gateway expects POST to /janus; GET may be 405; just attempt reachability
            r = requests.get(janus_url, timeout=1.5)
            janus_ok = r.status_code < 500
        except Exception as e:
            janus_ok = False
            logger.warning(f"Janus check failed: {e}")
        
        logger.info("Health check passed")
        return {
            "status": "healthy",
            "timestamp": datetime.utcnow().isoformat(),
            "version": "1.0.0",
            "dependencies": {
                "db": True,
                "redis": redis_ok,
                "janus_http": janus_ok
            }
        }
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Service unhealthy: {str(e)}"
        )

# Prometheus metrics endpoint
try:
    from prometheus_client import generate_latest, CONTENT_TYPE_LATEST

    @app.get("/metrics")
    async def metrics():
        return FastAPI.responses.Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)
except Exception:
    pass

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
        {"name": "마스터 데이터", "description": "마스터 데이터 관리 API"},
        {"name": "OneOnOne Matching", "description": "1:1 매칭 시스템 API"},
        {"name": "Psychological Matching", "description": "심리학적 매칭 시스템 API"},        
        {"name": "survey", "description": "설문조사 API"},
        {"name": "매칭", "description": "사용자 매칭 관련 API"},                
        {"name": "WebRTC", "description": "WebRTC 통화 관련 API"},
        {"name": "시스템 모니터링", "description": "시스템 상태 모니터링 API"},
        {"name": "heart-transactions", "description": "하트 거래 관리 API"},
        {"name": "user-ideal-preferences", "description": "사용자 이상형 선호도 API"},
        {"name": "user-notifications", "description": "사용자 알림 관리 API"},
        {"name": "user-reviews", "description": "사용자 리뷰 관리 API"},
        {"name": "payments", "description": "결제 관리 API"},
        {"name": "support-tickets", "description": "고객 지원 티켓 API"},
        {"name": "random-calls", "description": "랜덤 통화 관리 API"},
        {"name": "call-reports", "description": "통화 신고 관리 API"},
        {"name": "call-next-steps", "description": "통화 다음 단계 관리 API"},
        {"name": "matching-results", "description": "매칭 결과 관리 API"},
        {"name": "match-meetings", "description": "매칭 미팅 관리 API"},
        {"name": "user-decision", "description": "사용자 결정 관리 API"},
        {"name": "user-ideal-result", "description": "사용자 이상형 결과 API"},
        {"name": "user-heart-wallets", "description": "사용자 하트 지갑 관리 API"},
        {"name": "마스터 데이터", "description": "마스터 데이터 관리 API"},
        {"name": "mypage", "description": "마이페이지 API"},
        {"name": "관리자 FAQ", "description": "관리자 FAQ 관리 API"},
        {"name": "프로필 사진", "description": "프로필 사진 업로드 및 관리 API"},
        {"name": "연락처", "description": "연락처 업로드 및 지인 매칭 배제 API"},
    ]
    
    # 보안 스키마 추가
    if "components" not in openapi_schema:
        openapi_schema["components"] = {}
    if "securitySchemes" not in openapi_schema["components"]:
        openapi_schema["components"]["securitySchemes"] = {}
    
    # OAuth2PasswordBearer 스키마 추가
    openapi_schema["components"]["securitySchemes"]["OAuth2PasswordBearer"] = {
        "type": "oauth2",
        "flows": {
            "password": {
                "tokenUrl": "/api/v1/auth/login",
                "scopes": {}
            }
        }
    }
    
    # HTTP Bearer 스키마도 추가
    openapi_schema["components"]["securitySchemes"]["HTTPBearer"] = {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
    }

    # === 자동화: security가 있는 모든 API에 HTTPBearer 추가 ===
    for path, methods in openapi_schema["paths"].items():
        for method in methods:
            method_obj = methods[method]
            # security가 이미 있는 API만 대상으로 함
            if "security" in method_obj:
                # 이미 HTTPBearer가 없을 때만 추가
                if not any("HTTPBearer" in sec for sec in method_obj["security"]):
                    method_obj["security"].append({"HTTPBearer": []})

    # 사용자 회원가입 예시 강제 삽입
    try:
        signup_path = openapi_schema["paths"]["/api/v1/users/signup"]["post"]
        signup_path["requestBody"]["content"]["application/json"]["example"] = signup_example
    except Exception as e:
        pass  # 경로가 없으면 무시

    # 아이디 중복체크 예시 강제 삽입
    try:
        check_user_id_path = openapi_schema["paths"]["/api/v1/users/check-user-id"]["post"]
        check_user_id_path["requestBody"]["content"]["application/json"]["example"] = check_user_id_example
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

@app.on_event("startup")
async def startup_event_matching():
    """애플리케이션 시작 시 실행 - 매칭 스케줄러"""
    from app.database import SessionLocal
    from app.services.matching_service import MatchingService
    
    # 매칭 스케줄러 시작
    db = SessionLocal()
    try:
        matching_service = MatchingService(db)
        await matching_service.schedule_matching()
        print("Matching scheduler started successfully")
    except Exception as e:
        print(f"Error starting matching scheduler: {e}")
    finally:
        db.close()

@app.get("/")
async def root():
    return {"message": "OMC API is running"}