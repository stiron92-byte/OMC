import asyncio
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.services.fcm_service import fcm_service
from app.crud import user_devices as device_crud
from app.crud import user_notifications as notification_crud
from app.schemas.user_notifications import UserNotificationCreate, NotificationType, NotificationStatus
from app.models.users import Users
import logging

logger = logging.getLogger(__name__)

class PushNotificationService:
    def __init__(self):
        self.fcm_service = fcm_service

    async def send_matching_notification(
        self, 
        db: Session, 
        user_codes: List[str], 
        matching_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """매칭 성사 후 사용자들에게 푸시 알림 발송"""
        results = {
            "success_count": 0,
            "failed_count": 0,
            "errors": []
        }

        for user_code in user_codes:
            try:
                # 사용자의 활성 FCM 토큰 조회
                fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, user_code)
                
                if not fcm_tokens:
                    logger.warning(f"User {user_code} has no active FCM tokens")
                    results["failed_count"] += 1
                    results["errors"].append(f"User {user_code}: No FCM tokens")
                    continue

                # 푸시 메시지 구성
                title = "🎉 매칭이 성사되었습니다!"
                body = "새로운 매칭을 확인해보세요!"
                data_message = {
                    "type": "matching_success",
                    "user_code": user_code,
                    "matching_id": matching_data.get("matching_id"),
                    "timestamp": str(asyncio.get_event_loop().time())
                }

                # FCM 푸시 발송
                fcm_result = self.fcm_service.send_push(
                    registration_ids=fcm_tokens,
                    title=title,
                    body=body,
                    data_message=data_message
                )

                # 결과 로깅
                logger.info(f"FCM push sent to user {user_code}: {fcm_result}")

                # DB에 알림 기록 저장
                await self._save_notification_to_db(db, user_code, title, body, matching_data)

                results["success_count"] += 1

            except Exception as e:
                logger.error(f"Error sending push to user {user_code}: {str(e)}")
                results["failed_count"] += 1
                results["errors"].append(f"User {user_code}: {str(e)}")

        return results

    async def send_acceptance_notification(
        self, 
        db: Session, 
        user_code: str, 
        partner_code: str,
        is_accepted: bool
    ) -> Dict[str, Any]:
        """매칭 수락/거절 알림 발송"""
        try:
            fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, user_code)
            
            if not fcm_tokens:
                logger.warning(f"User {user_code} has no active FCM tokens")
                return {"success": False, "error": "No FCM tokens"}

            if is_accepted:
                title = "💕 매칭이 수락되었습니다!"
                body = "상대방이 매칭을 수락했습니다. 통화를 시작할 수 있습니다!"
                notification_type = NotificationType.MATCH
            else:
                title = "😔 매칭이 거절되었습니다"
                body = "상대방이 매칭을 거절했습니다."
                notification_type = NotificationType.MATCH

            data_message = {
                "type": "matching_response",
                "user_code": user_code,
                "partner_code": partner_code,
                "is_accepted": is_accepted,
                "timestamp": str(asyncio.get_event_loop().time())
            }

            fcm_result = self.fcm_service.send_push(
                registration_ids=fcm_tokens,
                title=title,
                body=body,
                data_message=data_message
            )

            # DB에 알림 기록 저장
            await self._save_notification_to_db(db, user_code, title, body, {
                "partner_code": partner_code,
                "is_accepted": is_accepted
            })

            logger.info(f"Acceptance notification sent to user {user_code}: {fcm_result}")
            return {"success": True, "fcm_result": fcm_result}

        except Exception as e:
            logger.error(f"Error sending acceptance notification to user {user_code}: {str(e)}")
            return {"success": False, "error": str(e)}

    async def send_timeout_notification(
        self, 
        db: Session, 
        user_code: str, 
        matching_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """매칭 타임아웃 알림 발송"""
        try:
            fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, user_code)
            
            if not fcm_tokens:
                logger.warning(f"User {user_code} has no active FCM tokens")
                return {"success": False, "error": "No FCM tokens"}

            title = "⏰ 매칭 응답 시간이 만료되었습니다"
            body = "24시간 내에 응답하지 않아 매칭이 취소되었습니다."
            
            data_message = {
                "type": "matching_timeout",
                "user_code": user_code,
                "matching_id": matching_data.get("matching_id"),
                "timestamp": str(asyncio.get_event_loop().time())
            }

            fcm_result = self.fcm_service.send_push(
                registration_ids=fcm_tokens,
                title=title,
                body=body,
                data_message=data_message
            )

            # DB에 알림 기록 저장
            await self._save_notification_to_db(db, user_code, title, body, matching_data)

            logger.info(f"Timeout notification sent to user {user_code}: {fcm_result}")
            return {"success": True, "fcm_result": fcm_result}

        except Exception as e:
            logger.error(f"Error sending timeout notification to user {user_code}: {str(e)}")
            return {"success": False, "error": str(e)}

    async def _save_notification_to_db(
        self, 
        db: Session, 
        user_code: str, 
        title: str, 
        body: str, 
        related_data: Dict[str, Any]
    ):
        """DB에 알림 기록 저장"""
        try:
            notification_data = UserNotificationCreate(
                user_code=user_code,
                notification_type=NotificationType.MATCH,
                title=title,
                message=body,
                status=NotificationStatus.UNREAD,
                related_id=related_data.get("matching_id"),
                is_active=True
            )
            
            notification_crud.create_user_notification(db, notification_data)
            logger.info(f"Notification saved to DB for user {user_code}")
            
        except Exception as e:
            logger.error(f"Error saving notification to DB for user {user_code}: {str(e)}")

    async def send_bulk_notifications(
        self, 
        db: Session, 
        notifications: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """대량 푸시 알림 발송"""
        results = {
            "total": len(notifications),
            "success_count": 0,
            "failed_count": 0,
            "errors": []
        }

        for notification in notifications:
            try:
                user_code = notification["user_code"]
                title = notification["title"]
                body = notification["body"]
                data_message = notification.get("data_message", {})

                fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, user_code)
                
                if fcm_tokens:
                    fcm_result = self.fcm_service.send_push(
                        registration_ids=fcm_tokens,
                        title=title,
                        body=body,
                        data_message=data_message
                    )
                    
                    # DB에 알림 기록 저장
                    await self._save_notification_to_db(db, user_code, title, body, data_message)
                    
                    results["success_count"] += 1
                    logger.info(f"Bulk notification sent to user {user_code}")
                else:
                    results["failed_count"] += 1
                    results["errors"].append(f"User {user_code}: No FCM tokens")

            except Exception as e:
                results["failed_count"] += 1
                results["errors"].append(f"User {user_code}: {str(e)}")
                logger.error(f"Error in bulk notification for user {user_code}: {str(e)}")

        return results

