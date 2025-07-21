# 🔧 랜덤전화 서비스 백엔드 기술 문서

> **Backend Developer Documentation**  
> **Version**: 1.0  
> **Last Updated**: 2024-12-20  
> **Tech Stack**: FastAPI + SQLAlchemy + Redis + WebSocket + Janus WebRTC

##TODO
1.webRTC 연결실패, 네트워크 지연 등 양쪽 수락 후에 통화가 시작되지 않는경우 방어로직 미흡
- 실패사유 로그저장(테이블 별도) + 수락 눌렀을때 재시도 몇번하고 실패하면 다른사람 연결
2.8시에 서버 과부화, 각 모듈별 1개 인스턴스로만 구성했기때문에 각 프로세스별 2,3중화 or kafka 고려 // 쿠버네티스 도입 고려 // 8시 말고 시간별 나눌수 있는 방법 고려
3.stt 지금은 googleSTT 로 되어 있는데 차후, 다른 방법으로 우회
- 일단 음성파일 저장하고 천천히 로컬모델로 돌린다거나, 로컬모델로 whisper로 한다거나
4.관리자 페이지용 테이블 관리까지 구현안되어 있음. 수락율, 통화통계 대시보드등
5.2분이 너무 긴 대기시간인지에 대한 고려
6.신고,차단기능 구현


---

