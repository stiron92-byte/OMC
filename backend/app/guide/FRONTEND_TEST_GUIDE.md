# 프론트엔드 개발 테스트 가이드

## 📋 개요

1:1 매칭의 복잡한 단계와 기존 매칭 배제 문제를 해결하기 위한 테스트용 API 가이드입니다.

### 🎯 목적
- **빠른 개발**: 실제 매칭 로직을 우회하여 빠른 프론트엔드 개발
- **반복 테스트**: 매칭 히스토리 리셋으로 반복 테스트 가능
- **다양한 시나리오**: 다양한 매칭 결과 시뮬레이션
- **실제 API 호환성**: 실제 매칭 API와 동일한 응답 구조로 프론트엔드 코드 재사용 가능

---

## 🚀 테스트 환경 설정

### **1. 테스트 사용자 생성**
테스트용 사용자는 `TEST`로 시작하는 `user_code`를 가져야 합니다.

```javascript
// 테스트 사용자 로그인 예시
const testUser = {
  user_id: "testuser001",
  password: "test1234"
};
```

### **2. 테스트 모드 확인**
```javascript
const checkTestMode = async () => {
  try {
    const response = await httpAuth.get('/api/v1/test-matching/test-status');
    console.log('테스트 모드:', response.data.is_test_user);
    return response.data.is_test_user;
  } catch (error) {
    console.error('테스트 모드 확인 실패:', error);
    return false;
  }
};
```

---

## 📊 테스트 매칭 API

### **1. 매칭 시뮬레이션**
실제 매칭 로직을 우회하여 즉시 결과를 받을 수 있습니다. **실제 매칭 API와 동일한 응답 구조**를 사용합니다.

```http
POST /api/v1/test-matching/simulate-matching
```

**응답 예시 (실제 API와 동일한 구조):**
```json
{
  "user_code": "TEST001",
  "candidates": [
    {
      "candidate_code": "TEST002",
      "total_score": 0.85,
      "preference_score": 0.25,
      "personality_score": 0.60,
      "category_breakdown": {
        "similarity_score": 0.723,
        "complementarity_score": 0.456,
        "balance_score": 0.678,
        "lifestyle_score": 0.534
      }
    }
  ],
  "total_count": 3
}
```

### **2. 향상된 매칭 시뮬레이션**
실제 enhanced-matching API와 동일한 응답 구조를 사용합니다.

```http
POST /api/v1/test-matching/simulate-enhanced-matching
```

**응답 예시 (실제 enhanced-matching API와 동일한 구조):**
```json
{
  "success": true,
  "matching_id": "MATCH_20240115_103000_TEST001",
  "candidates_count": 4,
  "message": "매칭 요청이 성공적으로 시작되었습니다.",
  "expires_in_hours": 72
}
```

### **3. 세션 상태 확인**
실제 enhanced-matching API와 동일한 세션 상태 응답 구조를 사용합니다.

```http
GET /api/v1/test-matching/session-status/{matching_id}
```

**응답 예시 (실제 API와 동일한 구조):**
```json
{
  "matching_id": "MATCH_20240115_103000_TEST001",
  "status": "active",
  "round": 1,
  "total_candidates": 4,
  "responded_count": 2,
  "accepted_count": 1,
  "current_match_candidate": "TEST003",
  "created_at": "2024-01-15T10:30:00Z",
  "expires_at": "2024-01-18T10:30:00Z",
  "candidate_responses": {
    "TEST002": {
      "response": "accept",
      "responded_at": "2024-01-15T10:31:00Z"
    },
    "TEST004": {
      "response": "reject",
      "responded_at": "2024-01-15T10:32:00Z"
    }
  },
  "accepted_queue": [
    {
      "candidate_code": "TEST002",
      "name": "이테스트",
      "age": 26,
      "gender": "female",
      "location": "서울",
      "profile_photo_url": "/uploads/profile_photos/TEST002/profile_test2.jpg"
    }
  ]
}
```

