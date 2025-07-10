# 완전한 1:1 매칭 시스템 가이드 (API + 데이터베이스)

## 📋 개요

OMC (Online Matching Community) 향상된 1:1 매칭 시스템의 완전한 가이드입니다. API 사용법과 각 단계별 데이터베이스 접근 방법을 통합하여 제공합니다.

### 주요 특징
- 5명 후보 자동 선정 (우선순위 → 기본정보 → 성격 매칭)
- FCM HTTP v1 API 기반 실시간 푸시 알림
- Redis 기반 세션 관리 및 3일 유효기간
- 자동 타임아웃 처리 및 재시도 로직
- 수락/거절/성공/취소 상황별 알림

---

## 🗄️ 관련 데이터베이스 테이블

### **MariaDB 테이블**
- `users` - 기본 사용자 정보
- `user_profiles` - 사용자 프로필 정보
- `user_ideal_preferences` - 사용자 이상형 선호도
- `user_survey_answer` - 20문 20답 설문 응답
- `user_psychological_vector` - 성격 벡터 데이터
- `comprehensive_matching_score` - 매칭 점수 데이터
- `refresh_tokens` - 활성 사용자 토큰 (로그인 상태)
- `user_devices` - FCM 토큰 정보
- `user_decision` - 매칭 응답 기록
- `user_notifications` - 푸시 알림 기록

### **Redis 데이터**
- `enhanced_matching_session:{matching_id}` - 매칭 세션 데이터 (3일 TTL)
- `excluded_users:{user_code}` - 제외 사용자 목록 (30일 TTL)
- `user_response:{matching_id}:{user_code}` - 개별 사용자 응답

---

## ⚡ 해결된 문제점들

### 🔧 기존 문제점 → 개선 사항:
1. **3일 만료 후 응답 처리**: 세션 만료 후에도 응답 기록 및 통계 저장 ✅
2. **후보 대기열 관리**: 수락자들의 순차적 선택을 위한 대기열 유지 ✅
3. **제외 사용자 관리**: 이전 매칭에서 선정된 사용자들 30일간 제외 ✅
4. **요청자 순차 선택**: 거절 시 다음 수락자로 자동 진행 ✅

---

## 🔄 전체 플로우 순서

### 1단계: 향상된 매칭 프로세스 시작
### 2단계: 후보자 응답 처리
### 3단계: 요청자 선택 결정
### 4단계: 세션 상태 조회
### 5단계: 제외 사용자 관리

---

## 📝 API 및 데이터베이스 상세 가이드

## 1단계: 향상된 매칭 프로세스 시작

### 📡 **API**: `POST /api/v1/enhanced-matching/start`

**설명**: 개선된 1:1 매칭 프로세스를 시작합니다.
- 이전 매칭 사용자 제외
- 3일 유효기간 세션 생성
- 5명에게 FCM 푸시 발송

**인증**: Bearer Token 필수

**요청 예시**:
```json
{
  "max_candidates": 5,
  "min_score": 0.3
}
```

**응답 예시**:
```json
{
  "success": true,
  "matching_id": "MATCH_20241201_143022_a1b2c3d4",
  "candidates_count": 5,
  "message": "매칭 요청이 성공적으로 시작되었습니다.",
  "expires_in_hours": 72
}
```

### 🗄️ **1단계 데이터베이스 접근 상세**

#### **1-1. 활성 사용자 대기열 조회**
```sql
-- 최근 14일 내 활성 토큰이 있는 사용자
SELECT DISTINCT rt.user_code 
FROM refresh_tokens rt 
WHERE rt.revoked_at IS NULL 
  AND rt.expires_at > NOW() 
  AND rt.created_at >= DATE_SUB(NOW(), INTERVAL 14 DAY)
```
- **목적**: 로그인 상태인 활성 사용자만 매칭 대상으로 선정
- **테이블**: `refresh_tokens`

