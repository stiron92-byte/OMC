# 🎯 1:1 매칭 시스템 가이드 (Psychological 매칭 통합)

## 📋 개요

1:1 매칭 시스템은 다음과 같은 3단계 순서로 매칭을 진행합니다:

1. **1단계: 우선순위 항목 매칭** - 회원가입 시 선택한 2가지 우선순위 항목
2. **2단계: 기본 정보 매칭** - 나이, 지역 등 기본 조건
3. **3단계: 심리학적 매칭** - 20문 20답 설문 기반 4가지 매칭 규칙

---

## 🏗️ 시스템 구조 및 데이터 흐름

### 📊 접근하는 테이블 목록

#### **핵심 테이블**
- `users` - 사용자 기본 정보 (성별, 나이 등)
- `user_profiles` - 사용자 프로필 정보 (지역, 종교, 직업 등)
- `user_ideal_preferences` - 사용자 우선순위 항목 (1순위, 2순위)
- `user_survey_answers` - 20문 20답 설문 답변
- `user_psychological_vectors` - 심리학적 20차원 벡터
- `comprehensive_matching_scores` - 종합 매칭 점수 저장

#### **마스터 테이블**
- `religion_types` - 종교 타입
- `drinking_types` - 음주 타입
- `smoking_types` - 흡연 타입
- `marital_status_types` - 혼인 상태
- `children_status_types` - 자녀 상태
- `education_levels` - 학력 레벨
- `income_levels` - 소득 레벨
- `job_categories` - 직업 카테고리
- `location_types` - 지역 타입

---

## 🔄 단계별 상세 로직

### **1단계: 우선순위 항목 매칭**

#### **접근 테이블**
- `user_ideal_preferences` (읽기)
- `user_profiles` (읽기)

#### **세부 동작 과정**

**1.1 사용자 우선순위 항목 조회**
```sql
SELECT * FROM user_ideal_preferences 
WHERE user_code = 'ABC12345' 
ORDER BY priority_order;
```
- **동작**: 사용자가 회원가입 시 선택한 1순위, 2순위 항목 조회
- **결과**: `field_code` (항목 키), `desired_code` (선택한 값), `priority_order` (우선순위)

**1.2 1순위 항목 매칭 (교집합)**
```sql
SELECT user_code FROM user_profiles 
WHERE {field_code} = '{desired_code}';
```
- **동작**: 1순위 항목이 정확히 일치하는 후보자들 찾기
- **로직**: 교집합 연산 (AND 조건)
- **예시**: 종교가 "불교"인 사용자들만 필터링

**1.3 2순위 항목 매칭 (합집합)**
```sql
SELECT user_code FROM user_profiles 
WHERE {field_code} = '{desired_code}';
```
- **동작**: 2순위 항목이 일치하는 후보자들 추가
- **로직**: 합집합 연산 (OR 조건)
- **예시**: 직업이 "공무원"인 사용자들 추가

**1.4 최종 후보자 목록 생성**
- **동작**: 1순위 교집합 + 2순위 합집합
- **결과**: 우선순위 기준으로 필터링된 후보자 코드 리스트

---

### **2단계: 기본 정보 매칭**

#### **접근 테이블**
- `users` (읽기)
- `user_profiles` (읽기)

#### **세부 동작 과정**

**2.1 사용자 기본 정보 조회**
```sql
SELECT * FROM users WHERE user_code = 'ABC12345';
SELECT * FROM user_profiles WHERE user_code = 'ABC12345';
```
- **동작**: 사용자의 성별, 생년월일, 지역 정보 조회
- **결과**: 성별, 나이, 지역 등 기본 정보

**2.2 성별 필터링**
```python
if user.gender == candidate.gender:
    continue  # 같은 성별이면 제외
```
- **동작**: 상대 성별만 매칭 대상으로 선정
- **로직**: 사용자와 후보자의 성별이 다르면 통과

**2.3 나이 필터링**
```python
user_age = calculate_age(user.birthdate)
candidate_age = calculate_age(candidate.birthdate)
if abs(user_age - candidate_age) > 7:
    continue  # ±7살 범위 초과시 제외
```
- **동작**: 나이 차이가 ±7살 이내인 후보자만 선정
- **로직**: 절대값 차이 계산 후 범위 체크