### **4. 매칭 단계별 시뮬레이션**
1단계, 2단계, 3단계 매칭 과정을 각각 확인할 수 있습니다.

```http
POST /api/v1/test-matching/simulate-matching-stages
```

**응답 예시:**
```json
{
  "success": true,
  "message": "매칭 단계별 시뮬레이션이 완료되었습니다.",
  "user_code": "TEST001",
  "stages": {
    "stage1_priority": {
      "description": "우선순위 항목 매칭",
      "candidates_count": 4,
      "candidates": [...]
    },
    "stage2_basic": {
      "description": "기본 정보 매칭",
      "candidates_count": 3,
      "candidates": [...]
    },
    "stage3_psychological": {
      "description": "심리 매칭",
      "candidates_count": 2,
      "candidates": [...]
    }
  },
  "final_candidates": [...]
}
```

### **3. 테스트 데이터 초기화**
매칭 히스토리를 리셋하여 반복 테스트가 가능합니다.

```http
POST /api/v1/test-matching/reset-test-data
```

### **4. 테스트 후보자 목록 조회**
```http
GET /api/v1/test-matching/test-candidates
```

---

## 📝 테스트 설문 API

### **1. 자동 설문 답변 생성**
20문 20답을 자동으로 생성하여 매칭 테스트를 빠르게 진행할 수 있습니다.

```http
POST /api/v1/test-survey/generate-test-answers
```

**응답 예시:**
```json
{
  "success": true,
  "message": "테스트 설문 답변이 생성되었습니다.",
  "user_code": "TEST001",
  "answers_count": 20,
  "answers": [
    {
      "question_id": 1,
      "question_text": "새로운 사람들과 만나는 것을 좋아하나요?",
      "selected_option_id": 61,
      "selected_option_text": "매우 좋아한다"
    }
  ],
  "psychological_vector_created": true,
  "generated_at": "2024-01-15T10:30:00Z"
}
```

### **2. 특정 패턴 설문 답변 생성**
외향적, 내향적, 균형잡힌 성격 패턴으로 설문 답변을 생성할 수 있습니다.

```http
POST /api/v1/test-survey/generate-specific-answers
```

**요청 데이터:**
```json
{
  "pattern": "extrovert",  // "extrovert", "introvert", "balanced", "random"
  "answers": {
    "1": 61,  // 특정 질문에 대한 특정 답변 (선택사항)
    "2": 64
  }
}
```

### **3. 설문 답변 삭제**
```http
DELETE /api/v1/test-survey/clear-test-answers
```

### **4. 설문 답변 상태 확인**
```http
GET /api/v1/test-survey/test-answers-status
```

---

## 💻 프론트엔드 구현 예시