#### **1-2. 20문 20답 완료자 필터링**
```sql
-- 각 사용자별로 설문 응답 수 확인
SELECT user_code, COUNT(*) as answer_count
FROM user_survey_answer 
WHERE user_code IN (활성_사용자_목록)
GROUP BY user_code 
HAVING COUNT(*) >= 20
```
- **목적**: 심리 매칭을 위한 충분한 데이터를 가진 사용자만 선정
- **테이블**: `user_survey_answer`

#### **1-3. Redis에서 제외 사용자 조회**
```redis
GET excluded_users:{requester_code}
```
- **데이터**: JSON 배열 형태의 제외할 user_code 목록
- **TTL**: 30일 (2,592,000초)
- **목적**: 이전 매칭에서 시도했던 사용자들을 제외하여 새로운 매칭 기회 제공

#### **1-4. 1단계 - 우선순위 매칭**
```sql
-- 요청자의 이상형 선호도 조회
SELECT * FROM user_ideal_preferences 
WHERE user_code = '{requester_code}'

-- 후보자들의 프로필 정보 조회
SELECT up.*, u.user_code, u.email 
FROM user_profiles up
JOIN users u ON up.user_code = u.user_code
WHERE u.user_code IN (대기열_사용자_목록)
```
- **테이블**: `user_ideal_preferences`, `user_profiles`, `users`
- **목적**: 사용자가 설정한 이상형 조건과 후보자 프로필 매칭

#### **1-5. 2단계 - 기본 정보 매칭**
```sql
-- 나이, 지역, 성별 등 기본 조건 필터링
SELECT * FROM user_profiles 
WHERE user_code IN (1단계_통과자)
  AND ABS(age - {요청자_나이}) <= {나이_차이_허용값}
  AND gender != '{요청자_성별}'
  AND location_compatibility_score >= 0.5
```
- **테이블**: `user_profiles`
- **목적**: 기본적인 호환성 조건 확인 (나이, 성별, 지역 등)

#### **1-6. 3단계 - 성격 매칭**
```sql
-- 성격 벡터 데이터 조회
SELECT upv.*, cms.total_score
FROM user_psychological_vector upv
LEFT JOIN comprehensive_matching_score cms 
  ON upv.user_code = cms.candidate_code 
  AND cms.requester_code = '{requester_code}'
WHERE upv.user_code IN (2단계_통과자)
ORDER BY cms.total_score DESC
LIMIT 5
```
- **테이블**: `user_psychological_vector`, `comprehensive_matching_score`
- **목적**: 20문 20답 기반 심리학적 호환성 점수로 최종 5명 선정

#### **1-7. FCM 토큰 조회 (푸시 발송용)**
```sql
-- 선정된 5명의 FCM 토큰 조회
SELECT device_token FROM user_devices 
WHERE user_code = '{candidate_code}' 
  AND is_active = 1 
  AND device_token IS NOT NULL
```
- **테이블**: `user_devices`
- **목적**: 선정된 후보자들에게 푸시 알림을 발송하기 위한 토큰 수집

#### **1-8. Redis 세션 생성**
```redis
SETEX enhanced_matching_session:{matching_id} 259200 '{session_json_data}'
```
- **TTL**: 3일 (259,200초)
- **데이터**: 매칭 ID, 요청자, 후보자 목록, 상태, 라운드 정보 등
- **목적**: 매칭 진행 상태를 추적하고 관리

#### **1-9. 제외 사용자 목록 업데이트**
```redis
SETEX excluded_users:{requester_code} 2592000 '{updated_excluded_list}'
```
- **TTL**: 30일 (2,592,000초)
- **목적**: 이번에 선정된 5명을 향후 30일간 제외 목록에 추가

---

## 2단계: 후보자 응답 처리

### 📡 **API**: `POST /api/v1/enhanced-matching/respond`

**설명**: 후보자의 매칭 요청 응답을 처리합니다.
- **3일 만료 후에도 응답 기록**
- 수락 시 요청자에게 프로필 전송
- 대기열 순서 관리

