"""
Celery 백그라운드 태스크
- 서류 파일 자동 삭제
- 만료된 서류 정리
- 검증 상태 업데이트
"""
import os
import json
import logging
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, Any, Optional
from celery import Celery
import redis as redis_sync
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.user_documents import UserDocuments, DocumentVerificationLog, DocumentStatus
from app.services.document_verification_service import document_verification_service
from app.models.random_calls import RandomCalls, CallStatus
from app.websocket_manager import websocket_manager
from app.database import get_redis

# Celery 설정 (도커/로컬 모두 동작하도록 REDIS_URL 사용)
REDIS_URL = os.getenv('REDIS_URL', 'redis://localhost:6379/0')
celery_app = Celery(
    'document_verification',
    broker=REDIS_URL,
    backend=REDIS_URL
)

# Celery 설정
celery_app.conf.update(
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='Asia/Seoul',
    enable_utc=True,
    beat_schedule={
        'cleanup-expired-documents': {
            'task': 'app.services.celery_tasks.cleanup_expired_documents',
            'schedule': 3600.0,  # 1시간마다 실행
        },
        'cleanup-old-files': {
            'task': 'app.services.celery_tasks.cleanup_old_files',
            'schedule': 86400.0,  # 24시간마다 실행
        },
        'random-call-housekeeping': {
            'task': 'app.services.celery_tasks.random_call_housekeeping',
            'schedule': 300.0,  # 5분마다 실행
        },
    },
)

logger = logging.getLogger(__name__)

