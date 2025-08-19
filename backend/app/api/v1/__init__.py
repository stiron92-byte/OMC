from fastapi import APIRouter
from app.api.v1 import auth, users, matching, user_reviews, payments, support_tickets, heart_transactions, user_heart_wallet, user_notifications, user_profiles, user_ideal_preferences, user_ideal_result, survey, random_calls, contacts, profile_photos, test_matching, test_survey
from . import webrtc
from . import system_monitor

api_router = APIRouter()

# API 버전 1 라우터 등록
api_router.include_router(auth.router, prefix="/auth", tags=["인증"])
api_router.include_router(users.router)
api_router.include_router(survey.router)
api_router.include_router(matching.router)
api_router.include_router(user_reviews.router, prefix="/user-reviews", tags=["유저 리뷰"])
api_router.include_router(payments.router, prefix="/payments", tags=["결제 내역"])
api_router.include_router(support_tickets.router, prefix="/support-tickets", tags=["고객 문의"])
api_router.include_router(heart_transactions.router, prefix="/heart-transactions", tags=["하트 거래 내역"])
api_router.include_router(user_heart_wallet.router, prefix="/user-heart-wallet", tags=["하트 지갑"])
api_router.include_router(user_notifications.router, prefix="/user-notifications", tags=["유저 알림"])
api_router.include_router(user_profiles.router, prefix="/user-profiles", tags=["유저 프로필"])
api_router.include_router(user_ideal_preferences.router, prefix="/user-ideal-preferences", tags=["이상형 선호"])
api_router.include_router(user_ideal_result.router, prefix="/user-ideal-result", tags=["이상형 결과"])
api_router.include_router(random_calls.router)
api_router.include_router(webrtc.router, prefix="/webrtc", tags=["WebRTC"])
api_router.include_router(system_monitor.router, prefix="/system-monitor", tags=["시스템 모니터링"])
api_router.include_router(contacts.router, prefix="/contacts", tags=["연락처"])
api_router.include_router(profile_photos.router, prefix="/profile-photos", tags=["프로필 사진"])
api_router.include_router(test_matching.router, prefix="/test-matching", tags=["테스트 매칭"])
api_router.include_router(test_survey.router, prefix="/test-survey", tags=["테스트 설문"]) 