## 📋 목차
1. [시스템 아키텍처](#시스템-아키텍처)
2. [모듈별 상세 분석](#모듈별-상세-분석)
3. [데이터베이스 설계](#데이터베이스-설계)
4. [API 엔드포인트 구조](#api-엔드포인트-구조)
5. [서비스 계층 분석](#서비스-계층-분석)
6. [비즈니스 로직 플로우](#비즈니스-로직-플로우)
7. [에러 처리 및 모니터링](#에러-처리-및-모니터링)
8. [배포 및 운영](#배포-및-운영)

---

## 🏗️ 시스템 아키텍처

### 전체 시스템 구조

```mermaid
graph TB
    subgraph "Client Layer"
        APP[Mobile App]
        WEB[Web Browser]
    end

    subgraph "API Gateway Layer"
        NGINX[Nginx Load Balancer]
        FASTAPI[FastAPI Application]
    end

    subgraph "Service Layer"
        SCHEDULER[Daily Matching Scheduler]
        MATCHING[Matching Service]
        CALL_MGR[Call Manager]
        QUALITY[Quality Monitor]
        STT[STT Service]
        NOTIFICATION[Push Notification]
        WEBSOCKET[WebSocket Manager]
    end

    subgraph "Infrastructure Layer"
        JANUS[Janus Media Server]
        REDIS[(Redis Cache)]
        MYSQL[(MySQL/MariaDB)]
        MONGODB[(MongoDB)]
        COTURN[TURN Server]
    end

    subgraph "External Services"
        FCM[Firebase FCM]
        GOOGLE_STT[Google Cloud STT]
    end

    APP --> NGINX
    WEB --> NGINX
    NGINX --> FASTAPI
    
    FASTAPI --> SCHEDULER
    FASTAPI --> MATCHING
    FASTAPI --> CALL_MGR
    FASTAPI --> QUALITY
    FASTAPI --> STT
    FASTAPI --> NOTIFICATION
    FASTAPI --> WEBSOCKET

    SCHEDULER --> REDIS
    SCHEDULER --> MYSQL
    MATCHING --> REDIS
    MATCHING --> MYSQL
    CALL_MGR --> REDIS
    CALL_MGR --> MYSQL
    QUALITY --> REDIS
    STT --> MYSQL
    STT --> GOOGLE_STT
    NOTIFICATION --> FCM
    NOTIFICATION --> MONGODB

    WEBSOCKET --> JANUS
    JANUS --> COTURN
```

### 핵심 컴포넌트 구조

```
backend/
├── app/
│   ├── main.py                 # FastAPI 애플리케이션 엔트리포인트
│   ├── database.py             # DB 연결 및 세션 관리
│   ├── websocket_manager.py    # WebSocket 연결 관리
│   │
│   ├── api/v1/                 # REST API 엔드포인트
│   │   ├── random_calls.py     # 랜덤전화 API
│   │   ├── webrtc.py          # WebRTC 시그널링
│   │   └── system_monitor.py   # 시스템 모니터링
│   │
│   ├── services/               # 비즈니스 로직 서비스
│   │   ├── daily_matching_scheduler.py     # 일일 매칭 스케줄러
│   │   ├── call_timeout_manager.py         # 통화 타임아웃 관리
│   │   ├── call_duration_manager.py        # 통화 시간 제한
│   │   ├── call_quality_monitor.py         # 통화 품질 모니터링
│   │   ├── realtime_stt_service.py         # 실시간 STT
│   │   ├── circuit_breaker.py              # Circuit Breaker 패턴
│   │   └── push_notification_service.py    # 푸시 알림
│   │
│   ├── models/                 # SQLAlchemy 모델
│   │   ├── users.py           # 사용자 모델
│   │   ├── random_calls.py    # 랜덤전화 모델
│   │   └── call_sessions.py   # 통화 세션 모델
│   │
│   ├── schemas/                # Pydantic 스키마
│   │   └── random_calls.py    # 랜덤전화 스키마
│   │
│   └── crud/                   # 데이터 액세스 계층
│       └── random_calls.py    # 랜덤전화 CRUD
```

---

## 🔍 모듈별 상세 분석

### 1. Daily Matching Scheduler (`daily_matching_scheduler.py`)

#### **목적**: 매일 오후 8시 정각에 자동으로 매칭 실행

#### **핵심 동작**:
```python
@circuit_breaker(name="daily_matching", failure_threshold=3, timeout=300)
async def run_daily_matching(self):
    """일일 매칭 실행 - 오후 8시 정각"""
    # 1. 자격 있는 사용자 조회
    eligible_users = await self.get_eligible_users(db)
    
    # 2. 매칭 알고리즘 실행
    matched_pairs = await self.create_matching_pairs(db, eligible_users)
    
    # 3. Redis 세션 저장 및 DB 기록
    session_results = await self.save_matching_sessions(db, redis_client, matched_pairs)
    
    # 4. 사용자에게 매칭 알림 발송
    await self.send_matching_notifications(db, session_results)
```

#### **데이터베이스 접근**:

**READ 연산**:
```sql
-- 14일 이내 로그인 + 랜덤전화 동의 사용자 조회
SELECT u.user_code, u.name, up.age, up.gender, up.location, up.photo_url
FROM users u
JOIN user_profiles up ON u.user_code = up.user_code
JOIN refresh_tokens rt ON u.user_code = rt.user_code
WHERE u.random_call_consent = TRUE 
  AND u.is_active = TRUE
  AND rt.revoked_at IS NULL
  AND rt.expires_at > NOW()
  AND rt.created_at >= DATE_SUB(NOW(), INTERVAL 14 DAY)
GROUP BY u.user_code
```

**CREATE 연산**:
```sql
-- 새 랜덤전화 기록 생성
INSERT INTO random_calls (
    call_id, user1_code, user2_code, scheduled_time, 
    call_status, next_action, created_at
) VALUES (
    'RC_20241220_200000_U001', 'U001', 'U002', NOW(),
    'scheduled', 'pending', NOW()
)
```

**Redis 연산**:
```python
# 매칭 세션 저장 (TTL: 2분)
await redis_client.setex(
    f"random_call_session:{call_id}", 
    120,  # 2분
    json.dumps({
        "call_id": call_id,
        "user1_code": user1_code,
        "user2_code": user2_code,
        "status": "waiting_acceptance",
        "created_at": datetime.now().isoformat(),
        "expires_at": (datetime.now() + timedelta(minutes=2)).isoformat()
    })
)
```

#### **트리거 조건**:
- **시간**: 매일 20:00:00 (CronTrigger)
- **조건**: APScheduler가 스케줄러 인스턴스에서 실행
- **실행**: `run_daily_matching()` 메서드 호출

---

### 2. Call Timeout Manager (`call_timeout_manager.py`)

#### **목적**: 2분 응답 대기 시간 관리 및 재매칭 처리

#### **핵심 동작**:
```python
async def start_call_timeout(self, call_id: str, timeout_seconds: int = 120):
    """통화 세션 타임아웃 시작 (기본 2분)"""
    timeout_task = asyncio.create_task(
        self._handle_call_timeout(call_id, timeout_seconds)
    )
    self.active_timeouts[call_id] = timeout_task

@circuit_breaker(name="call_timeout", failure_threshold=3, timeout=60)
async def _handle_call_timeout(self, call_id: str, timeout_seconds: int):
    """타임아웃 처리"""
    await asyncio.sleep(timeout_seconds)
    
    # Redis에서 세션 상태 확인
    session_data = await redis_client.get(f"random_call_session:{call_id}")
    session_info = json.loads(session_data)
    current_status = session_info.get("status")
    
    if current_status == "waiting_acceptance":
        await self._handle_no_acceptance_timeout(call_id, session_info)
    elif current_status == "partial_acceptance":
        await self._handle_partial_acceptance_timeout(call_id, session_info)
```

#### **데이터베이스 접근**:

**UPDATE 연산 (타임아웃 시)**:
```sql
-- 아무도 수락하지 않은 경우
UPDATE random_calls 
SET call_status = 'timeout_no_acceptance', 
    ended_at = NOW()
WHERE call_id = ?

-- 1명만 수락한 경우  
UPDATE random_calls
SET call_status = 'timeout_partial_acceptance',
    ended_at = NOW()
WHERE call_id = ?
```

**Redis 연산**:
```python
# 세션 삭제
await redis_client.delete(f"random_call_session:{call_id}")

# 재매칭을 위한 대기열 검색
waiting_users = await redis_client.lrange("call_wait_queue", 0, -1)

# 새 매칭 세션 생성
new_call_id = f"RC_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{user_code[:4]}_R"
await redis_client.setex(f"random_call_session:{new_call_id}", 120, session_data)
```

#### **트리거 조건**:
- **시작**: 매칭 세션 생성 즉시 2분 타이머 시작
- **종료**: 양쪽 모두 수락하거나 타임아웃 발생
- **재매칭**: 1명만 수락시 새로운 상대 검색 후 세션 재생성

---

### 3. Call Duration Manager (`call_duration_manager.py`)

#### **목적**: 통화 시간 10분 제한 및 자동 종료

#### **핵심 동작**:
```python
async def start_call_duration_timer(self, call_id: str, max_duration: int = 600):
    """통화 시간 제한 타이머 시작 (기본 10분)"""
    timer_task = asyncio.create_task(
        self._handle_call_duration_limit(call_id, max_duration)
    )
    self.active_call_timers[call_id] = timer_task

@circuit_breaker(name="call_duration", failure_threshold=3, timeout=60)
async def _handle_call_duration_limit(self, call_id: str, duration: int):
    """통화 시간 제한 처리"""
    await asyncio.sleep(duration)  # 10분 대기
    await self._force_end_call(call_id, "duration_limit_reached")
```

#### **데이터베이스 접근**:

**UPDATE 연산 (강제 종료 시)**:
```sql
-- 통화 강제 종료 기록
UPDATE random_calls 
SET call_status = 'completed',
    ended_at = NOW(),
    ended_by_user_id = 'system'
WHERE call_id = ?
```

**WebSocket 연산**:
```python
# 양쪽 사용자에게 종료 알림
end_message = {
    "type": "call_force_end",
    "call_id": call_id,
    "reason": "duration_limit_reached",
    "message": "통화 시간이 10분에 도달하여 자동으로 종료되었습니다.",
    "timestamp": datetime.now().isoformat()
}
await websocket_manager.send_to_user(user1_code, end_message)
await websocket_manager.send_to_user(user2_code, end_message)
```

#### **후속 처리**:
```python
# 5초 후 후기 요청 알림
asyncio.create_task(
    self._send_review_request_delayed(db, user1_code, user2_code, call_id)
)
```

---

### 4. Call Quality Monitor (`call_quality_monitor.py`)

#### **목적**: 실시간 통화 품질 모니터링 및 적응형 품질 조정

#### **핵심 동작**:
```python
async def _monitoring_loop(self, call_id: str):
    """품질 모니터링 메인 루프 (5초 간격)"""
    while monitor_info["is_active"]:
        # 각 사용자의 품질 정보 수집
        user1_quality = await self._collect_user_quality_metrics(call_id, user1_code)
        user2_quality = await self._collect_user_quality_metrics(call_id, user2_code)
        
        # 품질 분석 및 저장
        if user1_quality:
            await self._analyze_and_store_quality(call_id, user1_quality)
        
        # 품질 기반 적응형 조정
        await self._perform_adaptive_adjustments(call_id, user1_quality, user2_quality)
        
        await asyncio.sleep(5)  # 5초 간격
```

#### **품질 메트릭 수집**:
```python
# WebSocket을 통해 클라이언트에서 품질 정보 요청
quality_request = {
    "type": "quality_metrics_request",
    "call_id": call_id,
    "timestamp": datetime.now().isoformat()
}
await websocket_manager.send_to_user(user_code, quality_request)

# Redis에서 클라이언트가 보고한 품질 정보 조회
quality_data = await redis_client.get(f"call_quality:{call_id}:{user_code}")
```

#### **Redis 연산**:
```python
# 실시간 품질 정보 저장 (TTL: 1시간)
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
await redis_client.setex(f"call_quality_history:{call_id}:{user_code}", 3600, json.dumps(quality_data))
```

#### **품질 경고 임계값**:
```python
alert_thresholds = {
    "rtt_max": 300,          # RTT 300ms 초과시 경고
    "packet_loss_max": 5.0,  # 패킷 손실 5% 초과시 경고
    "jitter_max": 50,        # 지터 50ms 초과시 경고
    "audio_quality_min": 60  # 오디오 품질 60점 미만시 경고
}
```

#### **자동 품질 조정**:
```python
if avg_score < 50:  # 품질이 매우 낮음
    adjustment = {
        "type": "reduce_bitrate",
        "new_audio_bitrate": 32000,  # 32kbps로 감소
    }
elif avg_score < 70:  # 품질이 보통
    adjustment = {
        "type": "optimize_codec",
        "codec_preference": "opus",
    }
```

---

### 5. Realtime STT Service (`realtime_stt_service.py`)

#### **목적**: Google Cloud Speech-to-Text를 이용한 실시간 음성 텍스트 변환

#### **핵심 동작**:
```python
async def start_stt_stream(self, call_id: str, session_data: Dict[str, Any]):
    """STT 스트리밍 시작"""
    config = speech.RecognitionConfig(
        encoding=speech.RecognitionConfig.AudioEncoding.LINEAR16,
        sample_rate_hertz=16000,
        language_code="ko-KR",
        alternative_language_codes=["en-US"],
        enable_automatic_punctuation=True,
        enable_word_time_offsets=True,
        enable_speaker_diarization=True,
        diarization_speaker_count=2,  # 2명 화자
        use_enhanced=True,
        model="latest_long"
    )
    
    # 백그라운드 처리 태스크 시작
    asyncio.create_task(self._process_audio_queue(call_id))
```

#### **데이터베이스 접근**:

**UPDATE 연산 (실시간 텍스트 저장)**:
```sql
-- STT 텍스트 실시간 추가
UPDATE call_sessions 
SET stt_text = CONCAT(IFNULL(stt_text, ''), ?)
WHERE session_id = ?

-- 예시 데이터:
-- '[14:32:15] user1: 안녕하세요! 날씨가 참 좋네요.\n'
-- '[14:32:20] user2: 네, 안녕하세요. 정말 그러네요.\n'
```

#### **오디오 처리 플로우**:
```python
async def process_audio_chunk(self, call_id: str, audio_data: bytes, speaker: str):
    """오디오 청크 처리 및 STT 변환"""
    # 오디오 데이터를 큐에 추가
    await self.active_streams[call_id]["processing_queue"].put({
        "audio_data": audio_data,
        "speaker": speaker,
        "timestamp": datetime.now()
    })

async def _perform_stt_recognition(self, call_id: str, audio_item: Dict[str, Any]):
    """실제 STT 인식 수행"""
    responses = self.stt_client.streaming_recognize(
        config=stream_info["config"],
        requests=iter([speech.StreamingRecognizeRequest(audio_content=audio_data)])
    )
    
    for response in responses:
        for result in response.results:
            if result.is_final:
                transcript_text = result.alternatives[0].transcript
                confidence = result.alternatives[0].confidence
                
                # 실시간 DB 저장
                await self._save_transcript_realtime(call_id, transcript_entry)
```

#### **대화 분석**:
```python
async def _analyze_conversation(self, call_id: str, transcript: List[Dict[str, Any]]):
    """대화 내용 분석 (감정, 주제 등)"""
    analysis_result = {
        "call_id": call_id,
        "total_duration": len(transcript),
        "total_words": sum([entry["words"] for entry in transcript]),
        "speaker_distribution": self._analyze_speaker_distribution(transcript),
        "conversation_flow": self._analyze_conversation_flow(transcript),
    }
```

---

### 6. WebSocket Manager (`websocket_manager.py`)

#### **목적**: 실시간 WebSocket 연결 및 WebRTC 시그널링 관리

#### **핵심 동작**:
```python
class WebSocketManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}
        self.user_sessions: Dict[str, str] = {}  # user_code -> session_id
        
    async def connect(self, websocket: WebSocket, user_code: str):
        """WebSocket 연결 수락"""
        await websocket.accept()
        self.active_connections[user_code] = websocket
        
    async def send_to_user(self, user_code: str, message: dict):
        """특정 사용자에게 메시지 전송"""
        if user_code in self.active_connections:
            websocket = self.active_connections[user_code]
            await websocket.send_json(message)
```

#### **WebRTC 시그널링 처리**:
```python
# WebRTC Offer 처리
if message_type == "webrtc_offer":
    await websocket_manager.send_to_partner(user_code, {
        "type": "webrtc_offer",
        "offer": message_data["offer"],
        "from_user": user_code
    })

# WebRTC Answer 처리  
elif message_type == "webrtc_answer":
    await websocket_manager.send_to_partner(user_code, {
        "type": "webrtc_answer", 
        "answer": message_data["answer"],
        "from_user": user_code
    })

# ICE Candidate 처리
elif message_type == "ice_candidate":
    await websocket_manager.send_to_partner(user_code, {
        "type": "ice_candidate",
        "candidate": message_data["candidate"],
        "from_user": user_code
    })
```

---

## 📊 데이터베이스 설계

### MySQL/MariaDB 테이블 구조

#### 1. `users` 테이블
```sql
CREATE TABLE `users` (
  `user_code` varchar(8) PRIMARY KEY,
  `name` varchar(50) NOT NULL,
  `nickname` varchar(50) UNIQUE NOT NULL,
  `phone_number` varchar(20) UNIQUE NOT NULL,
  `gender` enum('male','female') NOT NULL,
  `birthdate` date NOT NULL,
  `is_active` boolean DEFAULT TRUE,
  `random_call_consent` boolean DEFAULT FALSE,  -- 랜덤전화 동의 여부
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP
);
```

#### 2. `random_calls` 테이블
```sql
CREATE TABLE `random_calls` (
  `call_id` varchar(20) PRIMARY KEY,
  `user1_code` varchar(8) NOT NULL,
  `user2_code` varchar(8) NOT NULL,
  `scheduled_time` datetime NOT NULL,
  `started_at` datetime DEFAULT NULL,
  `ended_at` datetime DEFAULT NULL,
  `ended_by_user_id` varchar(20) DEFAULT NULL,
  `call_status` enum('scheduled','completed','ended_by_user','timeout_no_acceptance','timeout_partial_acceptance') DEFAULT 'scheduled',
  `next_action` enum('pending','match_requested','review_written','skipped') DEFAULT 'pending',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user1_code`) REFERENCES `users`(`user_code`),
  FOREIGN KEY (`user2_code`) REFERENCES `users`(`user_code`)
);
```

#### 3. `call_sessions` 테이블
```sql
CREATE TABLE `call_sessions` (
  `session_id` varchar(20) PRIMARY KEY,
  `call_id` varchar(20) NOT NULL,
  `stt_text` text,  -- STT 변환된 대화 내용
  `session_data` json,  -- WebRTC 세션 정보
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`call_id`) REFERENCES `random_calls`(`call_id`)
);
```

### Redis 데이터 구조

#### 1. 매칭 세션 (TTL: 2분)
```
Key: random_call_session:{call_id}
Type: String (JSON)
Value: {
  "call_id": "RC_20241220_200000_U001",
  "user1_code": "U001",
  "user2_code": "U002",
  "status": "waiting_acceptance",
  "created_at": "2024-12-20T20:00:00",
  "expires_at": "2024-12-20T20:02:00"
}
TTL: 120초
```

#### 2. 통화 품질 정보 (TTL: 30초)
```
Key: call_quality:{call_id}:{user_code}
Type: String (JSON)
Value: {
  "rtt": 150,
  "packetLoss": 2.5,
  "jitter": 20,
  "audioQuality": 85,
  "timestamp": "2024-12-20T20:05:30"
}
TTL: 30초
```

#### 3. 대기열 관리
```
Key: call_wait_queue
Type: List
Value: ["U003", "U004", "U005"]
```

#### 4. 사용자 캐시 (TTL: 30분)
```
Key: user:{user_code}
Type: Hash
Fields: {
  "user_code": "U001",
  "name": "홍길동",
  "age": "65",
  "gender": "male",
  "location": "서울",
  "status": "waiting"
}
TTL: 1800초
```

---

## 🔄 비즈니스 로직 플로우

### Phase 1: 일일 매칭 스케줄링 (20:00:00)

#### 단계별 데이터 플로우:

```python
# 1. 스케줄러 트리거
APScheduler.CronTrigger(hour=20, minute=0, second=0)
    ↓
daily_matching_scheduler.run_daily_matching()

# 2. 자격 있는 사용자 조회
SQL: SELECT u.user_code, u.name, up.age, up.gender, up.location
     FROM users u 
     JOIN user_profiles up ON u.user_code = up.user_code
     JOIN refresh_tokens rt ON u.user_code = rt.user_code
     WHERE u.random_call_consent = TRUE 
       AND u.is_active = TRUE
       AND rt.created_at >= DATE_SUB(NOW(), INTERVAL 14 DAY)

# 3. 매칭 알고리즘 실행
Algorithm: 
- 나이 차이 ±10세 이내
- 이성끼리 우선 매칭
- 나이 차이가 가장 적은 쌍 선택

# 4. 매칭 결과 저장
MySQL INSERT: random_calls (call_id, user1_code, user2_code, scheduled_time)
Redis SETEX: random_call_session:{call_id} (TTL: 120초)

# 5. FCM 푸시 알림 발송
FCM API: 매칭 성공 알림 전송
MongoDB INSERT: notification_logs (발송 기록)
```

### Phase 2: 사용자 응답 처리 (2분간)

#### API 호출 플로우:
```python
# 1. 사용자 응답 수신
POST /api/v1/random-calls/respond-to-match
Body: {"call_id": "RC_xxx", "response": "accept"}

# 2. Redis 세션 업데이트
Redis GET: random_call_session:{call_id}
Redis SET: 응답 정보 추가 {"user1_accepted": true}

# 3. 상대방 응답 확인
IF both_accepted:
    Status → "both_accepted"
    GOTO Phase 3 (WebRTC 연결)
ELIF timeout_occurred:
    TRIGGER call_timeout_manager._handle_call_timeout()
```

#### 타임아웃 처리 플로우:
```python
# 1. 2분 타이머 만료
asyncio.sleep(120)
    ↓
call_timeout_manager._handle_call_timeout()

# 2. 세션 상태 확인
Redis GET: random_call_session:{call_id}
status = session_info.get("status")

# 3. 상황별 처리
IF status == "waiting_acceptance":
    MySQL UPDATE: call_status = 'timeout_no_acceptance'
    Redis DELETE: random_call_session:{call_id}
    FCM: "매칭이 취소되었습니다" 알림

ELIF status == "partial_acceptance":
    MySQL UPDATE: call_status = 'timeout_partial_acceptance' 
    Redis LRANGE: call_wait_queue (새 상대 찾기)
    IF new_partner_found:
        새 매칭 세션 생성
    ELSE:
        FCM: "현재 매칭 가능한 상대가 없습니다" 알림
```

### Phase 3: WebRTC 연결 및 통화 (최대 10분)

#### WebSocket 연결 플로우:
```python
# 1. WebSocket 연결 수락
WebSocket: /ws/webrtc/{call_id}
websocket_manager.connect(websocket, user_code)

# 2. WebRTC 시그널링
Client → Server: {"type": "webrtc_offer", "offer": {...}}
Server → Partner: relay offer message
Partner → Server: {"type": "webrtc_answer", "answer": {...}}
Server → Client: relay answer message

# 3. ICE Candidate 교환
Bidirectional: {"type": "ice_candidate", "candidate": {...}}

# 4. 통화 시작 처리
MySQL UPDATE: random_calls.started_at = NOW()
call_duration_manager.start_call_duration_timer(call_id, 600)
call_quality_monitor.start_quality_monitoring(call_id, session_data)
realtime_stt_service.start_stt_stream(call_id, session_data)
```

#### 실시간 모니터링 플로우:
```python
# 1. 품질 모니터링 (5초 간격)
LOOP every 5 seconds:
    WebSocket → Client: {"type": "quality_metrics_request"}
    Client → WebSocket: {"type": "quality_metrics", "data": {...}}
    Redis SETEX: call_quality:{call_id}:{user_code} (TTL: 30초)
    
    IF quality_score < threshold:
        WebSocket → Client: {"type": "quality_warning"}
        Auto-adjust: bitrate reduction

# 2. STT 처리 (실시간)
Audio Stream → Google Cloud STT API
STT Response → MySQL UPDATE: call_sessions.stt_text = CONCAT(...)

# 3. 통화 시간 체크
TIMER: 600초 (10분)
    ↓
call_duration_manager._handle_call_duration_limit()
    ↓
MySQL UPDATE: call_status = 'completed', ended_by_user_id = 'system'
WebSocket → Both Users: {"type": "call_force_end"}
```

### Phase 4: 통화 종료 및 후처리

#### 종료 처리 플로우:
```python
# 1. 통화 종료 (사용자 또는 자동)
POST /api/v1/random-calls/end-call
OR auto-triggered by duration manager

# 2. 모든 서비스 정리
call_duration_manager.stop_call_duration_timer(call_id)
call_quality_monitor.stop_quality_monitoring(call_id)
realtime_stt_service.stop_stt_stream(call_id)
websocket_manager.cleanup_session(call_id)

# 3. 최종 데이터 저장
MySQL UPDATE: random_calls (ended_at, call_status)
MongoDB INSERT: call_quality_reports (최종 품질 리포트)
Redis DELETE: 모든 관련 세션 데이터

# 4. 후기 요청 알림 (5초 후)
asyncio.sleep(5)
FCM: "📝 통화 후기를 남겨주세요!" 알림
MongoDB INSERT: notification_logs
```

---

## 🔍 API 엔드포인트 구조

### REST API 계층

#### 1. `app/api/v1/random_calls.py`
```python
@router.post("/respond-to-match")
async def respond_to_match(
    request: RandomMatchingResponseRequest,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """매칭 응답 처리"""
    # 1. 요청 검증
    # 2. Redis 세션 상태 확인
    # 3. 응답 저장 및 상대방 확인
    # 4. 다음 액션 결정 (대기/통화시작)
    
@router.post("/end-call")
async def end_call(
    request: CallEndRequest,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """통화 종료 처리"""
    # 1. 권한 확인 (통화 참여자인지)
    # 2. 모든 관련 서비스 정리
    # 3. DB 상태 업데이트
    # 4. 상대방에게 종료 알림
```

#### 2. `app/api/v1/webrtc.py` (WebSocket)
```python
@router.websocket("/ws/webrtc/{call_id}")
async def webrtc_endpoint(websocket: WebSocket, call_id: str):
    """WebRTC 시그널링 WebSocket"""
    # 1. 연결 수락 및 사용자 인증
    # 2. 세션 참여 확인
    # 3. 메시지 라우팅 처리
    # 4. 연결 종료 시 정리

async def handle_webrtc_message(websocket: WebSocket, message: dict, user_code: str):
    """WebRTC 메시지 처리"""
    message_type = message.get("type")
    
    if message_type == "webrtc_offer":
        # Offer를 상대방에게 전달
    elif message_type == "webrtc_answer": 
        # Answer를 상대방에게 전달
    elif message_type == "ice_candidate":
        # ICE Candidate를 상대방에게 전달
    elif message_type == "quality_metrics":
        # 품질 정보를 Redis에 저장
```

#### 3. `app/api/v1/system_monitor.py`
```python
@router.get("/health")
async def system_health_check():
    """전체 시스템 헬스체크"""
    # Redis, MySQL, Janus, 스케줄러 등 모든 서비스 상태 확인

@router.get("/quality-monitoring/{call_id}")
async def get_live_quality_data(call_id: str):
    """실시간 품질 데이터 조회"""
    # call_quality_monitor에서 실시간 품질 정보 반환

@router.get("/stt-streams/{call_id}")
async def get_live_transcript(call_id: str):
    """실시간 대화 내용 조회"""
    # realtime_stt_service에서 현재 트랜스크립트 반환
```

### CRUD 계층 구조

#### `app/crud/random_calls.py`
```python
def create_random_call(db: Session, random_call: RandomCallsCreate):
    """새 랜덤전화 생성"""
    db_call = RandomCalls(
        call_id=random_call.call_id,
        user1_code=random_call.user1_code,
        user2_code=random_call.user2_code,
        scheduled_time=random_call.scheduled_time,
        call_status=random_call.call_status,
        next_action=random_call.next_action
    )
    db.add(db_call)
    db.commit()
    db.refresh(db_call)
    return db_call

def update_call_status(db: Session, call_id: str, **kwargs):
    """통화 상태 업데이트"""
    db_call = db.query(RandomCalls).filter(RandomCalls.call_id == call_id).first()
    if db_call:
        for key, value in kwargs.items():
            if hasattr(db_call, key):
                setattr(db_call, key, value)
        db.commit()
        db.refresh(db_call)
    return db_call

def get_random_calls_by_user_code(db: Session, user_code: str, skip: int = 0, limit: int = 100):
    """사용자별 통화 기록 조회"""
    return db.query(RandomCalls).filter(
        or_(RandomCalls.user1_code == user_code, RandomCalls.user2_code == user_code)
    ).offset(skip).limit(limit).all()
```

---

## ⚡ 에러 처리 및 모니터링

### Circuit Breaker 패턴

#### 구현 위치: `app/services/circuit_breaker.py`
```python
@circuit_breaker(name="daily_matching", failure_threshold=3, timeout=300)
async def run_daily_matching(self):
    """일일 매칭 - Circuit Breaker 적용"""
    # 3번 연속 실패시 5분간 차단
    # 하프오픈 상태에서 성공시 다시 활성화

@circuit_breaker(name="stt_processing", failure_threshold=5, timeout=30)
async def process_audio_chunk(self, call_id: str, audio_data: bytes, speaker: str):
    """STT 처리 - Circuit Breaker 적용"""
    # 5번 연속 실패시 30초간 차단
```

#### 상태 모니터링:
```python
# Circuit Breaker 상태 확인
GET /api/v1/system/circuit-breakers
Response: {
    "daily_matching": {
        "state": "closed",      # closed/open/half_open
        "failure_count": 0,
        "failure_threshold": 3,
        "timeout": 300
    }
}
```

### 로깅 및 에러 추적

#### 로그 레벨 구성:
```python
# 프로덕션 환경
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('/var/log/omc/app.log'),
        logging.StreamHandler()
    ]
)

# 주요 로그 포인트
logger.info(f"🚀 Daily random matching started at {start_time}")
logger.warning(f"Quality alerts for call {call_id}, user {user_code}: {alerts}")
logger.error(f"❌ Daily matching failed: {e}")
```

#### 모니터링 대상:
1. **시스템 헬스**: Redis, MySQL, Janus 연결 상태
2. **비즈니스 메트릭**: 매칭 성공률, 통화 완료율
3. **성능 메트릭**: API 응답 시간, 메모리 사용량
4. **품질 메트릭**: 평균 통화 품질, STT 정확도

---

## 🚀 배포 및 운영

### Docker 구성

#### `docker-compose.yml`
```yaml
services:
  backend:
    build: .
    ports:
      - "8000:8000"
    environment:
      - REDIS_URL=redis://redis:6379
      - JANUS_URL=http://janus:8088
      - MARIADB_URL=mysql://user:password@mariadb:3306/senior_dating
    depends_on:
      - redis
      - janus
      - mariadb

  redis:
    image: redis:7-alpine
    command: redis-server --appendonly yes --maxmemory 1gb --maxmemory-policy allkeys-lru

  janus:
    image: canyan/janus-gateway:master
    ports:
      - "8088:8088"
    volumes:
      - ./janus_config:/etc/janus

  coturn:
    image: coturn/coturn:latest
    ports:
      - "3478:3478"
      - "3478:3478/udp"
```

### 환경별 설정

#### Production 환경변수:
```bash
# Database
MARIADB_URL=mysql://user:password@prod-db:3306/senior_dating

# Cache & Messaging  
REDIS_URL=redis://prod-redis:6379

# Media Server
JANUS_URL=http://prod-janus:8088
TURN_URL=turn:prod-coturn:3478

# External Services
GOOGLE_CLOUD_PROJECT=your-project-id
FCM_SERVER_KEY=your-fcm-key

# Security
SECRET_KEY=your-super-secret-key
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### 배포 프로세스

#### 1. 건강 상태 확인
```bash
# 배포 전 헬스체크
curl http://localhost:8000/api/v1/system/health
```

#### 2. 무중단 배포
```bash
# Blue-Green 배포 또는 Rolling Update
docker-compose up --scale backend=2
docker-compose stop backend_old
```

#### 3. 배포 후 검증
```bash
# 스케줄러 동작 확인
curl http://localhost:8000/api/v1/system/scheduler

# Circuit Breaker 상태 확인  
curl http://localhost:8000/api/v1/system/circuit-breakers

# 품질 모니터링 확인
curl http://localhost:8000/api/v1/system/quality-monitoring
```

### 운영 체크리스트

#### 일일 점검 항목:
- [ ] 스케줄러 실행 상태 (매일 20:00)
- [ ] 매칭 성공률 확인
- [ ] 통화 품질 평균 점수
- [ ] Circuit Breaker 상태
- [ ] 시스템 리소스 사용률

#### 주간 점검 항목:
- [ ] STT 정확도 분석
- [ ] 사용자 피드백 리뷰
- [ ] 에러 로그 분석
- [ ] 성능 최적화 검토

---

## 📚 추가 참고 자료

### 중요한 설정 파일들
- `backend/app/main.py`: 애플리케이션 시작점
- `backend/docker-compose.yml`: 인프라 구성
- `backend/requirements.txt`: Python 의존성
- `backend/app/database.py`: DB 연결 설정

### 외부 서비스 의존성
- **Google Cloud Speech-to-Text**: STT 처리
- **Firebase FCM**: 푸시 알림
- **Janus Gateway**: WebRTC 미디어 서버

### 성능 튜닝 포인트
- Redis 메모리 사용량 모니터링
- MySQL 커넥션 풀 조정
- WebSocket 동시 연결 수 제한
- STT API 호출 빈도 최적화

---

## 🔧 트러블슈팅 가이드

### 자주 발생하는 문제들

#### 1. 스케줄러가 작동하지 않음
```python
# 확인 방법
GET /api/v1/system/scheduler

# 해결 방법
await daily_matching_scheduler.stop_scheduler()
await daily_matching_scheduler.start_scheduler()
```

#### 2. WebRTC 연결 실패
```bash
# TURN 서버 상태 확인
docker-compose logs coturn

# Janus 서버 상태 확인  
curl http://localhost:8088/janus/info
```

#### 3. STT 변환 실패
```python
# Google Cloud 인증 확인
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/service-account.json"

# STT 서비스 상태 확인
GET /api/v1/system/stt-streams
```

#### 4. Redis 연결 문제
```bash
# Redis 연결 테스트
redis-cli -h localhost -p 6379 ping

# Redis 메모리 사용량 확인
redis-cli info memory
```

---

이 문서는 랜덤전화 서비스의 **완전한 백엔드 기술 사양**을 포함합니다. 새로운 개발자가 이 문서를 통해 전체 시스템을 이해하고 유지보수할 수 있도록 작성되었습니다.

**문의사항이나 추가 설명이 필요한 부분이 있으면 언제든 연락주세요!** 📞✨ 