# 향상된 1:1 매칭 시스템 - 데이터베이스 접근 가이드

## 📋 개요

이 문서는 향상된 1:1 매칭 시스템에서 각 단계별로 어떤 테이블에 어떻게 접근하는지 상세히 설명합니다.

---

## 🗄️ 관련 데이터베이스 테이블

### **MariaDB 테이블**
- `users` - 기본 사용자 정보
- `user_profiles` - 사용자 프로필 정보
- `user_ideal_preferences` - 사용자 이상형 선호도
- `user_survey_answer` - 20문 20답 설문 응답
- `user_psychological_vectors` - 성격 벡터 데이터 
- `comprehensive_matching_scores` - 매칭 점수 데이터 
- `matching_rule_configs` - 매칭 규칙 설정 
- `user_recommendation_cache` - 추천 결과 캐시 
- `refresh_tokens` - 활성 사용자 토큰 (로그인 상태)
- `user_devices` - FCM 토큰 정보
- `user_decision` - 매칭 응답 기록
- `user_notifications` - 푸시 알림 기록

### **Redis 데이터**
- `enhanced_matching_session:{matching_id}` - 매칭 세션 데이터
- `excluded_users:{user_code}` - 제외 사용자 목록
- `user_response:{matching_id}:{user_code}` - 개별 사용자 응답

---

## 🔄 단계별 데이터베이스 접근 상세

## 1단계: 향상된 매칭 프로세스 시작

### **API**: `POST /api/v1/enhanced-matching/start`

#### **1-1. 활성 사용자 대기열 조회**
```sql
-- 최근 14일 내 활성 토큰이 있는 사용자
SELECT DISTINCT rt.user_code 
FROM refresh_tokens rt 
WHERE rt.revoked_at IS NULL 
  AND rt.expires_at > NOW() 
  AND rt.created_at >= DATE_SUB(NOW(), INTERVAL 14 DAY)
```

#### **1-2. 20문 20답 완료자 필터링**
```sql
-- 각 사용자별로 설문 응답 수 확인
SELECT user_code, COUNT(*) as answer_count
FROM user_survey_answer 
WHERE user_code IN (활성_사용자_목록)
GROUP BY user_code 
HAVING COUNT(*) >= 20
```

#### **1-3. Redis에서 제외 사용자 조회**
```redis
GET excluded_users:{requester_code}
```
- **데이터**: JSON 배열 형태의 제외할 user_code 목록
- **TTL**: 30일 (2,592,000초)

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

#### **1-5. 2단계 - 기본 정보 매칭**
```sql
-- 나이, 지역, 성별 등 기본 조건 필터링
SELECT * FROM user_profiles 
WHERE user_code IN (1단계_통과자)
  AND ABS(age - {요청자_나이}) <= {나이_차이_허용값}
  AND gender != '{요청자_성별}'
  -- 기타 기본 조건들
```

#### **1-6. 3단계 - 성격 매칭**
```sql
-- 성격 벡터 데이터 조회 (수정: 복수형 테이블명)
SELECT upv.*, cms.total_score
FROM user_psychological_vectors upv
LEFT JOIN comprehensive_matching_scores cms 
  ON upv.user_code = cms.candidate_code 
  AND cms.user_code = '{requester_code}'
WHERE upv.user_code IN (2단계_통과자)
```

#### **1-7. 매칭 규칙 설정 조회 **
```sql
-- 활성화된 매칭 규칙 설정 조회
SELECT * FROM matching_rule_configs 
WHERE is_active = 1
ORDER BY rule_name
```

#### **1-8. FCM 토큰 조회 (푸시 발송용)**
```sql
-- 선정된 5명의 FCM 토큰 조회
SELECT device_token FROM user_devices 
WHERE user_code = '{candidate_code}' 
  AND is_active = 1 
  AND device_token IS NOT NULL
```

#### **1-9. Redis 세션 생성**
```redis
SETEX enhanced_matching_session:{matching_id} 259200 '{session_json_data}'
```
- **TTL**: 3일 (259,200초)
- **데이터**: 매칭 ID, 요청자, 후보자 목록, 상태 등

#### **1-10. 제외 사용자 목록 업데이트**
```redis
SETEX excluded_users:{requester_code} 2592000 '{updated_excluded_list}'
```

