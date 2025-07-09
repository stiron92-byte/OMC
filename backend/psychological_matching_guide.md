# 심리학적 매칭 시스템 가이드

## 📋 개요

심리학적 매칭 시스템은 20문항의 설문 데이터를 바탕으로 4가지 심리학적 매칭 규칙을 적용하여 사용자 간 종합 매칭 점수를 계산하고, 상위 5명의 추천 후보자를 제공하는 시스템입니다.

## 🎯 핵심 특징

### 1. 4가지 매칭 규칙
- **유사성 (Similarity)**: 질문 1-6 - 성격/가치관이 비슷할수록 좋음
- **상보성 (Complementarity)**: 질문 7-10 - 서로 다를수록(보완될수록) 좋음  
- **중간선호 (Balance)**: 질문 11-14 - 극단보다 합이 일정 범위일 때 좋음
- **라이프스타일 (Lifestyle)**: 질문 15-20 - 서로 차이가 적을수록 좋음

### 2. 3지선다 설문 구조
- 각 질문은 3지선다 (점수 1, 2, 3)
- 총 20문항 (5개 카테고리 × 4개 질문)
- 사용자별 20차원 벡터 생성

### 3. 종합 점수 계산
- 가중 평균을 통한 최종 매칭 점수
- 기본 가중치: 유사성 40%, 상보성 30%, 중간선호 20%, 라이프스타일 10%

## 🏗️ 시스템 아키텍처

### 데이터베이스 구조

```sql
-- 핵심 테이블들
survey_categories          -- 설문 카테고리
survey_questions          -- 설문 질문 (매칭 규칙 포함)
survey_options            -- 3지선다 선택지
user_survey_answers       -- 사용자 답변
user_psychological_vectors -- 20차원 심리 벡터
matching_rule_configs     -- 매칭 규칙 설정
comprehensive_matching_scores -- 종합 매칭 점수
user_recommendation_cache -- 추천 결과 캐시
```

### 서비스 구조

```
psychological_matching_service.py  -- 핵심 매칭 로직
├── find_top_recommendations()     -- 상위 5명 추천
├── _calculate_comprehensive_score() -- 종합 점수 계산
├── _calculate_similarity_score()    -- 유사성 점수
├── _calculate_complementarity_score() -- 상보성 점수
├── _calculate_balance_score()       -- 중간선호 점수
└── _calculate_lifestyle_score()     -- 라이프스타일 점수
```

## 🔧 매칭 규칙 상세 설명

### 1. 유사성 (Similarity) - 질문 1-6

**목적**: 성격과 가치관이 비슷한 사람끼리 매칭

**계산 방법**: 코사인 유사도
```python
# 코사인 유사도 계산
cosine_similarity = np.dot(user_vector, candidate_vector) / (norm(user_vector) * norm(candidate_vector))
similarity_score = (cosine_similarity + 1) / 2  # 0-1 범위로 정규화
```

**예시**:
- 사용자 A: [3, 2, 1, 3, 2, 1] (외향적, 가족중시)
- 사용자 B: [3, 2, 2, 3, 2, 1] (외향적, 가족중시)
- 유사성 점수: 0.95 (매우 높음)

### 2. 상보성 (Complementarity) - 질문 7-10

**목적**: 서로 다른 특성을 가진 사람끼리 보완 관계 형성

**계산 방법**: 차이의 절댓값
```python
# 차이의 절댓값 계산
differences = [abs(u - c) for u, c in zip(user_vector, candidate_vector)]
complementarity_scores = [diff / 2 for diff in differences]  # 0-1 범위로 정규화
avg_complementarity = np.mean(complementarity_scores)
```

**예시**:
- 사용자 A: [1, 3, 2, 1] (계획적, 내향적)
- 사용자 B: [3, 1, 1, 3] (즉흥적, 외향적)
- 상보성 점수: 0.75 (높음)

### 3. 중간선호 (Balance) - 질문 11-14

**목적**: 극단적인 성향보다는 균형잡힌 조합 선호

**계산 방법**: 가우시안 함수
```python
# 각 질문별 합계 계산
question_sums = [u + c for u, c in zip(user_vector, candidate_vector)]

# 목표 범위: 8-12 (목표 10, 허용오차 2)
for q_sum in question_sums:
    distance = abs(q_sum - target)  # target = 10
    if distance <= tolerance:  # tolerance = 2
        score = 1.0
    else:
        score = np.exp(-((distance - tolerance) ** 2) / 2)
```