### **React Native 테스트 매칭 구현**
```javascript
import { httpAuth } from '@/lib/httpClient';

class TestMatchingService {
  // 테스트 모드 확인
  static async checkTestMode() {
    try {
      const response = await httpAuth.get('/api/v1/test-matching/test-status');
      return response.data;
    } catch (error) {
      console.error('테스트 모드 확인 실패:', error);
      return null;
    }
  }

  // 매칭 시뮬레이션 (실제 API와 동일한 응답 구조)
  static async simulateMatching() {
    try {
      const response = await httpAuth.post('/api/v1/test-matching/simulate-matching');
      return response.data;
    } catch (error) {
      console.error('매칭 시뮬레이션 실패:', error);
      throw error;
    }
  }

  // 향상된 매칭 시뮬레이션 (실제 enhanced-matching API와 동일한 응답 구조)
  static async simulateEnhancedMatching() {
    try {
      const response = await httpAuth.post('/api/v1/test-matching/simulate-enhanced-matching');
      return response.data;
    } catch (error) {
      console.error('향상된 매칭 시뮬레이션 실패:', error);
      throw error;
    }
  }

  // 세션 상태 확인 (실제 API와 동일한 응답 구조)
  static async getSessionStatus(matchingId) {
    try {
      const response = await httpAuth.get(`/api/v1/test-matching/session-status/${matchingId}`);
      return response.data;
    } catch (error) {
      console.error('세션 상태 확인 실패:', error);
      throw error;
    }
  }

  // 매칭 단계별 시뮬레이션
  static async simulateMatchingStages() {
    try {
      const response = await httpAuth.post('/api/v1/test-matching/simulate-matching-stages');
      return response.data;
    } catch (error) {
      console.error('매칭 단계별 시뮬레이션 실패:', error);
      throw error;
    }
  }

  // 테스트 데이터 초기화
  static async resetTestData() {
    try {
      const response = await httpAuth.post('/api/v1/test-matching/reset-test-data');
      return response.data;
    } catch (error) {
      console.error('테스트 데이터 초기화 실패:', error);
      throw error;
    }
  }
}

class TestSurveyService {
  // 자동 설문 답변 생성
  static async generateTestAnswers() {
    try {
      const response = await httpAuth.post('/api/v1/test-survey/generate-test-answers');
      return response.data;
    } catch (error) {
      console.error('테스트 설문 답변 생성 실패:', error);
      throw error;
    }
  }

  // 특정 패턴 설문 답변 생성
  static async generateSpecificAnswers(pattern, customAnswers = {}) {
    try {
      const response = await httpAuth.post('/api/v1/test-survey/generate-specific-answers', {
        pattern: pattern,
        answers: customAnswers
      });
      return response.data;
    } catch (error) {
      console.error('특정 패턴 설문 답변 생성 실패:', error);
      throw error;
    }
  }

  // 설문 답변 삭제
  static async clearTestAnswers() {
    try {
      const response = await httpAuth.delete('/api/v1/test-survey/clear-test-answers');
      return response.data;
    } catch (error) {
      console.error('테스트 설문 답변 삭제 실패:', error);
      throw error;
    }
  }

  // 설문 답변 상태 확인
  static async getTestAnswersStatus() {
    try {
      const response = await httpAuth.get('/api/v1/test-survey/test-answers-status');
      return response.data;
    } catch (error) {
      console.error('테스트 설문 답변 상태 확인 실패:', error);
      throw error;
    }
  }
}
```

