from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.fcm_service import fcm_service
from app.services.push_notification_service import push_notification_service
from app.crud import user_devices as device_crud
from typing import List, Dict, Any
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/test-fcm/send")
async def test_fcm_send(
    title: str = "🧪 FCM 테스트 알림",
    body: str = "새로운 FCM 설정이 정상적으로 작동합니다!",
    user_code: str = None,
    db: Session = Depends(get_db)
):
    """FCM 테스트 메시지 발송"""
    try:
        if user_code:
            # 특정 사용자에게 발송
            fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, user_code)
            if not fcm_tokens:
                raise HTTPException(status_code=404, detail=f"User {user_code} has no active FCM tokens")
        else:
            # 모든 활성 토큰에 발송 (테스트용)
            fcm_tokens = device_crud.get_all_active_fcm_tokens(db)
            if not fcm_tokens:
                raise HTTPException(status_code=404, detail="No active FCM tokens found")

        # 테스트 메시지 데이터
        data_message = {
            "type": "test_notification",
            "test_id": f"test_{int(__import__('time').time())}",
            "timestamp": str(__import__('time').time())
        }

        # FCM 발송
        results = fcm_service.send_push(
            registration_ids=fcm_tokens,
            title=title,
            body=body,
            data_message=data_message
        )

        # 결과 분석
        success_count = sum(1 for result in results if result.get("success"))
        failed_count = len(results) - success_count
        
        logger.info(f"FCM test results: {success_count} success, {failed_count} failed")
        
        return {
            "message": "FCM 테스트 메시지 발송 완료",
            "total_sent": len(results),
            "success_count": success_count,
            "failed_count": failed_count,
            "results": results,
            "test_data": {
                "title": title,
                "body": body,
                "data_message": data_message
            }
        }

    except Exception as e:
        logger.error(f"FCM test failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"FCM test failed: {str(e)}")

@router.post("/test-fcm/app-push")
async def test_app_push(
    user_code: str,
    notification_type: str = "matching_success",
    db: Session = Depends(get_db)
):
    """앱 전용 푸시 알림 테스트"""
    try:
        # 사용자 FCM 토큰 확인
        fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, user_code)
        if not fcm_tokens:
            raise HTTPException(status_code=404, detail=f"User {user_code} has no active FCM tokens")

        # 알림 타입별 테스트 데이터
        test_data = {
            "matching_success": {
                "title": "🎉 매칭이 성사되었습니다!",
                "body": "새로운 매칭을 확인해보세요!",
                "data": {
                    "type": "matching_success",
                    "matching_id": f"test_match_{int(__import__('time').time())}",
                    "user_code": user_code
                }
            },
            "matching_request": {
                "title": "💕 새로운 매칭 요청이 있습니다!",
                "body": "1:1 매칭 요청을 받으시겠습니까? 3일 이내에 응답해주세요.",
                "data": {
                    "type": "matching_request",
                    "matching_id": f"test_request_{int(__import__('time').time())}",
                    "requester_code": "test_requester",
                    "candidate_code": user_code
                }
            },
            "matching_response": {
                "title": "💕 매칭이 수락되었습니다!",
                "body": "상대방이 매칭을 수락했습니다!",
                "data": {
                    "type": "matching_response",
                    "matching_id": f"test_response_{int(__import__('time').time())}",
                    "is_accepted": "true",
                    "user_code": user_code
                }
            },
            "call_notification": {
                "title": "📞 통화 요청이 있습니다!",
                "body": "상대방이 통화를 요청했습니다.",
                "data": {
                    "type": "call_notification",
                    "call_id": f"test_call_{int(__import__('time').time())}",
                    "user_code": user_code
                }
            }
        }

        if notification_type not in test_data:
            raise HTTPException(status_code=400, detail=f"Invalid notification type: {notification_type}")

        test_info = test_data[notification_type]
        
        # FCM 발송
        results = fcm_service.send_push(
            registration_ids=fcm_tokens,
            title=test_info["title"],
            body=test_info["body"],
            data_message=test_info["data"]
        )

        # 결과 분석
        success_count = sum(1 for result in results if result.get("success"))
        failed_count = len(results) - success_count
        
        logger.info(f"App push test results for user {user_code}: {success_count} success, {failed_count} failed")
        
        return {
            "message": f"앱 푸시 테스트 완료 ({notification_type})",
            "user_code": user_code,
            "notification_type": notification_type,
            "total_sent": len(results),
            "success_count": success_count,
            "failed_count": failed_count,
            "results": results,
            "test_data": test_info
        }

    except Exception as e:
        logger.error(f"App push test failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"App push test failed: {str(e)}")

@router.get("/test-fcm/tokens")
async def get_fcm_tokens(db: Session = Depends(get_db)):
    """등록된 FCM 토큰 목록 조회"""
    try:
        tokens = device_crud.get_all_active_fcm_tokens(db)
        return {
            "total_tokens": len(tokens),
            "tokens": [token[:20] + "..." for token in tokens]
        }
    except Exception as e:
        logger.error(f"Failed to get FCM tokens: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get FCM tokens: {str(e)}")

@router.get("/test-fcm/status")
async def get_fcm_status():
    """FCM 서비스 상태 확인"""
    try:
        project_id = fcm_service._project_id
        return {
            "status": "active",
            "project_id": project_id,
            "fcm_url": fcm_service._fcm_url,
            "service_account_configured": bool(fcm_service.service_account_json)
        }
    except Exception as e:
        logger.error(f"FCM status check failed: {str(e)}")
        return {
            "status": "error",
            "error": str(e)
        }

@router.get("/test-fcm/user-tokens/{user_code}")
async def get_user_fcm_tokens(user_code: str, db: Session = Depends(get_db)):
    """특정 사용자의 FCM 토큰 조회"""
    try:
        tokens = device_crud.get_active_fcm_tokens_by_user_code(db, user_code)
        return {
            "user_code": user_code,
            "total_tokens": len(tokens),
            "tokens": [token[:20] + "..." for token in tokens]
        }
    except Exception as e:
        logger.error(f"Failed to get user FCM tokens: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get user FCM tokens: {str(e)}")
