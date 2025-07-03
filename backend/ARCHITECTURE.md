# OMC WebRTC 매칭 서비스 아키텍처

## 1. 전체 시스템 아키텍처

```mermaid
flowchart TD
    subgraph "Frontend (Next.js)"
        A1["브라우저 WebRTC"]
        A2["React Components"]
    end
    
    subgraph "Backend (FastAPI)"
        B1["WebSocket Manager"]
        B2["Matching Service"]
        B3["Janus Service"]
        B4["Redis PubSub Service"]
        B5["Janus Failover Service"]
    end
    
    subgraph "Infrastructure"
        C1["Redis (Queue + PubSub)"]
        C2["MariaDB (Logs + STT)"]
        C3["Janus Media Server"]
        C4["Coturn TURN Server"]
    end
    
    A1 -->|WebRTC Signaling| B1
    A1 -->|RTP Stream| C3
    A1 -->|ICE Candidates| C4
    B1 -->|Session Sync| C1
    B2 -->|Queue Management| C1
    B3 -->|Media Control| C3
    B4 -->|Cross-Instance Sync| C1
    B5 -->|Health Check| C3
    B2 -->|Call Logs| C2
    C3 -->|Recording + STT| C2
```

## 2. Redis 데이터 구조

### Key-Value 구조
```redis
# 매칭 대기열
call_wait_queue: [user_id1, user_id2, user_id3, ...]

# 사용자 정보
user:{user_id}: {
    "user_id": "123",
    "name": "홍길동",
    "age": "65",
    "gender": "male",
    "location": "서울",
    "joined_at": "2024-01-01T20:00:00",
    "status": "waiting",
    "websocket_connected": "true"
}

# 통화 세션 (필요시)
call:{session_id}: {
    "session_id": "uuid-xxxx",
    "user1_id": "123",
    "user2_id": "456",
    "status": "connected",
    "janus_session_id": "janus_session_xxx"
}
```

### PubSub 채널
```redis
# WebSocket 브로드캐스트
ws_broadcast:{user_id} -> {"type": "websocket_message", "user_id": 123, "message": {...}}

# 세션 이벤트
session_events -> {"type": "user_joined", "session_id": "xxx", "data": {...}}

# 매칭 이벤트
matching_events -> {"type": "user_joined_queue", "data": {...}}
```

## 3. WebRTC 시그널링 메시지 스키마

### Incoming Call
```json
{
  "type": "incoming_call",
  "session_id": "uuid-xxxx",
  "partner_user_id": 123,
  "partner_name": "홍길동",
  "partner_avatar": "https://..."
}
```

### Offer/Answer
```json
{
  "type": "offer",
  "session_id": "uuid-xxxx",
  "sdp": "v=0\no=- 1234567890 2 IN IP4 127.0.0.1\ns=-\nt=0 0\n...",
  "user_id": 123
}
```

### ICE Candidate
```json
{
  "type": "ice_candidate",
  "session_id": "uuid-xxxx",
  "candidate": {
    "candidate": "candidate:1 1 UDP 2122252543 192.168.1.1 5004 typ host",
    "sdpMid": "0",
    "sdpMLineIndex": 0
  },
  "user_id": 123
}
```

## 4. Janus Media Server 연동

### 세션 생성
```python
async with JanusService() as janus:
    session_id = await janus.create_session()
    handle_id = await janus.create_handle()
    room_result = await janus.create_room(room_id, "call_session")
```

### 오디오 브리지 참가
```python
join_result = await janus.join_room(
    room_id=12345,
    user_id=123,
    display_name="홍길동"
)
```

### 녹음 및 STT
```python
# Janus 설정에서 자동 녹음 활성화
# STT 결과는 별도 웹훅으로 수신
recording_info = await janus.get_recording_info(room_id)
```

## 5. Scale-Out 설계

### FastAPI 다중 인스턴스
```yaml
# docker-compose.yml 확장 예시
services:
  backend-1:
    build: .
    ports: ["8001:8000"]
  backend-2:
    build: .
    ports: ["8002:8000"]
  backend-3:
    build: .
    ports: ["8003:8000"]
```

### Redis PubSub 세션 동기화
```python
# WebSocket 매니저에서 다중 인스턴스 동기화
async def send_to_user(self, user_id: int, message: Dict):
    if user_id in self.active_connections:
        # 로컬 인스턴스에 사용자가 있으면 직접 전송
        await self.active_connections[user_id].send_text(json.dumps(message))
    else:
        # 다른 인스턴스에 있으면 Redis PubSub으로 브로드캐스트
        await redis_pubsub_service.broadcast_websocket_message(user_id, message)
```

