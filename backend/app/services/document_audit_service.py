"""
서류 검증 감사 로그 및 보안 모니터링 서비스
- 상세 감사 로그 기록
- 보안 이벤트 모니터링
- 의심스러운 활동 탐지
- 규정 준수 리포팅
"""
import json
import logging
import hashlib
from datetime import datetime, timedelta
from typing import Dict, Any, Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func, desc
from app.models.user_documents import DocumentVerificationLog, UserDocuments, DocumentStatus
from app.models.users import Users
import uuid
from dataclasses import dataclass
from enum import Enum

logger = logging.getLogger(__name__)

class SecurityEventType(Enum):
    """보안 이벤트 타입"""
    SUSPICIOUS_UPLOAD = "suspicious_upload"
    MULTIPLE_ATTEMPTS = "multiple_attempts"
    INVALID_FILE_TYPE = "invalid_file_type"
    LARGE_FILE_UPLOAD = "large_file_upload"
    RAPID_REQUESTS = "rapid_requests"
    FAILED_VERIFICATION = "failed_verification"
    UNUSUAL_PATTERN = "unusual_pattern"

@dataclass
class SecurityEvent:
    """보안 이벤트 데이터 클래스"""
    event_type: SecurityEventType
    user_code: str
    severity: str  # LOW, MEDIUM, HIGH, CRITICAL
    description: str
    metadata: Dict[str, Any]
    timestamp: datetime
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None

