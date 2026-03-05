import asyncio
import json
import logging
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
from dataclasses import dataclass
from enum import Enum
from sqlalchemy.orm import Session

from app.database import SessionLocal, get_redis
from app.services.circuit_breaker import circuit_breaker
from app.websocket_manager import websocket_manager

logger = logging.getLogger(__name__)

class CallQualityLevel(Enum):
    EXCELLENT = "excellent"  # > 90점
    GOOD = "good"           # 70-90점
    FAIR = "fair"           # 50-70점
    POOR = "poor"           # < 50점

@dataclass
class QualityMetrics:
    """통화 품질 메트릭"""
    timestamp: datetime
    call_id: str
    user_code: str
    
    # 네트워크 품질
    rtt: float              # Round Trip Time (ms)
    packet_loss: float      # 패킷 손실률 (%)
    jitter: float           # 지터 (ms)
    bandwidth: float        # 대역폭 (kbps)
    
    # 오디오 품질
    audio_level: float      # 오디오 레벨 (dB)
    audio_quality_score: float  # 오디오 품질 점수 (0-100)
    
    # 연결 상태
    connection_state: str   # WebRTC 연결 상태
    ice_state: str         # ICE 연결 상태
    
    # 종합 점수
    overall_score: float    # 전체 품질 점수 (0-100)