**예시**:
- 사용자 A: [2, 2, 2, 2] (중간 성향)
- 사용자 B: [2, 2, 2, 2] (중간 성향)
- 합계: [4, 4, 4, 4] → 중간선호 점수: 0.02 (낮음)
- 사용자 A: [2, 2, 2, 2] (중간 성향)
- 사용자 B: [3, 2, 2, 1] (다양한 성향)
- 합계: [5, 4, 4, 3] → 중간선호 점수: 0.61 (보통)

### 4. 라이프스타일 (Lifestyle) - 질문 15-20

**목적**: 일상생활에서 비슷한 패턴을 가진 사람끼리 매칭

**계산 방법**: 역수 함수
```python
# 차이가 작을수록 높은 점수
differences = [abs(u - c) for u, c in zip(user_vector, candidate_vector)]
lifestyle_scores = [1 / (1 + diff) for diff in differences]
avg_lifestyle = np.mean(lifestyle_scores)
```

**예시**:
- 사용자 A: [2, 2, 2, 2, 2, 2] (규칙적)
- 사용자 B: [2, 2, 2, 2, 2, 2] (규칙적)
- 라이프스타일 점수: 1.0 (최고)
- 사용자 A: [1, 1, 1, 1, 1, 1] (매우 규칙적)
- 사용자 B: [3, 3, 3, 3, 3, 3] (매우 자유로움)
- 라이프스타일 점수: 0.33 (낮음)

## 📊 종합 점수 계산

```python
# 가중 평균으로 최종 점수 계산
total_score = (
    weights['similarity'] * similarity_score +      # 0.4
    weights['complementarity'] * complementarity_score +  # 0.3
    weights['balance'] * balance_score +            # 0.2
    weights['lifestyle'] * lifestyle_score          # 0.1
)
```

## 🚀 API 사용법

### 1. 상위 추천 후보자 조회

```bash
POST /api/v1/psychological-matching/recommendations
```

**요청**:
```json
{
  "user_code": "USER123",
  "limit": 5,
  "min_score": 0.3
}
```

**응답**:
```json
{
  "user_code": "USER123",
  "candidates": [
    {
      "candidate_code": "USER456",
      "candidate_name": "김철수",
      "total_score": 0.85,
      "similarity_score": 0.92,
      "complementarity_score": 0.78,
      "balance_score": 0.65,
      "lifestyle_score": 0.88,
      "breakdown": {
        "similarity": {"q1": 0.9, "q2": 0.8, ...},
        "complementarity": {"q7": 0.7, "q8": 0.8, ...},
        "balance": {"q11": {"sum": 9.0, "score": 0.6}, ...},
        "lifestyle": {"q15": 0.9, "q16": 0.8, ...}
      }
    }
  ],
  "total_count": 5,
  "calculated_at": "2024-01-15T10:30:00"
}
```

### 2. 매칭 통계 조회

```bash
GET /api/v1/psychological-matching/statistics
```

**응답**:
```json
{
  "total_matches": 1250,
  "successful_matches": 890,
  "success_rate": 71.2,
  "average_scores": {
    "total": 0.7234,
    "similarity": 0.7845,
    "complementarity": 0.7123,
    "balance": 0.6543,
    "lifestyle": 0.8234
  },
  "calculated_at": "2024-01-15T10:30:00"
}
```

### 3. 매칭 가중치 조회

```bash
GET /api/v1/psychological-matching/weights
```

**응답**:
```json
{
  "similarity": 0.4,
  "complementarity": 0.3,
  "balance": 0.2,
  "lifestyle": 0.1
}
```

## 🔄 데이터 흐름

### 1. 설문 답변 → 심리 벡터 생성

```python
# 1. 사용자가 20문항 설문 완료
user_answers = [
    {"question_id": 1, "option_id": 3, "score": 3},
    {"question_id": 2, "option_id": 2, "score": 2},
    # ... 20개 답변
]

# 2. 매칭 규칙별로 벡터 분리
similarity_vector = [3, 2, 1, 3, 2, 1]      # 질문 1-6
complementarity_vector = [2, 3, 1, 2]       # 질문 7-10
balance_vector = [2, 2, 3, 1]              # 질문 11-14
lifestyle_vector = [3, 1, 2, 2, 3, 1]      # 질문 15-20

# 3. DB에 심리 벡터 저장
psychological_vector = create_or_update_psychological_vector(
    db, user_code, similarity_vector, complementarity_vector,
    balance_vector, lifestyle_vector
)
```

### 2. 매칭 점수 계산