class DocumentAuditService:
    """서류 검증 감사 서비스"""
    
    def __init__(self):
        self.security_events = []
        self.rate_limit_cache = {}  # 간단한 메모리 캐시 (실제로는 Redis 사용)
        
    async def log_detailed_action(
        self,
        db: Session,
        user_code: str,
        action: str,
        document_id: Optional[str] = None,
        action_detail: Dict[str, Any] = None,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
        request_id: Optional[str] = None,
        session_id: Optional[str] = None
    ) -> str:
        """
        상세 감사 로그 기록
        """
        try:
            log_id = f"AUDIT_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:8]}"
            
            # 요청 해시 생성 (중복 요청 탐지용)
            request_hash = self._generate_request_hash(
                user_code, action, document_id, ip_address, user_agent
            )
            
            # 상세 메타데이터 수집
            metadata = {
                "request_id": request_id,
                "session_id": session_id,
                "request_hash": request_hash,
                "timestamp": datetime.utcnow().isoformat(),
                "action_detail": action_detail or {},
                "user_context": await self._get_user_context(db, user_code),
                "system_info": {
                    "server_time": datetime.utcnow().isoformat(),
                    "process_id": "backend_api"
                }
            }
            
            # 로그 레코드 생성
            log_record = DocumentVerificationLog(
                log_id=log_id,
                user_code=user_code,
                document_id=document_id,
                action=action,
                action_detail=json.dumps(metadata),
                ip_address=ip_address,
                user_agent=user_agent,
                created_at=datetime.utcnow()
            )
            
            db.add(log_record)
            db.commit()
            
            # 보안 이벤트 검사
            await self._check_security_events(db, user_code, action, metadata)
            
            logger.info(f"Audit log recorded: {log_id}")
            return log_id
            
        except Exception as e:
            logger.error(f"Audit logging failed: {str(e)}")
            raise

    async def _get_user_context(self, db: Session, user_code: str) -> Dict[str, Any]:
        """사용자 컨텍스트 정보 수집"""
        try:
            user = db.query(Users).filter(Users.user_code == user_code).first()
            if not user:
                return {"error": "User not found"}
            
            # 최근 활동 통계
            recent_uploads = db.query(UserDocuments).filter(
                UserDocuments.user_code == user_code,
                UserDocuments.uploaded_at >= datetime.utcnow() - timedelta(days=7)
            ).count()
            
            return {
                "user_id": user.user_id,
                "user_code": user_code,
                "signup_date": user.created_at.isoformat() if user.created_at else None,
                "recent_uploads_7d": recent_uploads,
                "account_status": "active"  # 실제 구현에서는 사용자 상태 확인
            }
            
        except Exception as e:
            logger.error(f"User context collection failed: {str(e)}")
            return {"error": str(e)}

    def _generate_request_hash(
        self, 
        user_code: str, 
        action: str, 
        document_id: Optional[str], 
        ip_address: Optional[str], 
        user_agent: Optional[str]
    ) -> str:
        """요청 해시 생성"""
        hash_input = f"{user_code}:{action}:{document_id}:{ip_address}:{user_agent}"
        return hashlib.md5(hash_input.encode()).hexdigest()

    async def _check_security_events(
        self, 
        db: Session, 
        user_code: str, 
        action: str, 
        metadata: Dict[str, Any]
    ):
        """보안 이벤트 검사"""
        try:
            # 1. 빠른 연속 요청 탐지
            await self._check_rapid_requests(user_code, action, metadata)
            
            # 2. 다중 실패 시도 탐지
            await self._check_multiple_failures(db, user_code, action)
            
            # 3. 의심스러운 패턴 탐지
            await self._check_suspicious_patterns(db, user_code, action, metadata)
            
            # 4. 파일 크기 이상 탐지
            await self._check_file_size_anomalies(metadata)
            
        except Exception as e:
            logger.error(f"Security event checking failed: {str(e)}")

    async def _check_rapid_requests(self, user_code: str, action: str, metadata: Dict[str, Any]):
        """빠른 연속 요청 탐지"""
        try:
            current_time = datetime.utcnow()
            cache_key = f"{user_code}:{action}"
            
            if cache_key in self.rate_limit_cache:
                last_request_time = self.rate_limit_cache[cache_key]
                time_diff = (current_time - last_request_time).total_seconds()
                
                # 5초 이내 같은 액션 반복 시 의심스러운 활동으로 간주
                if time_diff < 5:
                    await self._record_security_event(
                        SecurityEvent(
                            event_type=SecurityEventType.RAPID_REQUESTS,
                            user_code=user_code,
                            severity="MEDIUM",
                            description=f"Rapid consecutive requests detected: {action}",
                            metadata={
                                "action": action,
                                "time_diff_seconds": time_diff,
                                "last_request": last_request_time.isoformat(),
                                "current_request": current_time.isoformat()
                            },
                            timestamp=current_time,
                            ip_address=metadata.get("ip_address"),
                            user_agent=metadata.get("user_agent")
                        )
                    )
            
            self.rate_limit_cache[cache_key] = current_time
            
        except Exception as e:
            logger.error(f"Rapid request checking failed: {str(e)}")

    async def _check_multiple_failures(self, db: Session, user_code: str, action: str):
        """다중 실패 시도 탐지"""
        try:
            # 최근 1시간 내 실패 횟수 확인
            hour_ago = datetime.utcnow() - timedelta(hours=1)
            
            failed_attempts = db.query(DocumentVerificationLog).filter(
                DocumentVerificationLog.user_code == user_code,
                DocumentVerificationLog.action.like('%FAILED%'),
                DocumentVerificationLog.created_at >= hour_ago
            ).count()
            
            # 5회 이상 실패 시 보안 이벤트 기록
            if failed_attempts >= 5:
                await self._record_security_event(
                    SecurityEvent(
                        event_type=SecurityEventType.MULTIPLE_ATTEMPTS,
                        user_code=user_code,
                        severity="HIGH",
                        description=f"Multiple failed attempts detected: {failed_attempts} failures in 1 hour",
                        metadata={
                            "failed_attempts": failed_attempts,
                            "time_window": "1_hour",
                            "action": action
                        },
                        timestamp=datetime.utcnow()
                    )
                )
                
        except Exception as e:
            logger.error(f"Multiple failures checking failed: {str(e)}")

    async def _check_suspicious_patterns(
        self, 
        db: Session, 
        user_code: str, 
        action: str, 
        metadata: Dict[str, Any]
    ):
        """의심스러운 패턴 탐지"""
        try:
            # 1. 짧은 시간 내 다양한 문서 타입 업로드
            if action == "UPLOAD":
                recent_uploads = db.query(UserDocuments).filter(
                    UserDocuments.user_code == user_code,
                    UserDocuments.uploaded_at >= datetime.utcnow() - timedelta(minutes=30)
                ).all()
                
                if len(recent_uploads) >= 3:
                    document_types = set(doc.document_type for doc in recent_uploads)
                    if len(document_types) >= 2:
                        await self._record_security_event(
                            SecurityEvent(
                                event_type=SecurityEventType.UNUSUAL_PATTERN,
                                user_code=user_code,
                                severity="MEDIUM",
                                description="Multiple document types uploaded in short time",
                                metadata={
                                    "upload_count": len(recent_uploads),
                                    "document_types": list(document_types),
                                    "time_window": "30_minutes"
                                },
                                timestamp=datetime.utcnow()
                            )
                        )
            
            # 2. 비정상적인 시간대 활동
            current_hour = datetime.utcnow().hour
            if current_hour < 6 or current_hour > 23:  # 새벽 6시 이전, 밤 11시 이후
                await self._record_security_event(
                    SecurityEvent(
                        event_type=SecurityEventType.UNUSUAL_PATTERN,
                        user_code=user_code,
                        severity="LOW",
                        description="Activity during unusual hours",
                        metadata={
                            "hour": current_hour,
                            "action": action,
                            "timezone": "UTC"
                        },
                        timestamp=datetime.utcnow()
                    )
                )
                
        except Exception as e:
            logger.error(f"Suspicious pattern checking failed: {str(e)}")

    async def _check_file_size_anomalies(self, metadata: Dict[str, Any]):
        """파일 크기 이상 탐지"""
        try:
            action_detail = metadata.get("action_detail", {})
            file_size = action_detail.get("file_size")
            
            if file_size:
                # 8MB 이상 파일 업로드 시 모니터링
                if file_size > 8 * 1024 * 1024:
                    await self._record_security_event(
                        SecurityEvent(
                            event_type=SecurityEventType.LARGE_FILE_UPLOAD,
                            user_code=metadata.get("user_code", "unknown"),
                            severity="LOW",
                            description="Large file upload detected",
                            metadata={
                                "file_size": file_size,
                                "file_size_mb": file_size / (1024 * 1024),
                                "filename": action_detail.get("filename", "unknown")
                            },
                            timestamp=datetime.utcnow()
                        )
                    )
                    
        except Exception as e:
            logger.error(f"File size anomaly checking failed: {str(e)}")

    async def _record_security_event(self, event: SecurityEvent):
        """보안 이벤트 기록"""
        try:
            self.security_events.append(event)
            
            # 심각도에 따른 알림 처리
            if event.severity in ["HIGH", "CRITICAL"]:
                await self._send_security_alert(event)
            
            # 로그 기록
            logger.warning(f"Security event: {event.event_type.value} - {event.description}")
            
        except Exception as e:
            logger.error(f"Security event recording failed: {str(e)}")

    async def _send_security_alert(self, event: SecurityEvent):
        """보안 알림 전송"""
        try:
            # 실제 구현에서는 관리자에게 알림 전송
            # - 이메일 알림
            # - Slack 알림
            # - 시스템 대시보드 알림
            
            alert_message = f"""
            보안 이벤트 발생
            
            이벤트 타입: {event.event_type.value}
            사용자: {event.user_code}
            심각도: {event.severity}
            설명: {event.description}
            발생시간: {event.timestamp.isoformat()}
            IP 주소: {event.ip_address or 'N/A'}
            """
            
            logger.critical(f"Security Alert: {alert_message}")
            
        except Exception as e:
            logger.error(f"Security alert sending failed: {str(e)}")

    async def get_audit_report(
        self, 
        db: Session, 
        user_code: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        action_filter: Optional[str] = None
    ) -> Dict[str, Any]:
        """감사 리포트 생성"""
        try:
            query = db.query(DocumentVerificationLog)
            
            # 필터 적용
            if user_code:
                query = query.filter(DocumentVerificationLog.user_code == user_code)
            
            if start_date:
                query = query.filter(DocumentVerificationLog.created_at >= start_date)
            
            if end_date:
                query = query.filter(DocumentVerificationLog.created_at <= end_date)
            
            if action_filter:
                query = query.filter(DocumentVerificationLog.action.like(f"%{action_filter}%"))
            
            logs = query.order_by(DocumentVerificationLog.created_at.desc()).all()
            
            # 통계 계산
            total_logs = len(logs)
            unique_users = len(set(log.user_code for log in logs))
            actions_summary = {}
            
            for log in logs:
                action = log.action
                if action in actions_summary:
                    actions_summary[action] += 1
                else:
                    actions_summary[action] = 1
            
            # 시간대별 활동 분석
            hourly_activity = {}
            for log in logs:
                hour = log.created_at.hour
                if hour in hourly_activity:
                    hourly_activity[hour] += 1
                else:
                    hourly_activity[hour] = 1
            
            return {
                "report_generated_at": datetime.utcnow().isoformat(),
                "filters": {
                    "user_code": user_code,
                    "start_date": start_date.isoformat() if start_date else None,
                    "end_date": end_date.isoformat() if end_date else None,
                    "action_filter": action_filter
                },
                "summary": {
                    "total_logs": total_logs,
                    "unique_users": unique_users,
                    "actions_summary": actions_summary,
                    "hourly_activity": hourly_activity
                },
                "security_events": [
                    {
                        "event_type": event.event_type.value,
                        "user_code": event.user_code,
                        "severity": event.severity,
                        "description": event.description,
                        "timestamp": event.timestamp.isoformat()
                    }
                    for event in self.security_events
                ],
                "logs": [
                    {
                        "log_id": log.log_id,
                        "user_code": log.user_code,
                        "document_id": log.document_id,
                        "action": log.action,
                        "ip_address": log.ip_address,
                        "user_agent": log.user_agent,
                        "created_at": log.created_at.isoformat()
                    }
                    for log in logs[:100]  # 최근 100개만 반환
                ]
            }
            
        except Exception as e:
            logger.error(f"Audit report generation failed: {str(e)}")
            raise

    async def get_security_dashboard(self, db: Session) -> Dict[str, Any]:
        """보안 대시보드 데이터 생성"""
        try:
            # 최근 24시간 통계
            day_ago = datetime.utcnow() - timedelta(days=1)
            
            # 총 로그 수
            total_logs = db.query(DocumentVerificationLog).filter(
                DocumentVerificationLog.created_at >= day_ago
            ).count()
            
            # 보안 이벤트 통계
            security_events_by_type = {}
            for event in self.security_events:
                if event.timestamp >= day_ago:
                    event_type = event.event_type.value
                    if event_type in security_events_by_type:
                        security_events_by_type[event_type] += 1
                    else:
                        security_events_by_type[event_type] = 1
            
            # 심각도별 이벤트 수
            events_by_severity = {}
            for event in self.security_events:
                if event.timestamp >= day_ago:
                    severity = event.severity
                    if severity in events_by_severity:
                        events_by_severity[severity] += 1
                    else:
                        events_by_severity[severity] = 1
            
            return {
                "dashboard_generated_at": datetime.utcnow().isoformat(),
                "time_period": "24_hours",
                "statistics": {
                    "total_audit_logs": total_logs,
                    "total_security_events": len([e for e in self.security_events if e.timestamp >= day_ago]),
                    "security_events_by_type": security_events_by_type,
                    "events_by_severity": events_by_severity
                },
                "recent_critical_events": [
                    {
                        "event_type": event.event_type.value,
                        "user_code": event.user_code,
                        "description": event.description,
                        "timestamp": event.timestamp.isoformat()
                    }
                    for event in self.security_events
                    if event.severity == "CRITICAL" and event.timestamp >= day_ago
                ][:10]  # 최근 10개만
            }
            
        except Exception as e:
            logger.error(f"Security dashboard generation failed: {str(e)}")
            raise

# 싱글톤 인스턴스
document_audit_service = DocumentAuditService() 