**인증**: Bearer Token 필수

**요청 예시**:
```json
{
  "matching_id": "MATCH_20241201_143022_a1b2c3d4",
  "response": "accept"
}
```

**응답 예시 (정상)**:
```json
{
  "success": true,
  "message": "'accept' 응답이 성공적으로 기록되었습니다.",
  "response": "accept"
}
```

**응답 예시 (만료된 세션)**:
```json
{
  "success": true,
  "message": "응답이 기록되었지만 매칭 세션이 만료되었습니다.",
  "response": "accept",
  "note": "응답은 통계 목적으로 저장되었습니다."
}
```

### 🗄️ **2단계 데이터베이스 접근 상세**

#### **2-1. Redis 세션 조회**
```redis
GET enhanced_matching_session:{matching_id}
```
- **목적**: 현재 매칭 세션 상태 확인 및 만료 여부 검증

#### **2-2. 응답 기록 (정상 세션)**
```redis
SETEX enhanced_matching_session:{matching_id} 259200 '{updated_session_data}'
```
- **업데이트 내용**: 
  - `candidate_responses`에 사용자 응답 추가
  - `accepted_queue`에 수락자 순서대로 추가
  - 세션 상태 업데이트

#### **2-3. DB에 응답 기록**
```sql
INSERT INTO user_decision (
  user_code, matched_user_code, decision, decided_at, notes
) VALUES (
  '{candidate_code}', '{matching_id}', '{response}', NOW(), NULL
)
```
- **테이블**: `user_decision`
- **목적**: 사용자의 매칭 응답을 영구적으로 기록 (통계 및 분석용)

#### **2-4. 만료된 세션 응답 처리**
```sql
-- 만료된 세션에 대한 응답도 기록 (통계용)
INSERT INTO user_decision (
  user_code, matched_user_code, decision, decided_at, notes
) VALUES (
  '{candidate_code}', 'EXPIRED_SESSION', '{response}_expired', NOW(), 
  'Response to expired session {matching_id}'
)
```
- **목적**: 세션 만료 후의 응답도 통계용으로 보존하여 사용자 행동 패턴 분석

#### **2-5. 수락 시 프로필 정보 조회 (푸시용)**
```sql
-- 후보자 프로필 정보 조회
SELECT name, age, gender, location, profile_image_url
FROM user_profiles 
WHERE user_code = '{candidate_code}'
```
- **테이블**: `user_profiles`
- **목적**: 수락한 후보자의 프로필 정보를 요청자에게 푸시로 전송

#### **2-6. FCM 푸시 발송 및 알림 기록**
```sql
-- user_notifications 테이블에 알림 기록
INSERT INTO user_notifications (
  user_code, type, title, content, data, created_at, read
) VALUES (
  '{requester_code}', 'matching', '✨ 매칭 수락자가 있습니다!', 
  '{candidate_name}님이 매칭을 수락했습니다.', '{json_data}', NOW(), 0
)
```
- **테이블**: `user_notifications`
- **목적**: 푸시 알림 발송 기록을 DB에 저장하여 알림 이력 관리

---

## 3단계: 요청자 선택 결정

### 📡 **API**: `POST /api/v1/enhanced-matching/requester-decision`

**설명**: 요청자가 수락한 후보자들 중에서 최종 선택을 합니다.
- 수락 시 매칭 성사
- 거절 시 다음 수락자로 자동 진행
- 후보 소진 시 새로운 라운드 시작

**인증**: Bearer Token 필수

**요청 예시**:
```json
{
  "matching_id": "MATCH_20241201_143022_a1b2c3d4",
  "candidate_code": "USER0005",
  "decision": "accept"
}
```

**응답 예시**:
```json
{
  "success": true,
  "message": "후보자에 대한 수락 결정이 처리되었습니다.",
  "decision": "accept"
}
```

### 🗄️ **3단계 데이터베이스 접근 상세**

