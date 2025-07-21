import asyncio
import time
from typing import Callable, Any, Dict, Optional
from enum import Enum
import logging

logger = logging.getLogger(__name__)

class CircuitBreakerState(Enum):
    CLOSED = "closed"      # 정상 상태
    OPEN = "open"          # 장애 상태 - 요청 차단
    HALF_OPEN = "half_open"  # 복구 시도 상태

class CircuitBreakerError(Exception):
    """Circuit Breaker에 의해 요청이 차단되었을 때 발생하는 에러"""
    pass

class CircuitBreaker:
    def __init__(
        self,
        failure_threshold: int = 5,      # 연속 실패 임계값
        timeout: int = 60,               # 복구 시도 대기 시간 (초)
        expected_exception: tuple = (Exception,)  # 감지할 예외 타입
    ):
        self.failure_threshold = failure_threshold
        self.timeout = timeout
        self.expected_exception = expected_exception
        
        self.failure_count = 0
        self.last_failure_time = None
        self.state = CircuitBreakerState.CLOSED
        
    async def call(self, func: Callable, *args, **kwargs) -> Any:
        """Circuit Breaker를 통한 함수 호출"""
        if self.state == CircuitBreakerState.OPEN:
            if self._should_attempt_reset():
                self.state = CircuitBreakerState.HALF_OPEN
                logger.info(f"Circuit breaker state changed to HALF_OPEN")
            else:
                raise CircuitBreakerError(
                    f"Circuit breaker is OPEN. Service unavailable. "
                    f"Retry after {self.timeout - (time.time() - self.last_failure_time):.1f} seconds"
                )
        
        try:
            result = await func(*args, **kwargs) if asyncio.iscoroutinefunction(func) else func(*args, **kwargs)
            self._on_success()
            return result
            
        except self.expected_exception as e:
            self._on_failure()
            raise e
    
    def _should_attempt_reset(self) -> bool:
        """복구 시도 가능 여부 확인"""
        return time.time() - self.last_failure_time >= self.timeout
    
    def _on_success(self):
        """성공 시 상태 관리"""
        if self.state == CircuitBreakerState.HALF_OPEN:
            self.state = CircuitBreakerState.CLOSED
            logger.info(f"Circuit breaker state changed to CLOSED")
        
        self.failure_count = 0
    
    def _on_failure(self):
        """실패 시 상태 관리"""
        self.failure_count += 1
        self.last_failure_time = time.time()
        
        if self.failure_count >= self.failure_threshold:
            self.state = CircuitBreakerState.OPEN
            logger.error(
                f"Circuit breaker OPENED after {self.failure_count} failures. "
                f"Will retry in {self.timeout} seconds"
            )
    
    @property
    def status(self) -> Dict[str, Any]:
        """Circuit Breaker 상태 정보 반환"""
        return {
            "state": self.state.value,
            "failure_count": self.failure_count,
            "failure_threshold": self.failure_threshold,
            "last_failure_time": self.last_failure_time,
            "timeout": self.timeout,
            "time_to_retry": max(0, self.timeout - (time.time() - (self.last_failure_time or 0)))
        }

class CircuitBreakerRegistry:
    """Circuit Breaker 인스턴스 관리"""
    
    def __init__(self):
        self._breakers: Dict[str, CircuitBreaker] = {}
    
    def get_breaker(
        self, 
        name: str, 
        failure_threshold: int = 5,
        timeout: int = 60,
        expected_exception: tuple = (Exception,)
    ) -> CircuitBreaker:
        """Circuit Breaker 인스턴스 가져오기 또는 생성"""
        if name not in self._breakers:
            self._breakers[name] = CircuitBreaker(
                failure_threshold=failure_threshold,
                timeout=timeout,
                expected_exception=expected_exception
            )
        return self._breakers[name]
    
    def get_all_status(self) -> Dict[str, Dict[str, Any]]:
        """모든 Circuit Breaker 상태 반환"""
        return {name: breaker.status for name, breaker in self._breakers.items()}

# 전역 Circuit Breaker 레지스트리
circuit_breaker_registry = CircuitBreakerRegistry()

# 데코레이터 형태로 사용 가능한 Circuit Breaker
def circuit_breaker(
    name: str,
    failure_threshold: int = 5,
    timeout: int = 60,
    expected_exception: tuple = (Exception,)
):
    """Circuit Breaker 데코레이터"""
    def decorator(func: Callable):
        async def wrapper(*args, **kwargs):
            breaker = circuit_breaker_registry.get_breaker(
                name=name,
                failure_threshold=failure_threshold,
                timeout=timeout,
                expected_exception=expected_exception
            )
            return await breaker.call(func, *args, **kwargs)
        return wrapper
    return decorator 