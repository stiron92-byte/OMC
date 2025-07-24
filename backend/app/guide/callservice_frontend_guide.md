# 📱 랜덤전화 서비스 프론트엔드 API/UX 가이드

---

## 🏗️ 전체 서비스 아키텍처 & 플로우

```mermaid
graph TD
    subgraph "사용자"
        APP[앱/웹]
    end
    subgraph "API 서버"
        API[REST API]
        WS[WebSocket]
    end
    subgraph "외부 서비스"
        FCM[Firebase FCM]
    end
    APP -- REST/WS --> API
    APP -- FCM Push --> FCM
    API -- Push --> FCM
    API -- 실시간 통화 --> WS
```

---

## 1️⃣ **랜덤전화 전체 UX 흐름**

1. **매일 8시**: FCM 푸시로 "랜덤전화 매칭이 시작됩니다!" 알림 수신
2. **매칭 화면**: 상대방 정보(이름, 나이, 지역, 사진)와 함께 "수락/거절" 버튼 노출
3. **2분 카운트다운**: 2분 내 응답, 미응답시 자동 취소/재매칭
4. **양쪽 모두 수락**: 통화방 입장, WebRTC 연결 시작
5. **통화 중**: 실시간 타이머(최대 10분), 품질 경고, 대화 텍스트(옵션)
6. **통화 종료**: 자동(10분) 또는 수동, "후기 작성" 푸시/화면 이동

---

## 2️⃣ **주요 REST API 명세**

### 1. **매칭 응답**
```http
POST /api/v1/random-calls/respond-to-match
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
{
  "call_id": "RC_20241220_200000_U001",
  "response": "accept"  // "accept" 또는 "decline"
}

Response:
{
  "success": true,
  "message": "응답이 처리되었습니다",
  "next_action": "wait_for_partner"  // 또는 "start_call"
}
```

### 2. **통화 종료**
```http
POST /api/v1/random-calls/end-call
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
{
  "call_id": "RC_20241220_200000_U001",
  "reason": "user_ended"
}

Response:
{
  "success": true,
  "message": "통화가 종료되었습니다",
  "call_duration_minutes": 8
}
```

### 3. **내 통화 기록 조회**
```http
GET /api/v1/random-calls/my-calls?page=1&limit=10
Authorization: Bearer {JWT_TOKEN}

Response:
{
  "success": true,
  "data": [
    {
      "call_id": "RC_20241220_200000_U001",
      "partner_name": "김철수",
      "call_date": "2024-12-20T20:00:00",
      "duration_minutes": 10,
      "status": "completed"
    }
  ],
  "total": 5,
  "page": 1
}
```

### 4. **실시간 통화 품질/대화 내용 조회 (관리자/모니터링용)**
```http
GET /api/v1/system/quality-monitoring/{call_id}
GET /api/v1/system/stt-streams/{call_id}
```

---

## 3️⃣ **WebSocket 시그널링 & 실시간 통화**

### 1. **WebSocket 연결**
```javascript
const ws = new WebSocket('wss://{SERVER}/ws/webrtc/{call_id}');
```

### 2. **입장/시작 시나리오**
- 양쪽 모두 수락하면 서버에서 "partner_joined" 메시지 전송
- 이후 WebRTC offer/answer/ICE candidate 교환

### 3. **메시지 타입**
#### **받는 메시지**
```json
{
  "type": "partner_joined"         // 상대방 입장
}
{
  "type": "webrtc_offer", "offer": {...}
}
{
  "type": "webrtc_answer", "answer": {...}
}
{
  "type": "ice_candidate", "candidate": {...}
}
{
  "type": "quality_warning", "alerts": [ ... ]
}
{
  "type": "call_force_end", "reason": "duration_limit_reached"
}
{
  "type": "time_remaining", "seconds": 60
}
```