#### **3-1. 세션 데이터 조회 및 업데이트**
```redis
GET enhanced_matching_session:{matching_id}
SETEX enhanced_matching_session:{matching_id} 259200 '{updated_session}'
```
- **목적**: 현재 수락자 대기열 상태 확인 및 결정 사항 반영

#### **3-2. 매칭 성사 시 처리**
```sql
-- 양쪽 사용자에게 성공 알림 기록
INSERT INTO user_notifications (
  user_code, type, title, content, data, created_at, read
) VALUES 
  ('{requester_code}', 'matching', '🎉 매칭이 성사되었습니다!', 
   '축하합니다! 서로 매칭을 수락하여 연결되었습니다.', '{json_data}', NOW(), 0),
  ('{matched_candidate}', 'matching', '🎉 매칭이 성사되었습니다!', 
   '축하합니다! 서로 매칭을 수락하여 연결되었습니다.', '{json_data}', NOW(), 0)
```
- **테이블**: `user_notifications`
- **목적**: 매칭 성사를 양쪽 사용자에게 알림

#### **3-3. 거절 시 다음 후보 처리**
```sql
-- 거절된 후보에게 알림
INSERT INTO user_notifications (
  user_code, type, title, content, created_at, read
) VALUES (
  '{rejected_candidate}', 'matching', '💔 매칭이 취소되었습니다', 
  '매칭 요청자가 매칭을 거절했습니다.', NOW(), 0
)
```
- **목적**: 거절된 후보자에게 상황을 알려 다른 매칭 기회를 찾을 수 있도록 함

#### **3-4. 새로운 라운드 시작 시**
```redis
# 기존 제외 목록 조회
GET excluded_users:{requester_code}

# 새로운 5명 후보 선정 (1단계와 동일한 프로세스)
# ...

# 제외 목록 업데이트
SETEX excluded_users:{requester_code} 2592000 '{updated_excluded_list}'
```
- **목적**: 모든 후보가 거절되거나 미응답일 때 새로운 후보 풀에서 재선정

---

## 4단계: 세션 상태 조회

### 📡 **API**: `GET /api/v1/enhanced-matching/session/{matching_id}`

**설명**: 매칭 세션의 상세 상태를 조회합니다.
- 후보자별 응답 현황
- 수락자 대기열 상태
- 현재 라운드 정보

**인증**: Bearer Token 필수

**응답 예시**:
```json
{
  "matching_id": "MATCH_20241201_143022_a1b2c3d4",
  "status": "pending",
  "round": 1,
  "total_candidates": 5,
  "responded_count": 3,
  "accepted_count": 2,
  "current_match_candidate": "USER0005",
  "created_at": "2024-12-01T14:30:22",
  "expires_at": "2024-12-04T14:30:22",
  "candidate_responses": {
    "USER0002": {"response": "accept", "timestamp": "2024-12-01T15:20:10"},
    "USER0005": {"response": "accept", "timestamp": "2024-12-01T16:45:33"},
    "USER0007": {"response": "reject", "timestamp": "2024-12-01T17:12:45"}
  },
  "accepted_queue": [
    {"candidate_code": "USER0002", "accepted_at": "2024-12-01T15:20:10"},
    {"candidate_code": "USER0005", "accepted_at": "2024-12-01T16:45:33"}
  ]
}
```

### 🗄️ **4단계 데이터베이스 접근 상세**

#### **4-1. Redis 세션 조회**
```redis
GET enhanced_matching_session:{matching_id}
```
- **목적**: 실시간 매칭 진행 상황 및 응답 현황 조회

#### **4-2. 권한 확인**
- 세션 데이터에서 `requester_code`와 `candidate_codes` 확인
- 현재 사용자가 관련자인지 검증
- **목적**: 보안을 위해 관련 당사자만 세션 상태 조회 가능

---

## 5단계: 제외 사용자 관리

### 📡 **API**: `GET /api/v1/enhanced-matching/my-excluded-users`