class CallQualityMonitor:
    def __init__(self):
        self.active_monitors: Dict[str, Dict[str, Any]] = {}
        self.quality_history: Dict[str, List[QualityMetrics]] = {}
        self.alert_thresholds = {
            "rtt_max": 300,          # RTT 300ms 초과시 경고
            "packet_loss_max": 5.0,  # 패킷 손실 5% 초과시 경고
            "jitter_max": 50,        # 지터 50ms 초과시 경고
            "audio_quality_min": 60  # 오디오 품질 60점 미만시 경고
        }
        
    async def start_quality_monitoring(self, call_id: str, session_data: Dict[str, Any]):
        """통화 품질 모니터링 시작"""
        try:
            # 모니터링 정보 초기화
            self.active_monitors[call_id] = {
                "call_id": call_id,
                "user1_code": session_data.get("user1_code"),
                "user2_code": session_data.get("user2_code"),
                "start_time": datetime.utcnow(),
                "is_active": True,
                "monitoring_interval": 5,  # 5초마다 체크
                "quality_alerts": [],
                "adaptive_adjustments": []
            }
            
            self.quality_history[call_id] = []
            
            # 백그라운드 모니터링 태스크 시작
            asyncio.create_task(self._monitoring_loop(call_id))
            
            logger.info(f"Started quality monitoring for call {call_id}")
            return True
            
        except Exception as e:
            logger.error(f"Error starting quality monitoring for call {call_id}: {e}")
            return False
    
    async def stop_quality_monitoring(self, call_id: str):
        """통화 품질 모니터링 중지"""
        if call_id in self.active_monitors:
            try:
                self.active_monitors[call_id]["is_active"] = False
                
                # 최종 리포트 생성
                await self._generate_final_quality_report(call_id)
                
                # 정리
                del self.active_monitors[call_id]
                
                logger.info(f"Stopped quality monitoring for call {call_id}")
                
            except Exception as e:
                logger.error(f"Error stopping quality monitoring for call {call_id}: {e}")
    
    @circuit_breaker(name="quality_monitoring", failure_threshold=3, timeout=30)
    async def _monitoring_loop(self, call_id: str):
        """품질 모니터링 메인 루프"""
        monitor_info = self.active_monitors.get(call_id)
        if not monitor_info:
            return
        
        try:
            while monitor_info["is_active"]:
                # 각 사용자의 품질 정보 수집
                user1_quality = await self._collect_user_quality_metrics(
                    call_id, monitor_info["user1_code"]
                )
                user2_quality = await self._collect_user_quality_metrics(
                    call_id, monitor_info["user2_code"]
                )
                
                # 품질 분석 및 저장
                if user1_quality:
                    await self._analyze_and_store_quality(call_id, user1_quality)
                if user2_quality:
                    await self._analyze_and_store_quality(call_id, user2_quality)
                
                # 품질 기반 적응형 조정
                await self._perform_adaptive_adjustments(call_id, user1_quality, user2_quality)
                
                # 다음 체크까지 대기
                await asyncio.sleep(monitor_info["monitoring_interval"])
                
        except Exception as e:
            logger.error(f"Error in quality monitoring loop for {call_id}: {e}")
        finally:
            logger.info(f"Quality monitoring loop ended for {call_id}")
    
    async def _collect_user_quality_metrics(self, call_id: str, user_code: str) -> Optional[QualityMetrics]:
        """사용자의 품질 메트릭 수집"""
        try:
            # WebSocket을 통해 클라이언트에게 품질 정보 요청
            quality_request = {
                "type": "quality_metrics_request",
                "call_id": call_id,
                "timestamp": datetime.utcnow().isoformat()
            }
            
            # 클라이언트에게 요청 전송
            await websocket_manager.send_to_user(user_code, quality_request)
            
            # Redis에서 클라이언트가 보고한 품질 정보 조회
            redis_client = await get_redis()
            quality_key = f"call_quality:{call_id}:{user_code}"
            quality_data = await redis_client.get(quality_key)
            
            if quality_data:
                data = json.loads(quality_data)
                
                # QualityMetrics 객체 생성
                metrics = QualityMetrics(
                    timestamp=datetime.utcnow(),
                    call_id=call_id,
                    user_code=user_code,
                    rtt=data.get("rtt", 0),
                    packet_loss=data.get("packetLoss", 0),
                    jitter=data.get("jitter", 0),
                    bandwidth=data.get("bandwidth", 0),
                    audio_level=data.get("audioLevel", 0),
                    audio_quality_score=data.get("audioQuality", 0),
                    connection_state=data.get("connectionState", "unknown"),
                    ice_state=data.get("iceState", "unknown"),
                    overall_score=self._calculate_overall_score(data)
                )
                
                return metrics
            
            return None
            
        except Exception as e:
            logger.error(f"Error collecting quality metrics for user {user_code}: {e}")
            return None
    
    def _calculate_overall_score(self, data: Dict[str, Any]) -> float:
        """전체 품질 점수 계산"""
        try:
            # 네트워크 점수 (40%)
            rtt_score = max(0, 100 - (data.get("rtt", 0) / 5))  # RTT 500ms = 0점
            packet_loss_score = max(0, 100 - (data.get("packetLoss", 0) * 10))  # 패킷손실 10% = 0점
            jitter_score = max(0, 100 - (data.get("jitter", 0) / 2))  # 지터 200ms = 0점
            network_score = (rtt_score + packet_loss_score + jitter_score) / 3
            
            # 오디오 점수 (40%)
            audio_score = data.get("audioQuality", 0)
            
            # 연결 안정성 점수 (20%)
            connection_score = 100 if data.get("connectionState") == "connected" else 50
            ice_score = 100 if data.get("iceState") == "connected" else 50
            stability_score = (connection_score + ice_score) / 2
            
            # 가중 평균
            overall = (network_score * 0.4) + (audio_score * 0.4) + (stability_score * 0.2)
            
            return round(overall, 2)
            
        except Exception as e:
            logger.error(f"Error calculating overall score: {e}")
            return 0.0
    
    async def _analyze_and_store_quality(self, call_id: str, metrics: QualityMetrics):
        """품질 분석 및 저장"""
        try:
            # 히스토리에 저장
            if call_id not in self.quality_history:
                self.quality_history[call_id] = []
            self.quality_history[call_id].append(metrics)
            
            # Redis에 실시간 품질 정보 저장
            redis_client = await get_redis()
            quality_key = f"call_quality_history:{call_id}:{metrics.user_code}"
            
            quality_data = {
                "timestamp": metrics.timestamp.isoformat(),
                "rtt": metrics.rtt,
                "packet_loss": metrics.packet_loss,
                "jitter": metrics.jitter,
                "bandwidth": metrics.bandwidth,
                "audio_quality": metrics.audio_quality_score,
                "overall_score": metrics.overall_score,
                "quality_level": self._get_quality_level(metrics.overall_score).value
            }
            
            await redis_client.setex(quality_key, 3600, json.dumps(quality_data))
            
            # 품질 경고 체크
            await self._check_quality_alerts(call_id, metrics)
            
        except Exception as e:
            logger.error(f"Error analyzing quality for call {call_id}: {e}")
    
    def _get_quality_level(self, score: float) -> CallQualityLevel:
        """점수에 따른 품질 레벨 반환"""
        if score >= 90:
            return CallQualityLevel.EXCELLENT
        elif score >= 70:
            return CallQualityLevel.GOOD
        elif score >= 50:
            return CallQualityLevel.FAIR
        else:
            return CallQualityLevel.POOR
    
    async def _check_quality_alerts(self, call_id: str, metrics: QualityMetrics):
        """품질 경고 체크"""
        try:
            alerts = []
            
            # RTT 체크
            if metrics.rtt > self.alert_thresholds["rtt_max"]:
                alerts.append({
                    "type": "high_rtt",
                    "severity": "warning",
                    "message": f"높은 지연시간: {metrics.rtt}ms",
                    "value": metrics.rtt,
                    "threshold": self.alert_thresholds["rtt_max"]
                })
            
            # 패킷 손실 체크
            if metrics.packet_loss > self.alert_thresholds["packet_loss_max"]:
                alerts.append({
                    "type": "packet_loss",
                    "severity": "critical",
                    "message": f"높은 패킷 손실: {metrics.packet_loss}%",
                    "value": metrics.packet_loss,
                    "threshold": self.alert_thresholds["packet_loss_max"]
                })
            
            # 지터 체크
            if metrics.jitter > self.alert_thresholds["jitter_max"]:
                alerts.append({
                    "type": "high_jitter",
                    "severity": "warning",
                    "message": f"높은 지터: {metrics.jitter}ms",
                    "value": metrics.jitter,
                    "threshold": self.alert_thresholds["jitter_max"]
                })
            
            # 오디오 품질 체크
            if metrics.audio_quality_score < self.alert_thresholds["audio_quality_min"]:
                alerts.append({
                    "type": "poor_audio",
                    "severity": "warning",
                    "message": f"낮은 오디오 품질: {metrics.audio_quality_score}점",
                    "value": metrics.audio_quality_score,
                    "threshold": self.alert_thresholds["audio_quality_min"]
                })
            
            # 경고가 있으면 처리
            if alerts:
                await self._handle_quality_alerts(call_id, metrics.user_code, alerts)
                
        except Exception as e:
            logger.error(f"Error checking quality alerts for call {call_id}: {e}")
    
    async def _handle_quality_alerts(self, call_id: str, user_code: str, alerts: List[Dict[str, Any]]):
        """품질 경고 처리"""
        try:
            monitor_info = self.active_monitors.get(call_id)
            if not monitor_info:
                return
            
            # 경고 저장
            monitor_info["quality_alerts"].extend(alerts)
            
            # 심각한 경고가 있으면 사용자에게 알림
            critical_alerts = [alert for alert in alerts if alert["severity"] == "critical"]
            
            if critical_alerts:
                quality_warning = {
                    "type": "quality_warning",
                    "call_id": call_id,
                    "alerts": critical_alerts,
                    "suggestion": "네트워크 상태를 확인하고 다른 앱을 종료해보세요.",
                    "timestamp": datetime.utcnow().isoformat()
                }
                
                await websocket_manager.send_to_user(user_code, quality_warning)
                
            logger.warning(f"Quality alerts for call {call_id}, user {user_code}: {alerts}")
            
        except Exception as e:
            logger.error(f"Error handling quality alerts for call {call_id}: {e}")
    
    async def _perform_adaptive_adjustments(self, call_id: str, user1_quality: Optional[QualityMetrics], user2_quality: Optional[QualityMetrics]):
        """적응형 품질 조정"""
        try:
            monitor_info = self.active_monitors.get(call_id)
            if not monitor_info:
                return
            
            adjustments = []
            
            # 두 사용자 모두의 품질이 낮으면 비트레이트 조정
            if user1_quality and user2_quality:
                avg_score = (user1_quality.overall_score + user2_quality.overall_score) / 2
                
                if avg_score < 50:  # 품질이 매우 낮음
                    adjustment = {
                        "type": "reduce_bitrate",
                        "target": "both_users",
                        "reason": "poor_quality",
                        "new_audio_bitrate": 32000,  # 32kbps로 감소
                    "timestamp": datetime.utcnow().isoformat()
                    }
                    adjustments.append(adjustment)
                    
                elif avg_score < 70:  # 품질이 보통
                    adjustment = {
                        "type": "optimize_codec",
                        "target": "both_users", 
                        "reason": "fair_quality",
                        "codec_preference": "opus",
                    "timestamp": datetime.utcnow().isoformat()
                    }
                    adjustments.append(adjustment)
            
            # 조정사항이 있으면 적용
            if adjustments:
                await self._apply_quality_adjustments(call_id, adjustments)
                monitor_info["adaptive_adjustments"].extend(adjustments)
                
        except Exception as e:
            logger.error(f"Error performing adaptive adjustments for call {call_id}: {e}")
    
    async def _apply_quality_adjustments(self, call_id: str, adjustments: List[Dict[str, Any]]):
        """품질 조정사항 적용"""
        try:
            monitor_info = self.active_monitors.get(call_id)
            if not monitor_info:
                return
            
            for adjustment in adjustments:
                adjustment_message = {
                    "type": "quality_adjustment",
                    "call_id": call_id,
                    "adjustment": adjustment
                }
                
                # 해당 사용자들에게 조정 명령 전송
                if adjustment["target"] == "both_users":
                    await websocket_manager.send_to_user(monitor_info["user1_code"], adjustment_message)
                    await websocket_manager.send_to_user(monitor_info["user2_code"], adjustment_message)
                
                logger.info(f"Applied quality adjustment for call {call_id}: {adjustment}")
                
        except Exception as e:
            logger.error(f"Error applying quality adjustments for call {call_id}: {e}")
    
    async def _generate_final_quality_report(self, call_id: str):
        """최종 품질 리포트 생성"""
        try:
            if call_id not in self.quality_history:
                return
            
            history = self.quality_history[call_id]
            if not history:
                return
            
            # 통계 계산
            user_stats = {}
            for metrics in history:
                user_code = metrics.user_code
                if user_code not in user_stats:
                    user_stats[user_code] = {
                        "samples": 0,
                        "avg_rtt": 0,
                        "avg_packet_loss": 0,
                        "avg_jitter": 0,
                        "avg_audio_quality": 0,
                        "avg_overall_score": 0,
                        "quality_distribution": {"excellent": 0, "good": 0, "fair": 0, "poor": 0}
                    }
                
                stats = user_stats[user_code]
                stats["samples"] += 1
                stats["avg_rtt"] += metrics.rtt
                stats["avg_packet_loss"] += metrics.packet_loss
                stats["avg_jitter"] += metrics.jitter
                stats["avg_audio_quality"] += metrics.audio_quality_score
                stats["avg_overall_score"] += metrics.overall_score
                
                # 품질 분포
                quality_level = self._get_quality_level(metrics.overall_score).value
                stats["quality_distribution"][quality_level] += 1
            
            # 평균 계산
            for user_code, stats in user_stats.items():
                if stats["samples"] > 0:
                    stats["avg_rtt"] /= stats["samples"]
                    stats["avg_packet_loss"] /= stats["samples"]
                    stats["avg_jitter"] /= stats["samples"]
                    stats["avg_audio_quality"] /= stats["samples"]
                    stats["avg_overall_score"] /= stats["samples"]
            
            # 최종 리포트
            final_report = {
                "call_id": call_id,
                "total_duration_minutes": len(history) * 5 / 60,  # 5초 간격
                "user_statistics": user_stats,
                "total_alerts": len(self.active_monitors.get(call_id, {}).get("quality_alerts", [])),
                "total_adjustments": len(self.active_monitors.get(call_id, {}).get("adaptive_adjustments", [])),
                "generated_at": datetime.utcnow().isoformat()
            }
            
            # DB에 저장 (실제로는 call_reports 테이블 등에 저장)
            logger.info(f"Final quality report for call {call_id}: {final_report}")
            
            # 히스토리 정리
            del self.quality_history[call_id]
            
        except Exception as e:
            logger.error(f"Error generating final quality report for call {call_id}: {e}")
    
    async def receive_client_quality_data(self, call_id: str, user_code: str, quality_data: Dict[str, Any]):
        """클라이언트로부터 품질 데이터 수신"""
        try:
            # Redis에 저장 (모니터링 루프에서 읽어감)
            redis_client = await get_redis()
            quality_key = f"call_quality:{call_id}:{user_code}"
            
            await redis_client.setex(quality_key, 30, json.dumps(quality_data))
            
        except Exception as e:
            logger.error(f"Error receiving client quality data: {e}")
    
    def get_active_monitors_status(self) -> Dict[str, Any]:
        """활성 모니터 상태 반환"""
        status = {
            "total_active": len(self.active_monitors),
            "monitors": {}
        }
        
        for call_id, monitor_info in self.active_monitors.items():
            status["monitors"][call_id] = {
                "is_active": monitor_info["is_active"],
                "duration_minutes": (datetime.utcnow() - monitor_info["start_time"]).total_seconds() / 60,
                "total_alerts": len(monitor_info["quality_alerts"]),
                "total_adjustments": len(monitor_info["adaptive_adjustments"])
            }
        
        return status
    
    async def get_live_quality_data(self, call_id: str) -> Optional[Dict[str, Any]]:
        """실시간 품질 데이터 조회"""
        try:
            if call_id not in self.quality_history:
                return None
            
            recent_metrics = self.quality_history[call_id][-10:]  # 최근 10개
            
            return {
                "call_id": call_id,
                "recent_metrics": [
                    {
                        "timestamp": m.timestamp.isoformat(),
                        "user_code": m.user_code,
                        "rtt": m.rtt,
                        "packet_loss": m.packet_loss,
                        "overall_score": m.overall_score,
                        "quality_level": self._get_quality_level(m.overall_score).value
                    }
                    for m in recent_metrics
                ]
            }
            
        except Exception as e:
            logger.error(f"Error getting live quality data for call {call_id}: {e}")
            return None

# 전역 품질 모니터 인스턴스
call_quality_monitor = CallQualityMonitor() 