#### **보내는 메시지**
```json
{
  "type": "webrtc_offer", "offer": {...}
}
{
  "type": "webrtc_answer", "answer": {...}
}
{
  "type": "ice_candidate", "candidate": {...}
}
{
  "type": "quality_metrics", "data": { "rtt": 120, "packetLoss": 1.2, "audioQuality": 88 }
}
```

### 4. **통화 중 상태 변화**
- 10분 타이머: 서버에서 자동 관리, "time_remaining" 메시지로 남은 시간 안내
- 품질 경고: "quality_warning" 메시지 수신 시 UX로 안내
- 통화 종료: "call_force_end" 메시지 수신 시 자동 종료 처리

---

## 4️⃣ **FCM 푸시 알림 시나리오**

- **매칭 시작**: "랜덤전화 매칭이 시작됩니다!"
- **매칭 성공**: "새로운 매칭 상대를 찾았습니다!"
- **응답 타임아웃/취소**: "매칭이 취소되었습니다"
- **통화 시작**: "통화가 시작되었습니다!"
- **통화 종료**: "통화가 종료되었습니다"
- **후기 요청**: "📝 통화 후기를 남겨주세요!"

---

## 5️⃣ **상태/예외 처리 플로우**

### 1. **2분 내 미응답/거절**
- 서버에서 자동 취소, "매칭이 취소되었습니다" 푸시/화면 안내
- 수락한 한 명만 있을 경우 자동 재매칭 시도, 새 매칭 알림

### 2. **통화 중 네트워크 품질 저하**
- "quality_warning" 메시지 수신 시 UX로 네트워크 상태 안내
- 심각한 경우 자동 비트레이트 조정, 안내 메시지 표시

### 3. **10분 초과/강제 종료**
- 서버에서 "call_force_end" 메시지 전송, 자동 종료 처리
- 5초 후 "후기 작성" 푸시/화면 이동

---

## 6️⃣ **화면/UX 설계 참고**

### 1. **매칭 대기/응답 화면**
- 상대방 정보(이름, 나이, 지역, 사진)
- 2분 카운트다운, "수락/거절" 버튼
- 응답 후 "상대방 응답 대기" 상태

### 2. **통화방 화면**
- 실시간 타이머(최대 10분)
- 상대방 프로필/이름/나이
- "통화 종료" 버튼
- 네트워크 품질 경고/안내
- (옵션) 실시간 대화 텍스트 표시

### 3. **통화 종료/후기 화면**
- "통화가 종료되었습니다" 안내
- "후기 작성" 버튼/화면 이동

---

## 7️⃣ **실전 개발 체크리스트**

- [ ] FCM 토큰 등록/갱신 및 푸시 수신 처리
- [ ] JWT 로그인/토큰 갱신 처리
- [ ] REST API 요청 시 Authorization 헤더 필수
- [ ] WebSocket 연결 시 call_id, user_code 인증 필요
- [ ] WebRTC offer/answer/ICE candidate 교환 로직 구현
- [ ] 통화 중 품질 데이터(quality_metrics) 5초마다 전송
- [ ] 모든 상태 변화(타임아웃, 종료, 품질경고) UX 반영
- [ ] 후기 작성 화면/로직 구현

---

## 8️⃣ **FAQ/참고**

- **통화방 입장 조건**: 양쪽 모두 "수락"해야만 입장 가능
- **통화 최대 시간**: 10분(서버에서 강제 종료)
- **통화 중 네트워크 품질**: 5초마다 서버에 품질 데이터 전송, 경고 메시지 수신 가능
- **후기 요청**: 통화 종료 후 5초 내 푸시/화면 이동
- **모든 API/WS 에러**: UX에서 안내 메시지 필수

---

**이 문서만으로도 프론트엔드 개발자는 전체 랜덤전화 서비스의 모든 화면, 상태, 예외, 실시간 통화, 푸시 알림 UX를 완벽하게 구현할 수 있습니다!**

**추가 문의/백엔드 연동 테스트가 필요하면 언제든 연락주세요!** 🚀 