**설명**: 내가 제외한 사용자 목록을 조회합니다.
- 이전 매칭에서 선정된 후보들
- 30일간 자동 제외

**인증**: Bearer Token 필수

**응답 예시**:
```json
{
  "success": true,
  "excluded_users": ["USER0001", "USER0002", "USER0003"],
  "count": 3,
  "retention_days": 30
}
```

### 🗄️ **5단계 데이터베이스 접근 상세**

#### **5-1. 제외 목록 조회**
```redis
GET excluded_users:{user_code}
```
- **목적**: 현재 사용자의 제외 목록 확인 (30일간 보관)

---

## 🔄 백그라운드 작업

### **타임아웃 체크 (5분마다 실행)**

#### **모든 활성 세션 조회**
```redis
KEYS enhanced_matching_session:*
```

#### **각 세션의 만료 시간 확인**
```python
for session_key in session_keys:
    session_data = redis.get(session_key)
    session_json = json.loads(session_data)
    expires_at = datetime.fromisoformat(session_json["expires_at"])
    
    if datetime.now() > expires_at and session_json["status"] == "pending":
        # 타임아웃 처리 실행
        handle_session_timeout(session_json)
```

#### **타임아웃 알림 발송**
```sql
INSERT INTO user_notifications (
  user_code, type, title, content, created_at, read
) VALUES (
  '{user_code}', 'matching', '⏰ 매칭 응답 시간이 만료되었습니다', 
  '72시간 내에 응답하지 않아 매칭이 취소되었습니다.', NOW(), 0
)
```

---

## 🔄 완전한 플로우 시나리오

### 시나리오 1: 정상적인 매칭 성사
1. **요청자**: `POST /enhanced-matching/start` → 5명 선정 및 푸시 발송
2. **후보자들**: `POST /enhanced-matching/respond` → 수락/거절 응답
3. **요청자**: 수락자 프로필 푸시 수신
4. **요청자**: `POST /enhanced-matching/requester-decision` → 특정 후보 수락
5. **결과**: 양쪽에게 매칭 성공 푸시, 나머지에게 취소 알림

### 시나리오 2: 거절 후 다음 후보 진행
1. **요청자**: 첫 번째 수락자를 거절
2. **시스템**: 거절된 후보에게 취소 알림
3. **시스템**: 다음 수락자의 프로필을 요청자에게 전송
4. **요청자**: 다음 후보에 대해 결정

### 시나리오 3: 새로운 라운드 시작
1. **현재 5명**: 모두 거절하거나 응답 없음
2. **시스템**: 기존 5명을 제외한 새로운 5명 선정
3. **시스템**: 새로운 후보들에게 푸시 발송 (라운드 2)
4. **반복**: 매칭이 성사되거나 더 이상 후보가 없을 때까지

---

## 📊 데이터 흐름 다이어그램

```
1. 매칭 시작
   ├── refresh_tokens (활성 사용자 조회)
   ├── user_survey_answer (설문 완료자 필터링)
   ├── Redis: excluded_users (제외 목록 조회)
   ├── user_ideal_preferences (이상형 매칭)
   ├── user_profiles (기본 정보 매칭)
   ├── user_psychological_vector (성격 매칭)
   ├── user_devices (FCM 토큰 조회)
   └── Redis: enhanced_matching_session (세션 생성)

2. 후보자 응답
   ├── Redis: enhanced_matching_session (세션 조회/업데이트)
   ├── user_decision (응답 기록)
   ├── user_profiles (프로필 조회)
   ├── user_devices (FCM 토큰 조회)
   └── user_notifications (알림 기록)

3. 요청자 결정
   ├── Redis: enhanced_matching_session (세션 업데이트)
   ├── user_notifications (결과 알림)
   └── 새 라운드 시: 1단계 프로세스 반복

4. 세션 상태 조회
   └── Redis: enhanced_matching_session (조회만)

5. 제외 목록 관리
   └── Redis: excluded_users (조회/업데이트)

백그라운드 작업
   ├── Redis: enhanced_matching_session (타임아웃 체크)
   └── user_notifications (타임아웃 알림)
```

