# Enhanced Matching API 사용 가이드 - 프론트엔드 개발자용

## 📋 개요

이 문서는 프론트엔드 개발자가 향상된 1:1 매칭 시스템을 구현할 때 필요한 API 호출 순서와 각 상황별 처리 방법을 설명합니다.

### 🆕 최신 업데이트 (2024-01-15)
- **연락처 기반 지인 매칭 배제**: 사용자 연락처를 업로드하여 지인과의 매칭을 자동으로 배제
- **프로필 사진 업로드**: 사용자별 폴더 구조로 안전하고 효율적인 프로필 사진 관리

---

## 🔄 **전체 매칭 플로우 개요**

```
1. 연락처 업로드 → 2. 매칭 시작 → 3. 후보자 응답 → 4. 요청자 결정 → 5. 매칭 성사/실패
```

### 📱 **연락처 기반 지인 매칭 배제**
매칭 시작 전에 사용자의 연락처를 업로드하여 지인과의 매칭을 자동으로 배제합니다.

### 📸 **프로필 사진 관리**
사용자별 폴더 구조로 프로필 사진을 안전하게 관리합니다.

---

## **1단계: 매칭 시작**

### **API**: `POST /api/v1/enhanced-matching/start`

#### **호출 시점**
- 사용자가 "1:1 매칭 시작" 버튼 클릭
- 매칭 화면 진입 시

#### **요청 데이터**
```json
{
  // 인증 토큰만 필요 (사용자 정보는 서버에서 자동 조회)
}
```

#### **응답 데이터**
```json
{
  "success": true,
  "matching_id": "MATCH_20250817_123456_abc12345",
  "candidates_count": 4,
  "message": "매칭 요청이 성공적으로 시작되었습니다.",
  "expires_in_hours": 72
}
```

#### **실패 응답 (매칭 대상 없음)**
```json
{
  "success": false,
  "detail": "매칭 가능한 대상이 없습니다."
}
```

#### **프론트엔드 처리**
```javascript
// 매칭 시작
const startMatching = async () => {
  try {
    const response = await api.post('/enhanced-matching/start');
    
    if (response.data.success) {
      // 매칭 ID 저장
      setMatchingId(response.data.matching_id);
      // 대기 화면으로 이동
      navigate('/matching/waiting');
      // 푸시 알림 수신 대기 시작
      startListeningForResponses();
    } else {
      // 매칭 실패 알림 표시
      showAlert('현재 매칭 가능한 상대가 없습니다.');
    }
  } catch (error) {
    showError('매칭 시작에 실패했습니다.');
  }
};
```

---

## **2단계: 후보자 응답 처리**

### **API**: `POST /api/v1/enhanced-matching/respond`

#### **호출 시점**
- 후보자가 매칭 요청 푸시 알림을 받고 앱 진입
- 매칭 요청 화면에서 "수락" 또는 "거절" 선택

#### **요청 데이터**
```json
{
  "matching_id": "MATCH_20250817_123456_abc12345",
  "response": "accept" // 또는 "reject"
}
```

#### **성공 응답**
```json
{
  "success": true,
  "message": "'accept' 응답이 성공적으로 기록되었습니다.",
  "response": "accept"
}
```

#### **만료된 세션 응답**
```json
{
  "success": true,
  "message": "응답이 기록되었지만 매칭 세션이 만료되었습니다.",
  "response": "accept",
  "note": "응답은 통계 목적으로 저장되었습니다."
}
```

#### **프론트엔드 처리**
```javascript
// 후보자 응답 처리
const respondToMatching = async (response) => {
  try {
    const result = await api.post('/enhanced-matching/respond', {
      matching_id: matchingId,
      response: response // 'accept' 또는 'reject'
    });
    
    if (result.data.success) {
      if (result.data.note) {
        // 만료된 세션
        showAlert('매칭이 만료되었습니다.');
      } else {
        // 정상 응답
        if (response === 'accept') {
          // 수락 시 요청자에게 프로필 전송됨
          showSuccess('매칭 요청을 수락했습니다.');
        } else {
          // 거절 시
          showSuccess('매칭 요청을 거절했습니다.');
        }
      }
    }
  } catch (error) {
    showError('응답 처리에 실패했습니다.');
  }
};
```

---

## **3단계: 요청자 결정 처리**

### **API**: `POST /api/v1/enhanced-matching/requester-decision`

#### **호출 시점**
- 요청자가 수락한 후보자들의 프로필을 확인
- 최종 매칭 상대 선택

#### **요청 데이터**
```json
{
  "matching_id": "MATCH_20250817_123456_abc12345",
  "target_candidate_code": "U2500012",
  "decision": "accept" // 또는 "reject"
}
```

#### **성공 응답 (수락)**
```json
{
  "success": true,
  "message": "매칭이 성사되었습니다!",
  "matched_user": {
    "user_code": "U2500012",
    "name": "김철수",
    "age": 28,
    "location": "서울"
  }
}
```