**2.4 지역 호환성 확인**
```python
def _is_location_compatible(user_location, candidate_location):
    if user_location.startswith('서울'):
        return candidate_location.startswith('서울')
    return True  # 다른 지역은 근처 도시 허용
```
- **동작**: 지역 호환성 검사
- **로직**: 
  - 서울 사용자: 서울 후보자만 매칭
  - 다른 지역: 근처 도시 허용 (현재는 모두 허용)

**2.5 최종 후보자 목록 생성**
- **동작**: 1단계 후보자 중 기본 정보 조건 통과한 후보자만 선정
- **결과**: 기본 정보 기준으로 필터링된 후보자 코드 리스트

---

### **3단계: 심리학적 매칭**

#### **접근 테이블**
- `user_psychological_vectors` (읽기)
- `comprehensive_matching_scores` (읽기/쓰기)

#### **세부 동작 과정**

**3.1 사용자 심리 벡터 조회**
```sql
SELECT * FROM user_psychological_vectors 
WHERE user_code = 'ABC12345';
```
- **동작**: 사용자의 20차원 심리 벡터 조회
- **결과**: 
  - `similarity_vector` (질문 1-6, 유사성)
  - `complementarity_vector` (질문 7-10, 상보성)
  - `balance_vector` (질문 11-14, 중간선호)
  - `lifestyle_vector` (질문 15-20, 라이프스타일)

**3.2 후보자 심리 벡터 조회**
```sql
SELECT * FROM user_psychological_vectors 
WHERE user_code IN ('candidate1', 'candidate2', ...);
```
- **동작**: 2단계 통과한 후보자들의 심리 벡터 일괄 조회
- **결과**: 각 후보자별 20차원 심리 벡터

**3.3 4가지 매칭 규칙별 점수 계산**

**3.3.1 유사성 점수 (Similarity)**
```python
def _calculate_cosine_similarity(vector_a, vector_b):
    # 코사인 유사도 계산
    dot_product = np.dot(a, b)
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    return dot_product / (norm_a * norm_b)
```
- **대상**: 질문 1-6 (유사성 카테고리)
- **알고리즘**: 코사인 유사도
- **의미**: 벡터가 비슷할수록 높은 점수

**3.3.2 상보성 점수 (Complementarity)**
```python
def _calculate_complementarity_score(vector_a, vector_b):
    # 절대값 차이 계산
    diff = np.abs(a - b)
    # 차이가 클수록 높은 상보성
    complementarity = np.mean(diff) / 2.0
    return min(complementarity, 1.0)
```
- **대상**: 질문 7-10 (상보성 카테고리)
- **알고리즘**: 절대값 차이 기반
- **의미**: 벡터가 다를수록 높은 점수 (보완 관계)

**3.3.3 중간선호 점수 (Balance)**
```python
def _calculate_balance_score(vector_a, vector_b):
    # 두 벡터의 합계 계산
    sum_a = sum(vector_a)
    sum_b = sum(vector_b)
    target_sum = 10.0
    tolerance = 2.0
    
    # 가우시안 함수로 점수 계산
    sigma = tolerance / 3
    score_a = np.exp(-((sum_a - target_sum) ** 2) / (2 * sigma ** 2))
    score_b = np.exp(-((sum_b - target_sum) ** 2) / (2 * sigma ** 2))
    return (score_a + score_b) / 2
```
- **대상**: 질문 11-14 (중간선호 카테고리)
- **알고리즘**: 가우시안 함수 기반
- **의미**: 극단적이지 않은 중간값 선호

**3.3.4 라이프스타일 점수 (Lifestyle)**
```python
def _calculate_lifestyle_score(vector_a, vector_b):
    # 유클리드 거리 계산
    distance = np.linalg.norm(a - b)
    # 역함수로 변환 (거리가 작을수록 높은 점수)
    max_distance = np.sqrt(len(a) * 4)
    score = 1.0 / (1.0 + distance / max_distance)
    return score
```
- **대상**: 질문 15-20 (라이프스타일 카테고리)
- **알고리즘**: 역함수 기반
- **의미**: 일상생활 패턴이 비슷할수록 높은 점수

**3.4 가중치 적용 및 종합 점수 계산**
```python
weights = {
    'similarity': 0.4,      # 유사성 40%
    'complementarity': 0.3, # 상보성 30%
    'balance': 0.2,         # 중간선호 20%
    'lifestyle': 0.1        # 라이프스타일 10%
}

psychological_score = (
    similarity_score * weights['similarity'] +
    complementarity_score * weights['complementarity'] +
    balance_score * weights['balance'] +
    lifestyle_score * weights['lifestyle']
)
```