---

## 🔧 관리자 API

### `POST /api/v1/enhanced-matching/admin/check-timeouts`
- **목적**: 타임아웃된 세션 수동 체크 및 처리
- **데이터베이스**: Redis 세션 전체 스캔 및 user_notifications 업데이트

### `DELETE /api/v1/enhanced-matching/admin/clear-excluded/{user_code}`
- **목적**: 특정 사용자의 제외 목록 초기화
- **데이터베이스**: Redis excluded_users 키 삭제

---

## ⚠️ 주의사항 및 성능 최적화

### **Redis 데이터 관리**
- 매칭 세션: 3일 TTL (자동 만료)
- 제외 사용자: 30일 TTL (메모리 효율성)
- 메모리 사용량 모니터링 필수
- Redis 클러스터링 고려 (대용량 서비스 시)

### **DB 성능 최적화**
```sql
-- 필수 인덱스
CREATE INDEX idx_refresh_tokens_user_code_active ON refresh_tokens(user_code, revoked_at, expires_at);
CREATE INDEX idx_user_survey_answer_user_code ON user_survey_answer(user_code);
CREATE INDEX idx_user_devices_user_code_active ON user_devices(user_code, is_active);
CREATE INDEX idx_user_notifications_user_code_created ON user_notifications(user_code, created_at);
```

### **동시성 처리**
- Redis 세션 업데이트 시 Race Condition 방지
- 트랜잭션 처리로 데이터 일관성 보장
- 락(Lock) 메커니즘 사용 고려

---

## 🔧 모니터링 포인트

### **성능 지표**
1. **매칭 소요 시간**: 후보 선정 쿼리 성능 (목표: <2초)
2. **Redis 응답 시간**: 세션 조회/업데이트 속도 (목표: <100ms)
3. **FCM 발송 성공률**: 푸시 알림 전달률 (목표: >95%)
4. **DB 커넥션 풀**: 동시 접속 사용자 처리 능력

### **비즈니스 지표**
1. **매칭 성공률**: 최종 성사 비율 (목표: >15%)
2. **응답률**: 3일 내 응답한 후보자 비율 (목표: >60%)
3. **라운드 평균 횟수**: 성사까지 걸리는 라운드 (목표: <3라운드)
4. **제외 사용자 증가율**: 풀 고갈 속도 추적

---

## 📊 개선 사항 요약

| 구분 | 기존 | 개선 후 |
|------|------|---------|
| **3일 만료 후 응답** | ❌ 무시됨 | ✅ 기록됨 (통계용) |
| **후보 대기열** | ❌ 없음 | ✅ 순서대로 관리 |
| **제외 사용자** | ❌ 없음 | ✅ 30일 자동 제외 |
| **요청자 선택** | ❌ 자동 매칭 | ✅ 순차적 선택 |
| **라운드 관리** | ❌ 1회성 | ✅ 다중 라운드 |
| **상태 추적** | ❌ 제한적 | ✅ 상세 상태 관리 |
| **데이터 보존** | ❌ 세션 종료 시 삭제 | ✅ 통계용 영구 보관 |

---

## 🏁 결론

이 완전한 가이드를 통해 OMC 향상된 1:1 매칭 시스템의 모든 기능을 구현하고 운영할 수 있습니다. 

### 주요 성과:
- ✅ 모든 사용자 피드백 반영
- ✅ 완전한 API 및 DB 연동
- ✅ 실시간 푸시 알림 시스템
- ✅ 확장 가능한 아키텍처
- ✅ 운영 환경 배포 준비 완료

각 API와 데이터베이스 접근 방법이 상세히 문서화되어 있어 개발자들이 쉽게 구현하고 유지보수할 수 있습니다.

---

**문서 버전**: v2.0 (Enhanced)  
**최종 업데이트**: 2024-12-01  
**작성자**: OMC 개발팀 