#### **성공 응답 (거절)**
```json
{
  "success": true,
  "message": "다음 후보자로 진행합니다.",
  "next_candidate": {
    "user_code": "U2500020",
    "name": "박영희",
    "age": 26,
    "location": "서울"
  }
}
```

#### **프론트엔드 처리**
```javascript
// 요청자 결정 처리
const makeDecision = async (candidateCode, decision) => {
  try {
    const result = await api.post('/enhanced-matching/requester-decision', {
      matching_id: matchingId,
      target_candidate_code: candidateCode,
      decision: decision
    });
    
    if (result.data.success) {
      if (decision === 'accept') {
        // 매칭 성사
        showSuccess('매칭이 성사되었습니다!');
        // 통화 화면으로 이동
        navigate(`/call/${result.data.matched_user.user_code}`);
      } else {
        // 거절 시 다음 후보자 표시
        if (result.data.next_candidate) {
          setCurrentCandidate(result.data.next_candidate);
          showInfo('다음 후보자를 확인해주세요.');
        } else {
          // 더 이상 후보자가 없음
          showAlert('더 이상 매칭 가능한 후보자가 없습니다.');
          navigate('/matching/end');
        }
      }
    }
  } catch (error) {
    showError('결정 처리에 실패했습니다.');
  }
};
```

---

## **4단계: 세션 상태 조회**

### **API**: `GET /api/v1/enhanced-matching/session/{matching_id}`

#### **호출 시점**
- 앱 재시작 시 매칭 상태 복구
- 매칭 화면 새로고침 시

#### **응답 데이터**
```json
{
  "success": true,
  "session": {
    "matching_id": "MATCH_20250817_123456_abc12345",
    "requester_code": "U2500011",
    "status": "pending", // pending, waiting_requester_decision, completed, timeout
    "candidates": [
      {
        "user_code": "U2500012",
        "name": "김철수",
        "response": "accept",
        "responded_at": "2025-08-17T12:34:56"
      }
    ],
    "expires_at": "2025-08-20T12:34:56",
    "round": 1
  }
}
```

#### **프론트엔드 처리**
```javascript
// 세션 상태 복구
const restoreSession = async (matchingId) => {
  try {
    const response = await api.get(`/enhanced-matching/session/${matchingId}`);
    
    if (response.data.success) {
      const session = response.data.session;
      
      // 세션 상태에 따른 화면 분기
      switch (session.status) {
        case 'pending':
          // 대기 중 - 후보자 응답 대기
          navigate('/matching/waiting');
          break;
        case 'waiting_requester_decision':
          // 요청자 결정 대기
          navigate('/matching/decision', { 
            state: { candidates: session.candidates } 
          });
          break;
        case 'completed':
          // 매칭 완료
          navigate('/matching/success');
          break;
        case 'timeout':
          // 세션 만료
          navigate('/matching/timeout');
          break;
      }
    }
  } catch (error) {
    // 세션을 찾을 수 없음
    navigate('/matching/start');
  }
};
```

---

## **5단계: 제외 사용자 관리**

### **API**: `GET /api/v1/enhanced-matching/my-excluded-users`

#### **호출 시점**
- 매칭 시작 전 제외 목록 확인
- 사용자 설정 화면에서 제외 목록 관리

#### **응답 데이터**
```json
{
  "success": true,
  "excluded_users": [
    "U2500012",
    "U2500020",
    "U2500015"
  ],
  "count": 3
}
```

#### **프론트엔드 처리**
```javascript
// 제외 사용자 목록 조회
const getExcludedUsers = async () => {
  try {
    const response = await api.get('/enhanced-matching/my-excluded-users');
    
    if (response.data.success) {
      setExcludedUsers(response.data.excluded_users);
      setExcludedCount(response.data.count);
    }
  } catch (error) {
    showError('제외 목록을 불러올 수 없습니다.');
  }
};
```

---

## **6단계: 추천 결과 조회**

### **API**: `GET /api/v1/enhanced-matching/recommendations`

#### **호출 시점**
- 매칭 시작 전 추천 후보 미리보기
- 사용자 프로필 화면에서 추천 목록 표시

#### **응답 데이터**
```json
{
  "success": true,
  "recommendations": [
    {
      "user_code": "U2500012",
      "name": "김철수",
      "age": 28,
      "location": "서울",
      "total_score": 0.85,
      "compatibility": "매우 높음"
    }
  ],
  "cached": true,
  "expires_at": "2025-08-17T13:34:56"
}
```

#### **프론트엔드 처리**
```javascript
// 추천 결과 조회
const getRecommendations = async () => {
  try {
    const response = await api.get('/enhanced-matching/recommendations');
    
    if (response.data.success) {
      setRecommendations(response.data.recommendations);
      setRecommendationsCached(response.data.cached);
      
      // 캐시 만료 시간 표시
      if (response.data.expires_at) {
        const expiresAt = new Date(response.data.expires_at);
        setCacheExpiresAt(expiresAt);
      }
    }
  } catch (error) {
    showError('추천 결과를 불러올 수 없습니다.');
  }
};
```

---

## **📱 푸시 알림 처리**

### **수신 가능한 푸시 알림 타입**