```python
# 1. 모든 후보자와의 점수 계산
for candidate in all_candidates:
    # 2. 4가지 매칭 규칙 적용
    similarity_score = calculate_similarity(user_vector, candidate_vector)
    complementarity_score = calculate_complementarity(user_vector, candidate_vector)
    balance_score = calculate_balance(user_vector, candidate_vector)
    lifestyle_score = calculate_lifestyle(user_vector, candidate_vector)
    
    # 3. 가중 평균으로 종합 점수
    total_score = weighted_average([similarity, complementarity, balance, lifestyle])
    
    # 4. DB에 저장
    save_comprehensive_score(user_code, candidate_code, scores)
```

### 3. 추천 결과 캐싱

```python
# 1. 상위 5명 선별
top_candidates = sort_by_score(all_scores)[:5]

# 2. 캐시에 저장 (1시간 TTL)
cache_recommendations(user_code, top_candidates, expires_in=3600)

# 3. 다음 요청 시 캐시에서 조회
cached_results = get_cached_recommendations(user_code)
```

## ⚙️ 설정 및 튜닝

### 매칭 규칙 설정

```sql
-- 매칭 가중치 조정
UPDATE matching_rule_configs 
SET weight = 0.5 
WHERE rule_name = 'similarity';

-- 중간선호 목표값 조정
UPDATE matching_rule_configs 
SET balance_target = 12.0, balance_tolerance = 3.0 
WHERE rule_name = 'balance';

-- 상보성 강화 계수 조정
UPDATE matching_rule_configs 
SET complementarity_factor = 1.5 
WHERE rule_name = 'complementarity';
```

### 성능 최적화

1. **인덱스 최적화**
   ```sql
   -- 자주 조회되는 컬럼에 인덱스 추가
   CREATE INDEX idx_psychological_vectors_user ON user_psychological_vectors(user_code);
   CREATE INDEX idx_matching_scores_total ON comprehensive_matching_scores(total_score DESC);
   ```

2. **캐싱 전략**
   - 추천 결과: 1시간 TTL
   - 매칭 점수: 영구 저장 (통계 분석용)
   - 심리 벡터: 설문 답변 변경 시 업데이트

3. **배치 처리**
   - 대량 사용자 매칭 시 배치 처리
   - 백그라운드에서 주기적 점수 재계산

## 📈 모니터링 및 분석

### 주요 지표

1. **매칭 성공률**: 실제 통화 연결된 매칭 비율
2. **평균 점수**: 각 매칭 규칙별 평균 점수
3. **사용자 만족도**: 통화 후 평가 점수
4. **응답 시간**: 추천 결과 제공 시간

### 로그 분석

```python
# 매칭 과정 로깅
logger.info(f"User {user_code} matching started")
logger.info(f"Found {len(candidates)} candidates")
logger.info(f"Top score: {top_score:.4f}")
logger.info(f"Matching completed in {duration:.2f}s")
```

## 🔮 향후 개선 방향

### 1. 머신러닝 통합
- 실제 매칭 성공 데이터로 가중치 자동 조정
- 사용자 행동 패턴 학습
- 개인화된 매칭 규칙

### 2. 실시간 매칭
- 실시간 설문 답변 업데이트
- 동적 가중치 조정
- 실시간 추천 업데이트

### 3. 고급 분석
- 매칭 패턴 분석
- 사용자 세그먼트별 최적화
- A/B 테스트 지원

## 🛠️ 개발 환경 설정

### 1. 의존성 설치

```bash
pip install numpy scipy python-dateutil
```

### 2. 데이터베이스 마이그레이션

```bash
# 새로운 테이블 생성
mysql -u username -p database_name < psychological_matching_tables.sql
```

### 3. 서비스 시작

```bash
# 백엔드 서버 시작
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 4. API 테스트

```bash
# 추천 API 테스트
curl -X POST "http://localhost:8000/api/v1/psychological-matching/recommendations" \
  -H "Content-Type: application/json" \
  -d '{"user_code": "TEST123", "limit": 5, "min_score": 0.3}'
```

## 📚 참고 자료

- [코사인 유사도 계산](https://en.wikipedia.org/wiki/Cosine_similarity)
- [가우시안 함수](https://en.wikipedia.org/wiki/Gaussian_function)
- [심리학적 매칭 이론](https://en.wikipedia.org/wiki/Interpersonal_compatibility)
- [FastAPI 문서](https://fastapi.tiangolo.com/)
- [SQLAlchemy 문서](https://docs.sqlalchemy.org/) 