**3.5 우선순위 보너스 점수 계산**
```python
def _calculate_priority_bonus(user_code, candidate_code):
    # 사용자 우선순위 항목 조회
    user_preferences = get_user_preferences(user_code)
    # 후보자 프로필 정보 조회
    candidate_profile = get_candidate_profile(candidate_code)
    
    bonus_score = 0.0
    for preference in user_preferences:
        if candidate_profile[preference.field_code] == preference.desired_code:
            if preference.priority_order == 1:
                bonus_score += 0.2  # 1순위 보너스
            else:
                bonus_score += 0.1  # 2순위 보너스
    
    return min(bonus_score, 0.3)  # 최대 0.3점
```

**3.6 최종 점수 계산**
```python
total_score = (psychological_score * 0.7) + (priority_bonus * 0.3)
```
- **심리학적 점수**: 70%
- **우선순위 보너스**: 30%

**3.7 종합 매칭 점수 DB 저장**
```sql
INSERT INTO comprehensive_matching_scores (
    user_code, candidate_code, similarity_score, 
    complementarity_score, balance_score, lifestyle_score, 
    total_score, created_at
) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
```
- **동작**: 계산된 점수를 DB에 저장
- **목적**: 매칭 이력 관리 및 분석

**3.8 최종 결과 정렬 및 반환**
- **동작**: 점수순 내림차순 정렬
- **결과**: 상위 N명의 매칭 후보자 반환

---

## 🚀 API 사용법

### 1. 1:1 매칭 요청

```http
POST /api/v1/oneonone-matching/find-matches
Content-Type: application/json

{
  "user_code": "ABC12345",
  "max_candidates": 10,
  "min_score": 0.3
}
```

**응답 예시:**
```json
{
  "user_code": "ABC12345",
  "candidates": [
    {
      "candidate_code": "XYZ78901",
      "total_score": 0.85,
      "psychological_score": 0.75,
      "priority_bonus": 0.2,
      "psychological_breakdown": {
        "similarity_score": 0.8,
        "complementarity_score": 0.7,
        "balance_score": 0.9,
        "lifestyle_score": 0.6
      }
    }
  ],
  "total_count": 1
}
```

### 2. 매칭 통계 조회

```http
GET /api/v1/oneonone-matching/statistics
```

**응답 예시:**
```json
{
  "total_answers": 150,
  "unique_users": 45,
  "average_answers_per_user": 3.33
}
```

---

## 📊 점수 계산 방식

### 1. 우선순위 보너스 점수
- **1순위 일치**: +0.2점
- **2순위 일치**: +0.1점
- **최대 보너스**: 0.3점

### 2. 심리학적 매칭 점수 (4가지 규칙)
- **유사성 (40%)**: 코사인 유사도
- **상보성 (30%)**: 절대값 차이 기반
- **중간선호 (20%)**: 가우시안 함수 기반
- **라이프스타일 (10%)**: 역함수 기반

### 3. 최종 점수
- **공식**: `total_score = (psychological_score * 0.7) + (priority_bonus * 0.3)`
- **기준**: `min_score` 이상인 후보만 반환

---

## 🔧 설정 및 커스터마이징

### 1. 나이 범위 조정
```python
# oneonone_matching_service.py의 _stage2_basic_info_matching 메서드에서
if abs(user_age - candidate_age) > 7:  # 현재 ±7살
    continue
```

### 2. 지역 호환성 로직 수정
```python
# _is_location_compatible 메서드에서 지역 매핑 로직 수정
def _is_location_compatible(self, user_location: str, candidate_location: str) -> bool:
    # 현재는 서울만 특별 처리, 다른 지역은 모두 허용
    # 실제 서비스에서는 더 정교한 지역 매핑 필요
```

### 3. 심리학적 매칭 가중치 조정
```python
# _calculate_psychological_compatibility 메서드에서
weights = {
    'similarity': 0.4,      # 유사성 40%
    'complementarity': 0.3, # 상보성 30%
    'balance': 0.2,         # 중간선호 20%
    'lifestyle': 0.1        # 라이프스타일 10%
}
```