#### **1. 매칭 요청 알림 (후보자용)**
```json
{
  "type": "matching_request",
  "matching_id": "MATCH_20250817_123456_abc12345",
  "requester_code": "U2500011",
  "expires_hours": "72"
}
```

#### **2. 매칭 수락 알림 (요청자용)**
```json
{
  "type": "matching_acceptance",
  "matching_id": "MATCH_20250817_123456_abc12345",
  "candidate_code": "U2500012",
  "profile": {
    "name": "김철수",
    "age": 28,
    "location": "서울"
  }
}
```

#### **3. 매칭 성사 알림**
```json
{
  "type": "matching_success",
  "matching_id": "MATCH_20250817_123456_abc12345",
  "matched_user_code": "U2500012"
}
```

#### **4. 매칭 실패 알림**
```json
{
  "type": "no_match_available",
  "message": "현재 매칭 가능한 상대가 없습니다."
}
```

### **푸시 알림 처리 로직**
```javascript
// 푸시 알림 수신 처리
const handlePushNotification = (notification) => {
  const { type, matching_id } = notification.data;
  
  switch (type) {
    case 'matching_request':
      // 매칭 요청 수신
      navigate('/matching/request', { 
        state: { matchingId: matching_id } 
      });
      break;
      
    case 'matching_acceptance':
      // 매칭 수락 수신
      navigate('/matching/decision', { 
        state: { matchingId: matching_id } 
      });
      break;
      
    case 'matching_success':
      // 매칭 성사 수신
      navigate('/matching/success', { 
        state: { matchingId: matching_id } 
      });
      break;
      
    case 'no_match_available':
      // 매칭 실패 수신
      showAlert('현재 매칭 가능한 상대가 없습니다.');
      break;
  }
};
```

---

## **🔄 전체 플로우 시나리오**

### **시나리오 1: 정상적인 매칭 성사**
```
1. 요청자: POST /enhanced-matching/start
2. 후보자들: 푸시 알림 수신
3. 후보자: POST /enhanced-matching/respond (accept)
4. 요청자: 푸시 알림 수신 (수락 알림)
5. 요청자: POST /enhanced-matching/requester-decision (accept)
6. 양쪽: 푸시 알림 수신 (매칭 성사)
7. 통화 화면으로 이동
```

### **시나리오 2: 매칭 실패**
```
1. 요청자: POST /enhanced-matching/start
2. 응답: 매칭 가능한 대상이 없음
3. 요청자: 푸시 알림 수신 (매칭 실패)
4. 매칭 실패 화면 표시
```

### **시나리오 3: 세션 만료**
```
1. 요청자: POST /enhanced-matching/start
2. 후보자: 72시간 내 응답하지 않음
3. 세션 자동 만료
4. 요청자: 푸시 알림 수신 (세션 만료)
5. 매칭 재시작 안내
```

---

## **⚠️ 주의사항**

### **에러 처리**
- 모든 API 호출에 try-catch 적용
- 네트워크 오류 시 재시도 로직 구현
- 사용자에게 적절한 에러 메시지 표시

### **상태 관리**
- 매칭 ID를 로컬 스토리지에 저장
- 앱 재시작 시 세션 복구 로직 구현
- 매칭 상태에 따른 화면 분기 처리

### **푸시 알림**
- 앱이 백그라운드일 때도 푸시 수신 가능하도록 설정
- 푸시 알림 클릭 시 적절한 화면으로 이동
- 푸시 토큰 등록/갱신 로직 구현

### **타임아웃 처리**
- 72시간 세션 만료 시간 표시
- 만료 시간 임박 시 사용자에게 알림
- 만료된 세션에 대한 적절한 처리

---

## **📊 API 응답 코드 정리**

| 상황 | HTTP 상태 | 응답 내용 |
|------|-----------|-----------|
| 매칭 시작 성공 | 200 | matching_id, candidates_count |
| 매칭 대상 없음 | 404 | "매칭 가능한 대상이 없습니다." |
| 응답 처리 성공 | 200 | 응답 결과 메시지 |
| 세션 만료 | 400 | "매칭 세션이 만료되었습니다." |
| 권한 없음 | 403 | "접근 권한이 없습니다." |
| 서버 오류 | 500 | "서버 오류가 발생했습니다." |

---

## **🎯 구현 체크리스트**

### **필수 구현 항목**
- [ ] 매칭 시작 API 호출
- [ ] 후보자 응답 처리
- [ ] 요청자 결정 처리
- [ ] 세션 상태 복구
- [ ] 푸시 알림 수신 처리
- [ ] 에러 처리 및 사용자 안내
- [ ] 로딩 상태 표시
- [ ] 네트워크 오류 재시도

### **권장 구현 항목**
- [ ] 제외 사용자 관리
- [ ] 추천 결과 미리보기
- [ ] 매칭 통계 표시
- [ ] 세션 만료 시간 표시
- [ ] 매칭 히스토리 조회

이제 프론트엔드 개발자가 API를 순서대로 호출하여 완전한 매칭 시스템을 구현할 수 있습니다! 🚀