### **매칭 화면 테스트 구현**
```javascript
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { TestMatchingService, TestSurveyService } from '@/services/TestServices';

const TestMatchingScreen = () => {
  const [testStatus, setTestStatus] = useState(null);
  const [matchingResults, setMatchingResults] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkTestStatus();
  }, []);

  const checkTestStatus = async () => {
    try {
      const status = await TestMatchingService.checkTestMode();
      setTestStatus(status);
    } catch (error) {
      Alert.alert('오류', '테스트 상태 확인에 실패했습니다.');
    }
  };

  const handleGenerateSurvey = async () => {
    try {
      setLoading(true);
      await TestSurveyService.generateTestAnswers();
      Alert.alert('성공', '설문 답변이 생성되었습니다.');
      checkTestStatus();
    } catch (error) {
      Alert.alert('오류', '설문 답변 생성에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateMatching = async () => {
    try {
      setLoading(true);
      const results = await TestMatchingService.simulateMatching();
      setMatchingResults(results);
      Alert.alert('성공', `${results.candidates_count}명의 매칭 결과가 생성되었습니다.`);
    } catch (error) {
      Alert.alert('오류', '매칭 시뮬레이션에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetData = async () => {
    try {
      setLoading(true);
      await TestMatchingService.resetTestData();
      Alert.alert('성공', '테스트 데이터가 초기화되었습니다.');
      setMatchingResults(null);
    } catch (error) {
      Alert.alert('오류', '테스트 데이터 초기화에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (!testStatus?.is_test_user) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>테스트 사용자만 접근 가능합니다.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>
        테스트 매칭
      </Text>

      {/* 테스트 상태 */}
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: 'bold' }}>테스트 상태:</Text>
        <Text>사용자: {testStatus?.user_info?.name}</Text>
        <Text>설문 완료: {testStatus?.matching_eligibility?.survey_completed ? '예' : '아니오'}</Text>
        <Text>매칭 가능: {testStatus?.matching_eligibility?.can_match ? '예' : '아니오'}</Text>
      </View>

      {/* 테스트 버튼들 */}
      <TouchableOpacity
        style={{ backgroundColor: '#007AFF', padding: 15, borderRadius: 8, marginBottom: 10 }}
        onPress={handleGenerateSurvey}
        disabled={loading}
      >
        <Text style={{ color: 'white', textAlign: 'center' }}>
          {loading ? '처리 중...' : '설문 답변 생성'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={{ backgroundColor: '#34C759', padding: 15, borderRadius: 8, marginBottom: 10 }}
        onPress={handleSimulateMatching}
        disabled={loading || !testStatus?.matching_eligibility?.can_match}
      >
        <Text style={{ color: 'white', textAlign: 'center' }}>
          {loading ? '처리 중...' : '매칭 시뮬레이션'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={{ backgroundColor: '#FF3B30', padding: 15, borderRadius: 8, marginBottom: 10 }}
        onPress={handleResetData}
        disabled={loading}
      >
        <Text style={{ color: 'white', textAlign: 'center' }}>
          {loading ? '처리 중...' : '테스트 데이터 초기화'}
        </Text>
      </TouchableOpacity>

      {/* 매칭 결과 표시 */}
      {matchingResults && (
        <View style={{ marginTop: 20 }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
            매칭 결과 ({matchingResults.candidates_count}명)
          </Text>
          {matchingResults.candidates.map((candidate, index) => (
            <View key={index} style={{ borderWidth: 1, borderColor: '#ddd', padding: 10, marginBottom: 10 }}>
              <Text style={{ fontWeight: 'bold' }}>{candidate.candidate_info.name}</Text>
              <Text>매칭 점수: {candidate.total_score}</Text>
              <Text>심리 점수: {candidate.psychological_score}</Text>
              <Text>우선순위 보너스: {candidate.priority_bonus}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export default TestMatchingScreen;
```

---

## 🔄 테스트 시나리오

### **시나리오 1: 기본 매칭 테스트**
1. 테스트 사용자로 로그인
2. 설문 답변 자동 생성
3. 매칭 시뮬레이션 실행
4. 결과 확인

### **시나리오 2: 다양한 성격 패턴 테스트**
1. 외향적 성격 패턴으로 설문 답변 생성
2. 매칭 시뮬레이션 실행
3. 내향적 성격 패턴으로 변경
4. 다시 매칭 시뮬레이션 실행
5. 결과 비교

### **시나리오 3: 매칭 단계별 테스트**
1. 매칭 단계별 시뮬레이션 실행
2. 각 단계별 결과 확인
3. 최종 결과와 비교

### **시나리오 4: 반복 테스트**
1. 매칭 시뮬레이션 실행
2. 결과 확인
3. 테스트 데이터 초기화
4. 다시 매칭 시뮬레이션 실행
5. 결과 비교

### **시나리오 5: 향상된 매칭 플로우 테스트**
1. 향상된 매칭 시작 (`/simulate-enhanced-matching`)
2. 매칭 ID 받기
3. 세션 상태 확인 (`/session-status/{matching_id}`)
4. 후보자 응답 시뮬레이션
5. 최종 매칭 결과 확인

---

## 🔄 **실제 API와 테스트 API 전환 방법**

### **📋 실제 매칭 API ↔ 테스트 API 매핑 테이블**