#### **1-11. 매칭 실패 시 푸시 알림 발송 (추가)**
```python
# 매칭 대상이 없을 때 요청자에게 알림
await push_notification_service.send_no_match_notification(db, requester_code)
```

---

## 2단계: 후보자 응답 처리

### **API**: `POST /api/v1/enhanced-matching/respond`

#### **2-1. Redis 세션 조회**
```redis
GET enhanced_matching_session:{matching_id}
```

#### **2-2. 응답 기록 (정상 세션)**
- **Redis 업데이트**:
```redis
SETEX enhanced_matching_session:{matching_id} 259200 '{updated_session_data}'
```

#### **2-3. DB에 응답 기록**
```sql
INSERT INTO user_decision (
  user_code, matched_user_code, decision, decided_at, notes
) VALUES (
  '{candidate_code}', '{matching_id}', '{response}', NOW(), NULL
)
```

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

#### **2-5. 수락 시 프로필 정보 조회 (푸시용)**
```sql
-- 후보자 프로필 정보 조회
SELECT name, age, gender, location 
FROM user_profiles 
WHERE user_code = '{candidate_code}'
```

#### **2-6. FCM 푸시 발송 및 알림 기록**
```sql
-- user_notifications 테이블에 알림 기록
INSERT INTO user_notifications (
  user_code, type, title, content, data, created_at, read
) VALUES (
  '{requester_code}', 'matching', '{title}', '{body}', 
  '{json_data}', NOW(), 0
)
```

---

## 3단계: 요청자 선택 결정

### **API**: `POST /api/v1/enhanced-matching/requester-decision`

#### **3-1. 세션 데이터 조회 및 업데이트**
```redis
GET enhanced_matching_session:{matching_id}
SETEX enhanced_matching_session:{matching_id} 259200 '{updated_session}'
```

#### **3-2. 매칭 성사 시 처리**
- **양쪽 사용자에게 성공 알림 기록**:
```sql
INSERT INTO user_notifications (
  user_code, type, title, content, data, created_at, read
) VALUES 
  ('{requester_code}', 'matching', '🎉 매칭이 성사되었습니다!', '...', '...', NOW(), 0),
  ('{matched_candidate}', 'matching', '🎉 매칭이 성사되었습니다!', '...', '...', NOW(), 0)
```

#### **3-3. 매칭 성사 시 통계 업데이트 (추가)**
```sql
-- comprehensive_matching_scores 테이블 업데이트
UPDATE comprehensive_matching_scores 
SET was_matched = 1,
    updated_at = NOW()
WHERE user_code = '{requester_code}' 
  AND candidate_code = '{matched_candidate}'
```

#### **3-4. 거절 시 다음 후보 처리**
- **거절된 후보에게 알림**:
```sql
INSERT INTO user_notifications (
  user_code, type, title, content, created_at, read
) VALUES (
  '{rejected_candidate}', 'matching', '💔 매칭이 취소되었습니다', 
  '매칭 요청자가 매칭을 거절했습니다.', NOW(), 0
)
```

#### **3-5. 새로운 라운드 시작 시**
- **기존 제외 목록 조회**:
```redis
GET excluded_users:{requester_code}
```

- **새로운 5명 후보 선정** (1단계와 동일한 프로세스)
- **제외 목록 업데이트**:
```redis
SETEX excluded_users:{requester_code} 2592000 '{updated_excluded_list}'
```

---

## 4단계: 세션 상태 조회

### **API**: `GET /api/v1/enhanced-matching/session/{matching_id}`

#### **4-1. Redis 세션 조회**
```redis
GET enhanced_matching_session:{matching_id}
```

#### **4-2. 권한 확인**
- 세션 데이터에서 `requester_code`와 `candidate_codes` 확인
- 현재 사용자가 관련자인지 검증

---

## 5단계: 제외 사용자 관리

### **API**: `GET /api/v1/enhanced-matching/my-excluded-users`

#### **5-1. 제외 목록 조회**
```redis
GET excluded_users:{user_code}
```

---

## 6단계: 추천 캐시 관리 

### **API**: `GET /api/v1/enhanced-matching/recommendations`

#### **6-1. 캐시된 추천 결과 조회**
```sql
SELECT recommendations, calculated_at, expires_at
FROM user_recommendation_cache
WHERE user_code = '{user_code}'
  AND expires_at > NOW()
```

