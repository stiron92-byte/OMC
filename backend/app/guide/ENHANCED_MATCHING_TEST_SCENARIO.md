# Enhanced Matching 테스트 시나리오 가이드

## 📋 개요

이 문서는 Enhanced Matching 시스템의 전체 테스트 시나리오를 단계별로 설명합니다.

---

## 🎯 테스트 계정 정보

### **요청자 (Requester)**
- **user_code**: `U2500011`
- **user_id**: `zxcv11`
- **password**: `qwerqwer4!`
- **이름**: 장원영

### **후보자 (Candidates)**
- **U2500012**: 서울, 대학 4년 졸업
- **U2500015**: 서울, 대학 4년 졸업
- **U2500020**: 서울, 고등학교 (매칭 조건 불만족)
- **U2500022**: 서울, 대학원 (매칭 조건 불만족)

---

## 🧪 테스트 시나리오

### **1단계: Enhanced Matching 시작**

#### **1-1. 로그인 및 토큰 발급**
```bash
curl -X POST "https://omc249k.com/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"user_id": "zxcv11", "password": "qwerqwer4!"}'
```

**응답 예시**:
```json
{
  "user_code": "U2500011",
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "d3e19181-aaeb-47f7-92f3-a53bc3f39067",
  "token_type": "bearer"
}
```

#### **1-2. Enhanced Matching 시작**
```bash
curl -X POST "https://omc249k.com/api/v1/enhanced-matching/start" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {access_token}" \
  -d '{}'
```

**응답 예시**:
```json
{
  "success": true,
  "matching_id": "MATCH_20250820_141413_492501b8",
  "candidates_count": 2,
  "message": "매칭 요청이 성공적으로 시작되었습니다.",
  "expires_in_hours": 72
}
```

**매칭 조건**:
- **1순위**: `location_types` = `11` (서울)
- **2순위**: `education_levels` = `08` (대학 4년 졸업)
- **매칭된 후보자**: U2500012, U2500015

---

### **2단계: 매칭 세션 상태 확인**

#### **2-1. 세션 상태 조회**
```bash
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/session/{matching_id}" \
  -H "Authorization: Bearer {access_token}"
```

**응답 예시**:
```json
{
  "matching_id": "MATCH_20250820_141413_492501b8",
  "status": "pending",
  "round": 1,
  "total_candidates": 2,
  "responded_count": 0,
  "accepted_count": 0,
  "current_match_candidate": null,
  "created_at": "2025-08-20T14:14:13.627143",
  "expires_at": "2025-08-23T14:14:13.627161",
  "candidate_responses": {},
  "accepted_queue": []
}
```

---

### **3단계: 후보자 응답 시뮬레이션**

#### **3-1. 후보자 1 응답 (수락)**
```bash
curl -X POST "https://omc249k.com/api/v1/enhanced-matching/respond" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {candidate1_token}" \
  -d '{
    "matching_id": "MATCH_20250820_141413_492501b8",
    "response": "accept"
  }'
```

#### **3-2. 후보자 2 응답 (거절)**
```bash
curl -X POST "https://omc249k.com/api/v1/enhanced-matching/respond" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {candidate2_token}" \
  -d '{
    "matching_id": "MATCH_20250820_141413_492501b8",
    "response": "reject"
  }'
```

---

### **4단계: 요청자 결정**

#### **4-1. 요청자 결정 (수락)**
```bash
curl -X POST "https://omc249k.com/api/v1/enhanced-matching/requester-decision" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {requester_token}" \
  -d '{
    "matching_id": "MATCH_20250820_141413_492501b8",
    "decision": "accept",
    "selected_candidate": "U2500012"
  }'
```

**응답 예시**:
```json
{
  "success": true,
  "message": "매칭이 성사되었습니다!",
  "matched_user": "U2500012",
  "matching_id": "MATCH_20250820_141413_492501b8"
}
```

---

### **5단계: 테스트 API 검증**

#### **5-1. user_code로 matching_id 조회**
```bash
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/test/get-matching-id/U2500011" \
  -H "Authorization: Bearer {access_token}"
```

**응답 예시**:
```json
{
  "success": true,
  "matching_id": "MATCH_20250820_141413_492501b8",
  "session_info": {
    "matching_id": "MATCH_20250820_141413_492501b8",
    "created_at": "2025-08-20T14:14:13.627143",
    "expires_at": "2025-08-23T14:14:13.627161",
    "status": "pending",
    "role": "requester"
  },
  "total_active_sessions": 1,
  "user_code": "U2500011"
}
```

#### **5-2. 제외 사용자 목록 조회**
```bash
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/my-excluded-users" \
  -H "Authorization: Bearer {access_token}"
```

**응답 예시**:
```json
{
  "success": true,
  "excluded_users": ["U2500012", "U2500015"],
  "count": 2,
  "retention_days": 30
}
```

---

### **6단계: 매칭 데이터 초기화**

#### **6-1. 매칭 데이터 완전 초기화**
```bash
curl -X POST "https://omc249k.com/api/v1/enhanced-matching/test/reset-matching-data/U2500011" \
  -H "Authorization: Bearer {access_token}"
```