| **실제 매칭 API** | **테스트 API** | **설명** | **응답 구조** |
|------------------|----------------|----------|---------------|
| `POST /api/v1/oneonone-matching/find-matches` | `POST /api/v1/test-matching/simulate-matching` | 1:1 매칭 후보자 찾기 | ✅ 동일 |
| `POST /api/v1/enhanced-matching/start` | `POST /api/v1/test-matching/simulate-enhanced-matching` | 향상된 매칭 시작 | ✅ 동일 |
| `GET /api/v1/enhanced-matching/session-status/{matching_id}` | `GET /api/v1/test-matching/session-status/{matching_id}` | 세션 상태 확인 | ✅ 동일 |
| `POST /api/v1/enhanced-matching/respond` | `POST /api/v1/test-matching/simulate-enhanced-matching` | 후보자 응답 | ✅ 동일 |
| `POST /api/v1/enhanced-matching/requester-decision` | `POST /api/v1/test-matching/simulate-enhanced-matching` | 요청자 결정 | ✅ 동일 |
| `GET /api/v1/oneonone-matching/statistics` | `GET /api/v1/test-matching/test-status` | 매칭 통계 | ✅ 동일 |
| `GET /api/v1/psychological-matching/recommendations` | `POST /api/v1/test-matching/simulate-matching` | 심리학적 매칭 추천 | ✅ 동일 |

### **📝 설문 관련 API 매핑**

| **실제 설문 API** | **테스트 API** | **설명** | **응답 구조** |
|------------------|----------------|----------|---------------|
| `POST /api/v1/survey/submit-answers` | `POST /api/v1/test-survey/generate-test-answers` | 설문 답변 제출 | ✅ 동일 |
| `GET /api/v1/survey/user-answers/{user_code}` | `GET /api/v1/test-survey/test-answers-status` | 사용자 답변 조회 | ✅ 동일 |
| `DELETE /api/v1/survey/clear-answers` | `DELETE /api/v1/test-survey/clear-test-answers` | 답변 삭제 | ✅ 동일 |

### **🔧 환경별 API 엔드포인트**

#### **개발/테스트 환경**
```javascript
// 테스트용 API 엔드포인트
const API_BASE_URL = 'https://your-dev-server.com/api/v1';

// 매칭 API
const MATCHING_API = `${API_BASE_URL}/test-matching/simulate-matching`;
const ENHANCED_MATCHING_API = `${API_BASE_URL}/test-matching/simulate-enhanced-matching`;
const SESSION_STATUS_API = `${API_BASE_URL}/test-matching/session-status`;

// 설문 API
const SURVEY_API = `${API_BASE_URL}/test-survey/generate-test-answers`;
```

#### **프로덕션 환경**
```javascript
// 실제 API 엔드포인트
const API_BASE_URL = 'https://your-prod-server.com/api/v1';

// 매칭 API
const MATCHING_API = `${API_BASE_URL}/oneonone-matching/find-matches`;
const ENHANCED_MATCHING_API = `${API_BASE_URL}/enhanced-matching/start`;
const SESSION_STATUS_API = `${API_BASE_URL}/enhanced-matching/session-status`;

// 설문 API (실제 설문은 사용자가 직접 입력)
```

### **환경 전환 예시**
```javascript
// 환경 설정
const isDevelopment = process.env.NODE_ENV === 'development';

// API 엔드포인트 선택
const getMatchingAPI = () => {
  if (isDevelopment) {
    return '/api/v1/test-matching/simulate-matching';
  } else {
    return '/api/v1/oneonone-matching/find-matches';
  }
};

const getEnhancedMatchingAPI = () => {
  if (isDevelopment) {
    return '/api/v1/test-matching/simulate-enhanced-matching';
  } else {
    return '/api/v1/enhanced-matching/start';
  }
};

// 사용 예시
const startMatching = async () => {
  try {
    const response = await httpAuth.post(getEnhancedMatchingAPI(), {
      // 요청 데이터는 동일
    });
    
    // 응답 구조도 동일하므로 프론트엔드 코드 수정 불필요
    return response.data;
  } catch (error) {
    console.error('매칭 시작 실패:', error);
    throw error;
  }
};

### **🛠️ 환경 전환 유틸리티**

```javascript
// API 엔드포인트 매핑 유틸리티
class APIEndpointMapper {
  constructor(isDevelopment = process.env.NODE_ENV === 'development') {
    this.isDevelopment = isDevelopment;
  }

  // 1:1 매칭 API
  getOneOnOneMatchingAPI() {
    return this.isDevelopment 
      ? '/api/v1/test-matching/simulate-matching'
      : '/api/v1/oneonone-matching/find-matches';
  }