# 싱글톤 인스턴스
push_notification_service = PushNotificationService()

# 추가된 개선된 매칭 관련 알림 메서드들
class EnhancedPushNotificationMethods:
    """향상된 매칭 시스템을 위한 추가 푸시 알림 메서드들"""
    
    @staticmethod
    async def send_matching_request_notification(
        db: Session,
        candidate_code: str,
        requester_code: str,
        matching_id: str
    ) -> Dict[str, Any]:
        """매칭 요청 알림 발송"""
        try:
            fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, candidate_code)
            
            if not fcm_tokens:
                logger.warning(f"User {candidate_code} has no active FCM tokens")
                return {"success": False, "error": "No FCM tokens"}

            title = "💕 새로운 매칭 요청이 있습니다!"
            body = "1:1 매칭 요청을 받으시겠습니까? 3일 이내에 응답해주세요."
            
            data_message = {
                "type": "matching_request",
                "matching_id": matching_id,
                "requester_code": requester_code,
                "candidate_code": candidate_code,
                "expires_hours": "72"
            }

            fcm_result = push_notification_service.fcm_service.send_push(
                registration_ids=fcm_tokens,
                title=title,
                body=body,
                data_message=data_message
            )

            # DB에 알림 기록 저장
            await push_notification_service._save_notification_to_db(db, candidate_code, title, body, data_message)

            logger.info(f"Matching request notification sent to {candidate_code}: {fcm_result}")
            return {"success": True, "fcm_result": fcm_result}

        except Exception as e:
            logger.error(f"Error sending matching request notification: {str(e)}")
            return {"success": False, "error": str(e)}

    @staticmethod
    async def send_profile_notification(
        db: Session,
        requester_code: str,
        candidate_code: str,
        matching_id: str
    ) -> Dict[str, Any]:
        """프로필 전송 알림 발송 (상세 프로필 정보 포함)"""
        try:
            fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, requester_code)
            
            if not fcm_tokens:
                logger.warning(f"User {requester_code} has no active FCM tokens")
                return {"success": False, "error": "No FCM tokens"}

            # 후보자 상세 프로필 정보 조회
            from app.crud.user_profiles import get_user_profile_with_display_names
            candidate_profile = get_user_profile_with_display_names(db, candidate_code)
            
            if not candidate_profile:
                logger.error(f"Failed to get profile for candidate {candidate_code}")
                return {"success": False, "error": "Candidate profile not found"}
            
            title = "✨ 매칭 수락자가 있습니다!"
            body = f"{candidate_profile['name']}님이 매칭을 수락했습니다. 프로필을 확인해보세요!"
            
            data_message = {
                "type": "profile_notification",
                "matching_id": matching_id,
                "candidate_code": candidate_code,
                "candidate_profile": {
                    "user_code": candidate_profile["user_code"],
                    "name": candidate_profile["name"],
                    "age": candidate_profile["age"],
                    "gender": candidate_profile["gender"],
                    "height": candidate_profile["height"],
                    "weight": candidate_profile["weight"],
                    "location": candidate_profile["location"],
                    "financial_status": candidate_profile["financial_status"],
                    "religion": candidate_profile["religion"],
                    "drinking": candidate_profile["drinking"],
                    "smoking": candidate_profile["smoking"],
                    "marital_status": candidate_profile["marital_status"],
                    "children": candidate_profile["children"],
                    "education": candidate_profile["education"],
                    "income": candidate_profile["income"],
                    "job": candidate_profile["job"],
                    "hobby": candidate_profile["hobby"],
                    "profile_photo_url": candidate_profile["profile_photo_url"],
                    "id_photo_url": candidate_profile["id_photo_url"],
                    "photo_match_result": candidate_profile["photo_match_result"]
                }
            }

            fcm_result = push_notification_service.fcm_service.send_push(
                registration_ids=fcm_tokens,
                title=title,
                body=body,
                data_message=data_message
            )

            # DB에 알림 기록 저장
            await push_notification_service._save_notification_to_db(db, requester_code, title, body, data_message)

            logger.info(f"Profile notification sent to {requester_code} with detailed profile data")
            return {"success": True, "fcm_result": fcm_result}

        except Exception as e:
            logger.error(f"Error sending profile notification: {str(e)}")
            return {"success": False, "error": str(e)}

    @staticmethod
    async def send_rejection_notification(
        db: Session,
        requester_code: str,
        candidate_code: str,
        matching_id: str
    ) -> Dict[str, Any]:
        """거절 알림 발송 (상세 프로필 정보 포함)"""
        try:
            fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, requester_code)
            
            if not fcm_tokens:
                logger.warning(f"User {requester_code} has no active FCM tokens")
                return {"success": False, "error": "No FCM tokens"}

            # 후보자 상세 프로필 정보 조회
            from app.crud.user_profiles import get_user_profile_with_display_names
            candidate_profile = get_user_profile_with_display_names(db, candidate_code)
            
            if not candidate_profile:
                logger.error(f"Failed to get profile for candidate {candidate_code}")
                return {"success": False, "error": "Candidate profile not found"}
            
            title = "💔 매칭이 거절되었습니다"
            body = f"{candidate_profile['name']}님이 매칭을 거절했습니다."
            
            data_message = {
                "type": "rejection_notification",
                "matching_id": matching_id,
                "candidate_code": candidate_code,
                "candidate_profile": {
                    "user_code": candidate_profile["user_code"],
                    "name": candidate_profile["name"],
                    "age": candidate_profile["age"],
                    "gender": candidate_profile["gender"],
                    "height": candidate_profile["height"],
                    "weight": candidate_profile["weight"],
                    "location": candidate_profile["location"],
                    "financial_status": candidate_profile["financial_status"],
                    "religion": candidate_profile["religion"],
                    "drinking": candidate_profile["drinking"],
                    "smoking": candidate_profile["smoking"],
                    "marital_status": candidate_profile["marital_status"],
                    "children": candidate_profile["children"],
                    "education": candidate_profile["education"],
                    "income": candidate_profile["income"],
                    "job": candidate_profile["job"],
                    "hobby": candidate_profile["hobby"],
                    "profile_photo_url": candidate_profile["profile_photo_url"],
                    "id_photo_url": candidate_profile["id_photo_url"],
                    "photo_match_result": candidate_profile["photo_match_result"]
                }
            }

            fcm_result = push_notification_service.fcm_service.send_push(
                registration_ids=fcm_tokens,
                title=title,
                body=body,
                data_message=data_message
            )

            # DB에 알림 기록 저장
            await push_notification_service._save_notification_to_db(db, requester_code, title, body, data_message)

            logger.info(f"Rejection notification sent to {requester_code} with detailed profile data")
            return {"success": True, "fcm_result": fcm_result}

        except Exception as e:
            logger.error(f"Error sending rejection notification: {str(e)}")
            return {"success": False, "error": str(e)}

    @staticmethod
    async def send_matching_success_notification(
        db: Session,
        requester_code: str,
        matched_candidate_code: str
    ) -> Dict[str, Any]:
        """매칭 성공 알림 발송"""
        try:
            # 양쪽 모두에게 알림 발송
            results = []
            
            for user_code in [requester_code, matched_candidate_code]:
                fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, user_code)
                
                if not fcm_tokens:
                    logger.warning(f"User {user_code} has no active FCM tokens")
                    continue

                title = "🎉 매칭이 성사되었습니다!"
                body = "축하합니다! 서로 매칭을 수락하여 연결되었습니다."
                
                data_message = {
                    "type": "matching_success",
                    "requester_code": requester_code,
                    "matched_candidate_code": matched_candidate_code,
                    "partner_code": matched_candidate_code if user_code == requester_code else requester_code
                }

                fcm_result = push_notification_service.fcm_service.send_push(
                    registration_ids=fcm_tokens,
                    title=title,
                    body=body,
                    data_message=data_message
                )

                # DB에 알림 기록 저장
                await push_notification_service._save_notification_to_db(db, user_code, title, body, data_message)
                
                results.append({"user_code": user_code, "fcm_result": fcm_result})

            logger.info(f"Matching success notifications sent to both users")
            return {"success": True, "results": results}

        except Exception as e:
            logger.error(f"Error sending matching success notifications: {str(e)}")
            return {"success": False, "error": str(e)}

    @staticmethod
    async def send_matching_cancelled_notification(
        db: Session,
        user_code: str,
        reason: str
    ) -> Dict[str, Any]:
        """매칭 취소 알림 발송"""
        try:
            fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, user_code)
            
            if not fcm_tokens:
                logger.warning(f"User {user_code} has no active FCM tokens")
                return {"success": False, "error": "No FCM tokens"}

            title = "💔 매칭이 취소되었습니다"
            body = reason
            
            data_message = {
                "type": "matching_cancelled",
                "user_code": user_code,
                "reason": reason
            }

            fcm_result = push_notification_service.fcm_service.send_push(
                registration_ids=fcm_tokens,
                title=title,
                body=body,
                data_message=data_message
            )

            # DB에 알림 기록 저장
            await push_notification_service._save_notification_to_db(db, user_code, title, body, data_message)

            logger.info(f"Matching cancelled notification sent to {user_code}: {fcm_result}")
            return {"success": True, "fcm_result": fcm_result}

        except Exception as e:
            logger.error(f"Error sending matching cancelled notification: {str(e)}")
            return {"success": False, "error": str(e)}

    @staticmethod
    async def send_no_match_notification(
        db: Session,
        user_code: str
    ) -> Dict[str, Any]:
        """매칭 대상 없음 알림 발송"""
        try:
            fcm_tokens = device_crud.get_active_fcm_tokens_by_user_code(db, user_code)
            
            if not fcm_tokens:
                logger.warning(f"User {user_code} has no active FCM tokens")
                return {"success": False, "error": "No FCM tokens"}

            title = "😔 현재 매칭 가능한 상대가 없습니다"
            body = "현재 회원님과 매칭 가능한 상대가 없습니다. 나중에 다시 시도해보세요."
            
            data_message = {
                "type": "no_match_available",
                "user_code": user_code
            }

            fcm_result = push_notification_service.fcm_service.send_push(
                registration_ids=fcm_tokens,
                title=title,
                body=body,
                data_message=data_message
            )

            # DB에 알림 기록 저장
            await push_notification_service._save_notification_to_db(db, user_code, title, body, data_message)

            logger.info(f"No match notification sent to {user_code}: {fcm_result}")
            return {"success": True, "fcm_result": fcm_result}

        except Exception as e:
            logger.error(f"Error sending no match notification: {str(e)}")
            return {"success": False, "error": str(e)}

# 기존 push_notification_service에 새로운 메서드들 추가
push_notification_service.send_matching_request_notification = EnhancedPushNotificationMethods.send_matching_request_notification
push_notification_service.send_profile_notification = EnhancedPushNotificationMethods.send_profile_notification  
push_notification_service.send_rejection_notification = EnhancedPushNotificationMethods.send_rejection_notification
push_notification_service.send_matching_success_notification = EnhancedPushNotificationMethods.send_matching_success_notification
push_notification_service.send_matching_cancelled_notification = EnhancedPushNotificationMethods.send_matching_cancelled_notification
push_notification_service.send_no_match_notification = EnhancedPushNotificationMethods.send_no_match_notification 