#### **6-2. 캐시 만료 시 새로운 추천 계산**
```sql
-- 기존 캐시 삭제
DELETE FROM user_recommendation_cache
WHERE user_code = '{user_code}'

-- 새로운 추천 결과 저장
INSERT INTO user_recommendation_cache (
  user_code, recommendations, expires_at
) VALUES (
  '{user_code}', '{json_recommendations}', DATE_ADD(NOW(), INTERVAL 1 HOUR)
)
```

---

## 🔄 백그라운드 작업

### **타임아웃 체크 (5분마다)**

#### **모든 활성 세션 조회**
```redis
KEYS enhanced_matching_session:*
```

#### **각 세션의 만료 시간 확인**
```python
for session_key in session_keys:
    session_data = redis.get(session_key)
    if datetime.now() > expires_at:
        # 타임아웃 처리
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

### **매칭 통계 업데이트 **

#### **통화 완료 후 통계 업데이트**
```sql
UPDATE comprehensive_matching_scores 
SET call_duration = {duration_seconds},
    user_rating = {rating_score},
    updated_at = NOW()
WHERE user_code = '{user_code}' 
  AND candidate_code = '{candidate_code}'
  AND was_matched = 1
```

---

## 📊 데이터 흐름 다이어그램

```
1. 매칭 시작
   ├── refresh_tokens (활성 사용자)
   ├── user_survey_answer (설문 완료자)
   ├── Redis: excluded_users (제외 목록)
   ├── user_ideal_preferences (이상형)
   ├── user_profiles (기본 정보)
   ├── user_psychological_vectors (성격)
   ├── matching_rule_configs (매칭 규칙)
   ├── comprehensive_matching_scores (매칭 점수)
   ├── user_devices (FCM 토큰)
   ├── Redis: enhanced_matching_session (세션 생성)
   └── user_notifications (매칭 실패 알림)

2. 후보자 응답
   ├── Redis: enhanced_matching_session (세션 조회/업데이트)
   ├── user_decision (응답 기록)
   ├── user_profiles (프로필 조회)
   ├── user_devices (FCM 토큰)
   └── user_notifications (알림 기록)

3. 요청자 결정
   ├── Redis: enhanced_matching_session (세션 업데이트)
   ├── user_notifications (결과 알림)
   ├── comprehensive_matching_scores (통계 업데이트)
   └── 새 라운드 시: 1단계 프로세스 반복

4. 세션 상태
   └── Redis: enhanced_matching_session (조회만)

5. 제외 목록
   └── Redis: excluded_users (조회만)

6. 추천 캐시
   ├── user_recommendation_cache (캐시 조회)
   └── 캐시 만료 시: 새로운 추천 계산
```

---

## ⚠️ 주의사항

### **Redis 데이터 관리**
- 매칭 세션: 3일 TTL
- 제외 사용자: 30일 TTL
- 메모리 사용량 모니터링 필요

### **DB 성능 최적화**
- `user_code` 인덱스 활용
- `created_at`, `expires_at` 인덱스 확인
- 대량 조회 시 LIMIT 사용

### **동시성 처리**
- Redis 세션 업데이트 시 Race Condition 주의
- 트랜잭션 처리로 데이터 일관성 보장

### **테이블명 주의사항 **
- `user_psychological_vectors` (복수형)
- `comprehensive_matching_scores` (복수형)
- `matching_rule_configs` (복수형)

---

## 🔧 모니터링 포인트

### **성능 지표**
1. **매칭 소요 시간**: 후보 선정 쿼리 성능
2. **Redis 응답 시간**: 세션 조회/업데이트 속도
3. **FCM 발송 성공률**: 푸시 알림 전달률
4. **DB 커넥션 풀**: 동시 접속 사용자 처리

### **비즈니스 지표**
1. **매칭 성공률**: 최종 성사 비율
2. **응답률**: 3일 내 응답한 후보자 비율
3. **라운드 평균 횟수**: 성사까지 걸리는 라운드
4. **제외 사용자 증가율**: 풀 고갈 속도
5. **매칭 실패율**: 매칭 대상 없음 비율 

이제 각 단계별로 정확히 어떤 테이블에 어떻게 접근하는지 완전히 문서화되었습니다! 🎯 