  // 향상된 매칭 시작 API
  getEnhancedMatchingStartAPI() {
    return this.isDevelopment 
      ? '/api/v1/test-matching/simulate-enhanced-matching'
      : '/api/v1/enhanced-matching/start';
  }

  // 세션 상태 확인 API
  getSessionStatusAPI(matchingId) {
    return this.isDevelopment 
      ? `/api/v1/test-matching/session-status/${matchingId}`
      : `/api/v1/enhanced-matching/session-status/${matchingId}`;
  }

  // 후보자 응답 API
  getRespondAPI() {
    return this.isDevelopment 
      ? '/api/v1/test-matching/simulate-enhanced-matching'
      : '/api/v1/enhanced-matching/respond';
  }

  // 요청자 결정 API
  getRequesterDecisionAPI() {
    return this.isDevelopment 
      ? '/api/v1/test-matching/simulate-enhanced-matching'
      : '/api/v1/enhanced-matching/requester-decision';
  }

  // 설문 답변 생성 API (테스트용)
  getSurveyGenerateAPI() {
    return this.isDevelopment 
      ? '/api/v1/test-survey/generate-test-answers'
      : null; // 실제 환경에서는 사용자가 직접 입력
  }

  // 설문 답변 상태 확인 API
  getSurveyStatusAPI() {
    return this.isDevelopment 
      ? '/api/v1/test-survey/test-answers-status'
      : '/api/v1/survey/user-answers';
  }
}

// 사용 예시
const apiMapper = new APIEndpointMapper();

// 매칭 시작
const startMatching = async () => {
  try {
    const response = await httpAuth.post(apiMapper.getEnhancedMatchingStartAPI(), {
      // 요청 데이터는 동일
    });
    return response.data;
  } catch (error) {
    console.error('매칭 시작 실패:', error);
    throw error;
  }
};

// 세션 상태 확인
const checkSessionStatus = async (matchingId) => {
  try {
    const response = await httpAuth.get(apiMapper.getSessionStatusAPI(matchingId));
    return response.data;
  } catch (error) {
    console.error('세션 상태 확인 실패:', error);
    throw error;
  }
};
```
```

### **📊 실제 매칭 플로우별 API 사용 순서**

#### **1. 기본 1:1 매칭 플로우**
```javascript
// 1단계: 설문 답변 생성 (테스트용)
await TestSurveyService.generateTestAnswers();

// 2단계: 1:1 매칭 실행
const matchingResults = await TestMatchingService.simulateMatching();
// 실제 API: await httpAuth.post('/api/v1/oneonone-matching/find-matches');

// 3단계: 매칭 결과 처리
const { candidates, total_count } = matchingResults;
```

#### **2. 향상된 매칭 플로우**
```javascript
// 1단계: 향상된 매칭 시작
const startResult = await TestMatchingService.simulateEnhancedMatching();
// 실제 API: await httpAuth.post('/api/v1/enhanced-matching/start');

const { matching_id, candidates_count } = startResult;

// 2단계: 세션 상태 확인 (주기적으로 호출)
const sessionStatus = await TestMatchingService.getSessionStatus(matching_id);
// 실제 API: await httpAuth.get(`/api/v1/enhanced-matching/session-status/${matching_id}`);

// 3단계: 후보자 응답 처리 (실제로는 후보자가 앱에서 응답)
// 실제 API: await httpAuth.post('/api/v1/enhanced-matching/respond');

// 4단계: 요청자 결정 (실제로는 요청자가 앱에서 결정)
// 실제 API: await httpAuth.post('/api/v1/enhanced-matching/requester-decision');
```

#### **3. 심리학적 매칭 플로우**
```javascript
// 1단계: 설문 답변 생성 (테스트용)
await TestSurveyService.generateSpecificAnswers('extrovert');

// 2단계: 심리학적 매칭 추천
const recommendations = await TestMatchingService.simulateMatching();
// 실제 API: await httpAuth.post('/api/v1/psychological-matching/recommendations');
```