### 4. 최종 점수 비율 조정
```python
# _stage3_personality_matching 메서드에서
total_score = (psychological_score * 0.7) + (priority_bonus * 0.3)
# 심리학적 점수 70%, 우선순위 보너스 30%
```

---

## 📈 성능 최적화

### 1. 데이터베이스 최적화
- **인덱스 활용**: `user_code`, `category_id`, `question_id` 등
- **배치 처리**: 후보자 조회 시 IN 절 사용
- **쿼리 최적화**: 필요한 컬럼만 SELECT

### 2. 캐싱 전략
- **심리 벡터 캐싱**: Redis 활용
- **매칭 결과 캐싱**: 1시간 TTL
- **우선순위 항목 캐싱**: 사용자별 캐시

### 3. 확장성 고려사항
- **대용량 데이터 처리**: 페이지네이션, 배치 처리
- **실시간 매칭**: 비동기 처리
- **A/B 테스트 지원**: 가중치 동적 조정

---

## 🚨 주의사항

### 1. 필수 데이터 확인
- **사용자 우선순위 항목**: `user_ideal_preferences`
- **사용자 프로필 정보**: `user_profiles`
- **심리 벡터**: `user_psychological_vectors`
- **설문 답변**: `user_survey_answers`

### 2. 에러 처리
- **데이터 부족**: 적절한 에러 메시지 반환
- **매칭 결과 없음**: 빈 배열 반환
- **로깅**: 디버깅을 위한 상세 로그

### 3. 보안 고려사항
- **사용자 인증**: JWT 토큰 검증
- **권한 확인**: 본인 데이터만 접근 가능
- **API 호출 제한**: Rate Limiting 적용

---

## 🔄 통합 방법

### 1. 기존 시스템과의 연동
```python
# 기존 매칭 서비스에서 1:1 매칭 호출
from app.services.oneonone_matching_service import OneOnOneMatchingService

matching_service = OneOnOneMatchingService(db)
matches = matching_service.find_matches(user_code, limit=10, min_score=0.3)
```

### 2. 프론트엔드 연동
```javascript
// 매칭 요청
const response = await fetch('/api/v1/oneonone-matching/find-matches', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    user_code: 'ABC12345',
    max_candidates: 10,
    min_score: 0.3
  })
});

const result = await response.json();
```

---

## 📝 로그 및 모니터링

### 1. 로그 레벨
- **INFO**: 매칭 요청, 결과 요약
- **WARNING**: 데이터 부족, 매칭 결과 없음
- **ERROR**: 시스템 오류, 데이터베이스 오류

### 2. 모니터링 지표
- **매칭 요청 수**: API 호출 횟수
- **매칭 성공률**: 결과 반환 비율
- **평균 매칭 점수**: 종합 점수 평균
- **응답 시간**: API 응답 속도

### 3. 알림 설정
- **매칭 성공률 저하**: 50% 미만 시 알림
- **시스템 오류**: 5xx 에러 발생 시 알림
- **성능 지표 임계값**: 응답 시간 5초 초과 시 알림

---

## 🔍 디버깅 가이드

### 1. 단계별 디버깅
```python
# 1단계 디버깅
stage1_candidates = self._stage1_priority_matching(user_code)
logger.info(f"1단계 후보자 수: {len(stage1_candidates)}")

# 2단계 디버깅
stage2_candidates = self._stage2_basic_info_matching(user_code, stage1_candidates)
logger.info(f"2단계 후보자 수: {len(stage2_candidates)}")

# 3단계 디버깅
stage3_candidates = self._stage3_personality_matching(user_code, stage2_candidates, limit, min_score)
logger.info(f"3단계 후보자 수: {len(stage3_candidates)}")
```

### 2. 점수 계산 디버깅
```python
# 심리학적 점수 세부 분석
logger.info(f"유사성 점수: {similarity_score}")
logger.info(f"상보성 점수: {complementarity_score}")
logger.info(f"중간선호 점수: {balance_score}")
logger.info(f"라이프스타일 점수: {lifestyle_score}")
logger.info(f"우선순위 보너스: {priority_bonus}")
logger.info(f"최종 점수: {total_score}")
```

### 3. 데이터베이스 쿼리 디버깅
```python
# SQL 쿼리 로깅
import logging
logging.getLogger('sqlalchemy.engine').setLevel(logging.INFO)
``` 