@celery_app.task(bind=True, max_retries=3)
def delete_document_file(self, document_id: str, file_path: str, delay_seconds: int = 0):
    """
    서류 파일 삭제 태스크
    """
    try:
        if delay_seconds > 0:
            # 지연 실행
            from celery import current_task
            current_task.retry(countdown=delay_seconds)
        
        # 파일 존재 확인 및 삭제
        if os.path.exists(file_path):
            os.remove(file_path)
            logger.info(f"Document file deleted: {file_path}")
        else:
            logger.warning(f"Document file not found: {file_path}")
        
        # 데이터베이스 업데이트
        db = SessionLocal()
        try:
            document = db.query(UserDocuments).filter(
                UserDocuments.document_id == document_id
            ).first()
            
            if document:
                document.file_deleted_at = datetime.utcnow()
                db.commit()
                
                # 로그 기록
                log_record = DocumentVerificationLog(
                    log_id=f"LOG_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{document_id}",
                    user_code=document.user_code,
                    document_id=document_id,
                    action="FILE_DELETED",
                    action_detail=json.dumps({"file_path": file_path, "deleted_by": "celery_task"}),
                    created_at=datetime.utcnow()
                )
                db.add(log_record)
                db.commit()
                
        finally:
            db.close()
        
        return {
            "success": True,
            "document_id": document_id,
            "file_path": file_path,
            "deleted_at": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        logger.error(f"File deletion failed: {str(e)}")
        
        # 재시도 로직
        if self.request.retries < self.max_retries:
            raise self.retry(countdown=60 * (self.request.retries + 1), exc=e)
        
        return {
            "success": False,
            "error": str(e),
            "document_id": document_id,
            "file_path": file_path
        }

@celery_app.task
def cleanup_expired_documents():
    """
    만료된 서류 정리 태스크
    """
    try:
        db = SessionLocal()
        try:
            # 만료된 서류 조회
            expired_documents = db.query(UserDocuments).filter(
                UserDocuments.expires_at < datetime.utcnow(),
                UserDocuments.deleted_at.is_(None),
                UserDocuments.file_deleted_at.is_(None)
            ).all()
            
            deleted_count = 0
            for document in expired_documents:
                try:
                    # 파일 삭제
                    if os.path.exists(document.file_path):
                        os.remove(document.file_path)
                    
                    # 데이터베이스 업데이트
                    document.file_deleted_at = datetime.utcnow()  # 파일 삭제 시간 설정
                    document.deleted_at = datetime.utcnow()  # 문서 삭제 시간 설정
                    
                    # 로그 기록
                    log_record = DocumentVerificationLog(
                        log_id=f"LOG_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{document.document_id}",
                        user_code=document.user_code,
                        document_id=document.document_id,
                        action="EXPIRED_CLEANUP",
                        action_detail=json.dumps({
                            "expired_at": document.expires_at.isoformat(),
                            "file_path": document.file_path
                        }),
                        created_at=datetime.utcnow()
                    )
                    db.add(log_record)
                    deleted_count += 1
                    
                except Exception as e:
                    logger.error(f"Failed to cleanup document {document.document_id}: {str(e)}")
                    continue
            
            db.commit()
            
            logger.info(f"Cleanup completed: {deleted_count} expired documents processed")
            
            return {
                "success": True,
                "deleted_count": deleted_count,
                "processed_at": datetime.utcnow().isoformat()
            }
            
        finally:
            db.close()
            
    except Exception as e:
        logger.error(f"Cleanup expired documents failed: {str(e)}")
        return {
            "success": False,
            "error": str(e)
        }

@celery_app.task
def cleanup_old_files():
    """
    오래된 파일 정리 태스크 (물리적 파일 시스템 정리)
    """
    try:
        upload_dir = Path("uploads/documents")
        if not upload_dir.exists():
            return {"success": True, "message": "Upload directory not found"}
        
        # 30일 이상 된 파일 삭제
        cutoff_date = datetime.utcnow() - timedelta(days=30)
        deleted_files = []
        
        for file_path in upload_dir.rglob("*"):
            if file_path.is_file():
                try:
                    # 파일 수정 시간 확인
                    file_mtime = datetime.fromtimestamp(file_path.stat().st_mtime)
                    
                    if file_mtime < cutoff_date:
                        # 데이터베이스에서 해당 파일 확인
                        db = SessionLocal()
                        try:
                            document = db.query(UserDocuments).filter(
                                UserDocuments.file_path == str(file_path)
                            ).first()
                            
                            # 데이터베이스에 없거나 이미 삭제된 경우 파일 삭제
                            if not document or document.deleted_at is not None:
                                file_path.unlink()
                                deleted_files.append(str(file_path))
                                
                        finally:
                            db.close()
                            
                except Exception as e:
                    logger.error(f"Failed to process file {file_path}: {str(e)}")
                    continue
        
        logger.info(f"Old files cleanup completed: {len(deleted_files)} files deleted")
        
        return {
            "success": True,
            "deleted_files": deleted_files,
            "deleted_count": len(deleted_files),
            "processed_at": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Old files cleanup failed: {str(e)}")
        return {
            "success": False,
            "error": str(e)
        }

@celery_app.task(bind=True, max_retries=3)
def process_document_verification(self, document_id: str):
    """
    서류 검증 처리 태스크 (백그라운드 실행)
    """
    try:
        db = SessionLocal()
        try:
            document = db.query(UserDocuments).filter(
                UserDocuments.document_id == document_id
            ).first()
            
            if not document:
                logger.error(f"Document not found: {document_id}")
                return {"success": False, "error": "Document not found"}
            
            # 서류 검증 처리
            result = document_verification_service._process_document(document, db)
            
            return {
                "success": True,
                "document_id": document_id,
                "verification_result": result
            }
            
        finally:
            db.close()
            
    except Exception as e:
        logger.error(f"Document verification processing failed: {str(e)}")
        
        # 재시도 로직
        if self.request.retries < self.max_retries:
            raise self.retry(countdown=60 * (self.request.retries + 1), exc=e)
        
        return {
            "success": False,
            "error": str(e),
            "document_id": document_id
        }

@celery_app.task
def send_verification_notification(user_code: str, document_id: str, status: str, message: str):
    """
    검증 완료 알림 전송 태스크
    """
    try:
        # 푸시 알림 전송 (실제 구현에서는 FCM 서비스 연동)
        # from app.services.fcm_service import fcm_service
        # fcm_service.send_notification(user_code, "서류 검증 완료", message)
        
        # 데이터베이스 알림 기록
        db = SessionLocal()
        try:
            from app.models.user_notifications import UserNotifications
            
            notification = UserNotifications(
                user_code=user_code,
                notification_type="DOCUMENT_VERIFICATION",
                title="서류 검증 완료",
                message=message,
                data=json.dumps({
                    "document_id": document_id,
                    "status": status
                }),
                created_at=datetime.utcnow()
            )
            
            db.add(notification)
            db.commit()
            
        finally:
            db.close()
        
        logger.info(f"Verification notification sent: user={user_code}, document={document_id}")
        
        return {
            "success": True,
            "user_code": user_code,
            "document_id": document_id,
            "status": status
        }
        
    except Exception as e:
        logger.error(f"Notification sending failed: {str(e)}")
        return {
            "success": False,
            "error": str(e)
        }

@celery_app.task
def generate_verification_report():
    """
    검증 통계 리포트 생성 태스크
    """
    try:
        db = SessionLocal()
        try:
            # 최근 7일 통계
            week_ago = datetime.utcnow() - timedelta(days=7)
            
            # 총 업로드 수
            total_uploads = db.query(UserDocuments).filter(
                UserDocuments.uploaded_at >= week_ago
            ).count()
            
            # 검증 완료 수
            verified_count = db.query(UserDocuments).filter(
                UserDocuments.uploaded_at >= week_ago,
                UserDocuments.document_status == DocumentStatus.VERIFIED
            ).count()
            
            # 검증 실패 수
            rejected_count = db.query(UserDocuments).filter(
                UserDocuments.uploaded_at >= week_ago,
                UserDocuments.document_status == DocumentStatus.REJECTED
            ).count()
            
            # 처리 중 수
            processing_count = db.query(UserDocuments).filter(
                UserDocuments.uploaded_at >= week_ago,
                UserDocuments.document_status == DocumentStatus.PROCESSING
            ).count()
            
            report = {
                "period": "7_days",
                "generated_at": datetime.utcnow().isoformat(),
                "statistics": {
                    "total_uploads": total_uploads,
                    "verified_count": verified_count,
                    "rejected_count": rejected_count,
                    "processing_count": processing_count,
                    "success_rate": (verified_count / total_uploads * 100) if total_uploads > 0 else 0
                }
            }
            
            # 리포트 저장 (실제 구현에서는 파일 또는 별도 테이블에 저장)
            logger.info(f"Verification report generated: {report}")
            
            return report
            
        finally:
            db.close()
            
    except Exception as e:
        logger.error(f"Report generation failed: {str(e)}")
        return {
            "success": False,
            "error": str(e)
        }

# 헬퍼 함수들
def schedule_file_deletion(document_id: str, file_path: str, delay_hours: int = 24):
    """
    파일 삭제 스케줄링
    """
    delete_document_file.apply_async(
        args=[document_id, file_path],
        countdown=delay_hours * 3600  # 시간을 초로 변환
    )

def schedule_verification_processing(document_id: str, delay_seconds: int = 0):
    """
    검증 처리 스케줄링
    """
    process_document_verification.apply_async(
        args=[document_id],
        countdown=delay_seconds
    ) 

# =============================================================================
# Random Call - Distributed Timers
# =============================================================================

@celery_app.task
def random_call_response_timeout(call_id: str, user1_code: str, user2_code: str):
    """1분 응답 대기 타임아웃: 양측 미연결 시 취소 및 재매칭."""
    try:
        db = SessionLocal()
        try:
            # 연결 상태 확인 (Redis set)
            redis = celery_app.loop.run_until_complete(get_redis()) if hasattr(celery_app, 'loop') else None
            # Fallback 동기 접근은 지원 안되므로 skip; 연결 수는 DB/websocket_manager로 판단
            connected = set()
            try:
                # best-effort: websocket_manager holds in-memory map; cross-process may be inaccurate
                connected = celery_app.loop.run_until_complete(websocket_manager.get_random_call_users(call_id)) if hasattr(celery_app, 'loop') else set()
            except Exception:
                pass

            if len(connected) < 2:
                # DB 상태 업데이트
                call = db.query(RandomCalls).filter(RandomCalls.call_id == call_id).first()
                if call:
                    call.call_status = CallStatus.ENDED_BY_USER
                    call.ended_at = datetime.utcnow()
                    call.ended_by_user_code = None
                    db.commit()

                # 연결 종료 및 Redis 정리
                try:
                    celery_app.loop.run_until_complete(websocket_manager.disconnect_random_call(call_id)) if hasattr(celery_app, 'loop') else None
                except Exception:
                    pass

                try:
                    r = celery_app.loop.run_until_complete(get_redis()) if hasattr(celery_app, 'loop') else None
                    if r:
                        celery_app.loop.run_until_complete(r.delete(f"random_call_users:{call_id}"))
                        celery_app.loop.run_until_complete(r.delete(f"random_call_janus:{call_id}"))
                        celery_app.loop.run_until_complete(r.delete(f"random_call_session:{call_id}"))
                except Exception:
                    pass

        finally:
            db.close()
    except Exception as e:
        logger.error(f"random_call_response_timeout failed: {e}")


@celery_app.task
def random_call_auto_end(call_id: str):
    """5분 자동 종료: 통화 완료 처리."""
    try:
        db = SessionLocal()
        try:
            call = db.query(RandomCalls).filter(RandomCalls.call_id == call_id).first()
            if call:
                call.call_status = CallStatus.COMPLETED
                call.ended_at = datetime.utcnow()
                call.ended_by_user_code = None
                db.commit()

            # 알림 전송
            try:
                celery_app.loop.run_until_complete(websocket_manager.send_to_random_call(call_id, {
                    "type": "call_ended",
                    "message": "통화 시간이 종료되었습니다. (5분)",
                    "reason": "time_limit",
                    "ended_by": "system"
                })) if hasattr(celery_app, 'loop') else None
                celery_app.loop.run_until_complete(websocket_manager.disconnect_random_call(call_id)) if hasattr(celery_app, 'loop') else None
            except Exception:
                pass

            try:
                r = celery_app.loop.run_until_complete(get_redis()) if hasattr(celery_app, 'loop') else None
                if r:
                    celery_app.loop.run_until_complete(r.delete(f"random_call_users:{call_id}"))
                    celery_app.loop.run_until_complete(r.delete(f"random_call_janus:{call_id}"))
                    celery_app.loop.run_until_complete(r.delete(f"random_call_session:{call_id}"))
            except Exception:
                pass

        finally:
            db.close()
    except Exception as e:
        logger.error(f"random_call_auto_end failed: {e}")


def schedule_random_call_response_timeout(call_id: str, user1_code: str, user2_code: str, delay_seconds: int = 60):
    try:
        default_delay = int(os.getenv("RANDOM_CALL_RESPONSE_TIMEOUT_SECONDS", "60"))
    except Exception:
        default_delay = 60
    countdown = delay_seconds if delay_seconds is not None else default_delay
    random_call_response_timeout.apply_async(args=[call_id, user1_code, user2_code], countdown=countdown)


def schedule_random_call_auto_end(call_id: str, delay_seconds: int = 300):
    try:
        default_delay = int(os.getenv("RANDOM_CALL_DURATION_LIMIT_SECONDS", "300"))
    except Exception:
        default_delay = 300
    countdown = delay_seconds if delay_seconds is not None else default_delay
    random_call_auto_end.apply_async(args=[call_id], countdown=countdown)


@celery_app.task
def random_call_compensate(call_id: str):
    """보상 정리 태스크: 불일치 상태 정리 및 안전 종료."""
    try:
        db = SessionLocal()
        try:
            call = db.query(RandomCalls).filter(RandomCalls.call_id == call_id).first()
            if call and call.call_status == CallStatus.SCHEDULED:
                call.call_status = CallStatus.ENDED_BY_USER
                call.ended_at = datetime.utcnow()
                call.ended_by_user_code = None
                db.commit()

            # WS 및 Redis 정리
            try:
                celery_app.loop.run_until_complete(websocket_manager.disconnect_random_call(call_id)) if hasattr(celery_app, 'loop') else None
            except Exception:
                pass
            try:
                r = celery_app.loop.run_until_complete(get_redis()) if hasattr(celery_app, 'loop') else None
                if r:
                    celery_app.loop.run_until_complete(r.delete(f"random_call_users:{call_id}"))
                    celery_app.loop.run_until_complete(r.delete(f"random_call_janus:{call_id}"))
                    celery_app.loop.run_until_complete(r.delete(f"random_call_session:{call_id}"))
            except Exception:
                pass
        finally:
            db.close()
    except Exception as e:
        logger.error(f"random_call_compensate failed: {e}")


def schedule_random_call_compensation(call_id: str, delay_seconds: int = 0):
    random_call_compensate.apply_async(args=[call_id], countdown=delay_seconds)


@celery_app.task
def random_call_housekeeping():
    """
    랜덤통화 하우스키핑:
    - TTL 없는 세션 키 정리
    - 대기열 Gauge 갱신
    """
    try:
        r = redis_sync.from_url(os.getenv('REDIS_URL', 'redis://localhost:6379/0'))
        # Clean sessions without TTL
        cleaned = 0
        for prefix in ("random_call_session:", "random_call_janus:"):
            for key in r.scan_iter(f"{prefix}*"):
                ttl = r.ttl(key)
                if ttl == -1:  # no expiry
                    r.delete(key)
                    cleaned += 1
        # Gauge update
        try:
            from app.services.metrics import random_call_waiting_users
            qlen = r.llen("random_call_queue")
            random_call_waiting_users.set(qlen)
        except Exception:
            pass
        return {"success": True, "cleaned": cleaned}
    except Exception as e:
        logger.error(f"random_call_housekeeping failed: {e}")
        return {"success": False, "error": str(e)}