### **🔧 코드 재사용성**
```javascript
// 매칭 결과 처리 함수 (테스트/실제 환경 모두 동일하게 사용)
const processMatchingResults = (results) => {
  // 응답 구조가 동일하므로 동일한 로직 사용 가능
  const { candidates, total_count } = results;
  
  candidates.forEach(candidate => {
    console.log(`후보자: ${candidate.candidate_code}, 점수: ${candidate.total_score}`);
  });
  
  return candidates;
};

// 세션 상태 처리 함수
const processSessionStatus = (status) => {
  // 응답 구조가 동일하므로 동일한 로직 사용 가능
  const { 
    matching_id, 
    status: sessionStatus, 
    total_candidates, 
    responded_count,
    accepted_count,
    current_match_candidate,
    accepted_queue 
  } = status;
  
  console.log(`매칭 진행률: ${responded_count}/${total_candidates}`);
  console.log(`수락된 후보자: ${accepted_count}명`);
  
  return status;
};
```

---

## ⚠️ 주의사항

### **1. 테스트 사용자만 사용 가능**
- `TEST`로 시작하는 `user_code`를 가진 사용자만 테스트 API 사용 가능
- 실제 사용자 데이터에는 영향을 주지 않음

### **2. 개발 환경에서만 사용**
- 프로덕션 환경에서는 테스트 API 비활성화 권장
- 테스트 데이터는 실제 매칭에 영향을 주지 않음

### **3. 데이터 초기화**
- 테스트 데이터 초기화 시 기존 설문 답변과 매칭 히스토리가 삭제됨
- 중요한 데이터가 있다면 백업 후 사용

### **4. 실제 API 호환성**
- **테스트 API는 실제 매칭 API와 동일한 응답 구조를 사용합니다**
- 프론트엔드 코드를 수정하지 않고도 테스트와 실제 환경을 전환할 수 있습니다
- 테스트 완료 후 실제 API 엔드포인트만 변경하면 됩니다

### **5. 푸시 알림 시뮬레이션**
- 테스트 API는 실제 FCM 푸시 알림을 발송하지 않습니다
- 프론트엔드에서 푸시 알림 로직을 별도로 테스트해야 합니다

---

## 📋 **요약**

### **✅ 완전한 API 호환성**
- **모든 테스트 API는 실제 API와 동일한 응답 구조**를 사용합니다
- **프론트엔드 코드 수정 없이** 테스트/실제 환경 전환 가능
- **환경 변수만 변경**하면 자동으로 적절한 API 엔드포인트 선택

### **🎯 주요 매칭 API 매핑**
1. **1:1 매칭**: `/oneonone-matching/find-matches` ↔ `/test-matching/simulate-matching`
2. **향상된 매칭**: `/enhanced-matching/start` ↔ `/test-matching/simulate-enhanced-matching`
3. **세션 상태**: `/enhanced-matching/session-status` ↔ `/test-matching/session-status`
4. **설문 답변**: `/survey/submit-answers` ↔ `/test-survey/generate-test-answers`

### **🚀 개발 워크플로우**
1. **테스트 환경**: `APIEndpointMapper` 클래스로 자동 API 선택
2. **빠른 개발**: 테스트 API로 즉시 결과 확인
3. **코드 재사용**: 실제 API와 동일한 응답 구조로 로직 재사용
4. **프로덕션 배포**: 환경 변수만 변경하여 실제 API 사용

### **⚠️ 주의사항**
- **푸시 알림**: 테스트 API는 실제 FCM 푸시를 발송하지 않음
- **테스트 사용자**: `TEST`로 시작하는 `user_code`만 사용 가능
- **데이터 초기화**: 테스트 데이터는 실제 사용자 데이터와 완전 분리

---

## 📞 지원

테스트 API 사용 중 문제가 발생하면 개발팀에 문의해 주세요.

- **이메일**: dev@omc249k.com
- **문서**: https://omc249k.com/docs
- **API 문서**: https://omc249k.com/docs