### Janus 다중 인스턴스
```python
# 환경변수로 Janus 인스턴스 목록 설정
JANUS_URLS=http://janus1:8088,http://janus2:8088,http://janus3:8088

# 라운드로빈으로 세션 분산
healthy_instances = [inst for inst in janus_instances if inst["status"] == "healthy"]
selected_instance = healthy_instances[current_index % len(healthy_instances)]
```

## 6. 장애 대응 (Failover)

### Janus 장애 감지
```python
async def health_check_instance(self, instance: Dict[str, Any]) -> bool:
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(f"{instance['url']}/janus/info", timeout=5) as response:
                if response.status == 200:
                    instance["status"] = "healthy"
                    return True
                else:
                    instance["consecutive_failures"] += 1
                    if instance["consecutive_failures"] >= 3:
                        instance["status"] = "failed"
                    return False
    except Exception:
        instance["consecutive_failures"] += 1
        return False
```

### 세션 재생성
```python
async def create_session_with_failover(self) -> Optional[JanusService]:
    max_retries = len(self.janus_instances)
    
    for attempt in range(max_retries):
        instance = await self.get_healthy_instance()
        if not instance:
            return None
        
        try:
            janus_service = JanusService()
            janus_service.janus_url = instance["url"]
            await janus_service.create_session()
            return janus_service
        except Exception:
            instance["consecutive_failures"] += 1
            continue
    
    return None
```

## 7. 자동 매칭 로직

### 스케줄링
```python
# 매일 오후 8시 자동 매칭
scheduler.add_job(
    self.run_daily_matching,
    CronTrigger(hour=20, minute=0),
    id="daily_matching"
)
```

### 매칭 알고리즘
```python
# 1. 대기열에서 사용자 가져오기
waiting_users = await self.get_waiting_users()

# 2. 나이, 성별 기반 매칭
for user1 in waiting_users:
    for user2 in waiting_users:
        age_diff = abs(user1.age - user2.age)
        if age_diff <= 10 and user1.gender != user2.gender:
            # 매칭 성공
            await self.create_call_session(user1.id, user2.id)
```

## 8. 모니터링 및 관리

### 시스템 헬스체크
```bash
# 전체 시스템 상태
GET /api/v1/system/health

# Janus 인스턴스 상태
GET /api/v1/system/janus/status

# Redis 대기열 상태
GET /api/v1/system/redis/queue-status

# WebSocket 연결 상태
GET /api/v1/system/websocket/connections
```

### 매칭 통계
```bash
# 대기열 통계
GET /api/v1/system/matching/queue-stats

# 응답 예시
{
  "queue_length": 15,
  "gender_distribution": {"male": 8, "female": 7},
  "age_distribution": {"50s": 5, "60s+": 10},
  "estimated_wait_time_minutes": 30
}
```

## 9. 배포 및 운영

### Docker Compose 실행
```bash
# 전체 인프라 시작
docker-compose up -d

# 로그 확인
docker-compose logs -f backend
docker-compose logs -f janus
docker-compose logs -f redis
```

### 환경변수 설정
```bash
# .env 파일
MARIADB_URL=mysql://user:password@mariadb:3306/senior_dating
REDIS_URL=redis://redis:6379
JANUS_URL=http://janus:8088
JANUS_URLS=http://janus1:8088,http://janus2:8088
TURN_URL=turn:omc.local:3478
TURN_USERNAME=omc_user
TURN_PASSWORD=omc_password
SECRET_KEY=your-secret-key-here
```

### 스케일링
```bash
# FastAPI 인스턴스 확장
docker-compose up -d --scale backend=3

# Redis 클러스터 (필요시)
docker-compose up -d redis-master redis-slave1 redis-slave2

# Janus 인스턴스 추가
docker-compose up -d janus2 janus3
```

## 10. 보안 고려사항

### WebRTC 보안
- TURN 서버를 통한 NAT Traversal
- ICE Candidate 검증
- SDP 암호화 (필요시)

### API 보안
- JWT 토큰 기반 인증
- WebSocket 연결 시 사용자 검증
- 세션 권한 확인

### 인프라 보안
- Redis 접근 제어
- Janus API 보안
- 네트워크 격리 (Docker 네트워크) 