**응답 예시**:
```json
{
  "success": true,
  "message": "사용자 U2500011의 매칭 데이터가 완전히 초기화되었습니다.",
  "deleted_data": {
    "redis_sessions": 1,
    "redis_excluded_list": true,
    "redis_responses": 0,
    "db_decisions": 0
  },
  "user_code": "U2500011"
}
```

#### **6-2. 초기화 확인**
```bash
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/test/get-matching-id/U2500011" \
  -H "Authorization: Bearer {access_token}"
```

**응답 예시**:
```json
{
  "success": false,
  "message": "사용자 U2500011의 활성 매칭 세션을 찾을 수 없습니다.",
  "user_code": "U2500011"
}
```

---

## 🔧 필수 데이터 설정

### **사용자 이상형 선호도**
```sql
-- 장원영의 이상형 선호도
INSERT INTO user_ideal_preferences (user_code, priority_order, field_code, desired_code, desired_value) 
VALUES 
  ('U2500011', 1, 'location_types', '11', NULL),
  ('U2500011', 2, 'education_levels', '08', NULL);
```

### **후보자 프로필 정보**
```sql
-- 후보자들의 프로필 정보
UPDATE user_profiles 
SET location = '11', education = '08' 
WHERE user_code IN ('U2500012', 'U2500015');
```

### **심리 벡터 데이터**
```sql
-- 장원영의 심리 벡터
INSERT INTO user_psychological_vectors (user_code, similarity_vector, complementarity_vector, balance_vector, lifestyle_vector, full_vector) 
VALUES ('U2500011', '[0.8,0.7,0.9,0.8,0.2]', '[0.7,0.6,0.8,0.7,0.3]', '[0.9,0.8,0.7,0.8,0.1]', '[0.8,0.7,0.9,0.8,0.2]', '[0.8,0.7,0.9,0.8,0.2]');

-- 후보자들의 심리 벡터
INSERT INTO user_psychological_vectors (user_code, similarity_vector, complementarity_vector, balance_vector, lifestyle_vector, full_vector) 
VALUES 
  ('U2500012', '[0.7,0.8,0.6,0.9,0.3]', '[0.6,0.7,0.8,0.5,0.4]', '[0.8,0.9,0.7,0.6,0.2]', '[0.7,0.8,0.6,0.9,0.3]', '[0.7,0.8,0.6,0.9,0.3]'),
  ('U2500015', '[0.8,0.7,0.9,0.8,0.2]', '[0.7,0.6,0.8,0.7,0.3]', '[0.9,0.8,0.7,0.8,0.1]', '[0.8,0.7,0.9,0.8,0.2]', '[0.8,0.7,0.9,0.8,0.2]');
```

---

## 📊 매칭 로직 단계별 설명

### **1단계: 우선순위 매칭**
- **조건**: 사용자의 1순위, 2순위 이상형 선호도
- **필터링**: 대기열 내에서 조건 만족하는 후보자 선정
- **결과**: U2500012, U2500015 (2명)

### **2단계: 기본 정보 매칭**
- **조건**: 나이, 성별, 지역 등 기본 조건
- **필터링**: 1단계 통과자 중에서 추가 필터링
- **결과**: U2500012, U2500015 (2명)

### **3단계: 성격 매칭**
- **조건**: 심리 벡터 데이터 기반 점수 계산
- **필터링**: 2단계 통과자 중에서 심리 점수 기준 필터링
- **결과**: U2500012, U2500015 (2명)

---

## ⚠️ 주의사항

### **토큰 관리**
- Access Token은 24시간 후 만료
- 만료 시 재로그인 필요
- 모든 API 호출 시 Authorization 헤더 필수

### **매칭 조건**
- 1순위와 2순위 조건을 모두 만족해야 함
- 심리 벡터 데이터가 없으면 3단계에서 실패
- 제외 사용자 목록은 30일간 유지

### **세션 관리**
- 매칭 세션은 72시간 후 자동 만료
- 만료된 세션은 응답 불가
- 초기화 시 모든 관련 데이터 삭제

---

## 🔍 문제 해결

### **매칭 실패 시 확인사항**
1. **1단계 실패**: 이상형 선호도 설정 확인
2. **2단계 실패**: 기본 프로필 정보 확인
3. **3단계 실패**: 심리 벡터 데이터 확인

### **데이터베이스 확인 명령어**
```sql
-- 사용자 이상형 선호도 확인
SELECT * FROM user_ideal_preferences WHERE user_code = 'U2500011';

-- 후보자 프로필 확인
SELECT * FROM user_profiles WHERE user_code IN ('U2500012', 'U2500015');

-- 심리 벡터 데이터 확인
SELECT * FROM user_psychological_vectors WHERE user_code IN ('U2500011', 'U2500012', 'U2500015');
```

---

## 📝 테스트 체크리스트

- [ ] 로그인 성공
- [ ] Enhanced Matching 시작 성공
- [ ] 매칭 세션 생성 확인
- [ ] 후보자 응답 시뮬레이션
- [ ] 요청자 결정 처리
- [ ] 매칭 성사 확인
- [ ] 테스트 API 동작 확인
- [ ] 매칭 데이터 초기화
- [ ] 초기화 완료 확인

---

이 가이드를 따라하면 Enhanced Matching 시스템의 전체 플로우를 테스트할 수 있습니다! 🎯
