# FCM (Firebase Cloud Messaging) 설정 가이드 (HTTP v1, 서비스 계정 기반)

## 1. Firebase 프로젝트 및 서비스 계정 키 준비

### 1.1 Firebase 콘솔에서 프로젝트 생성
1. [Firebase Console](https://console.firebase.google.com/)에 접속
2. 새 프로젝트 생성 또는 기존 프로젝트 선택
3. 프로젝트 설정에서 "Cloud Messaging" 탭으로 이동

### 1.2 서비스 계정 키(JSON) 발급
1. "Cloud Messaging API(V1)"의 "서비스 계정 관리" 클릭 → Google Cloud Platform(GCP) 콘솔로 이동
2. 서비스 계정 생성 또는 기존 계정 선택
3. "키" 탭에서 **키 추가 → 새 키 만들기 → JSON** 선택 후 다운로드
4. 이 JSON 파일을 안전하게 보관 (예: `gcp_service_account.json`)

## 2. 환경 변수 및 Docker 설정

### 2.1 환경 변수 지정
- 서비스 계정 키 파일 경로를 환경 변수로 지정해야 합니다.
- **로컬 개발**: `.env` 또는 환경에 직접 지정
  ```bash
  GOOGLE_APPLICATION_CREDENTIALS=/path/to/gcp_service_account.json
  ```
- **Docker 환경**: `docker-compose.yml`에 아래와 같이 추가
  ```yaml
  environment:
    - GOOGLE_APPLICATION_CREDENTIALS=/run/secrets/gcp_service_account.json
  ```
- (권장) Docker Secret을 활용해 `/run/secrets/gcp_service_account.json`에 마운트

## 3. 클라이언트 설정

### 3.1 Android/iOS/Web
- 기존과 동일하게 FCM 토큰을 발급받아 서버에 등록
- 앱에서 FCM 토큰을 `/api/v1/user-devices/register`로 전송

## 4. API 사용법

### 4.1 FCM 토큰 등록
```bash
POST /api/v1/user-devices/register
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "device_id": "device_123",
  "fcm_token": "fcm_token_here",
  "os_type": "android",
  "app_version": "1.0.0"
}
```

### 4.2 매칭 응답
```bash
POST /api/v1/matching-responses/respond
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "matching_id": "match_123",
  "response": "accept"  // or "reject"
}
```

## 5. 푸시 알림 타입

### 5.1 매칭 성공 알림
- **제목**: "🎉 매칭이 성사되었습니다!"
- **내용**: "새로운 매칭을 확인해보세요!"
- **데이터**: `{"type": "matching_success", "matching_id": "..."}`

### 5.2 매칭 수락/거절 알림
- **수락 제목**: "💕 매칭이 수락되었습니다!"
- **거절 제목**: "😔 매칭이 거절되었습니다"
- **데이터**: `{"type": "matching_response", "is_accepted": true/false}`

### 5.3 타임아웃 알림
- **제목**: "⏰ 매칭 응답 시간이 만료되었습니다"
- **내용**: "24시간 내에 응답하지 않아 매칭이 취소되었습니다."
- **데이터**: `{"type": "matching_timeout"}`

## 6. 테스트 방법

### 6.1 FCM 토큰 테스트 (HTTP v1)
```python
from app.services.fcm_service import fcm_service

# 테스트 푸시 발송
result = fcm_service.send_push(
    registration_ids=["test_fcm_token"],
    title="테스트 알림",
    body="FCM v1 연동 테스트입니다.",
    data_message={"type": "test"}
)
print(result)
```

### 6.2 매칭 세션 테스트
```python
from app.services.matching_response_service import matching_response_service

# 테스트 세션 생성
session_data = await matching_response_service.create_matching_session(
    "test_match_123",
    ["USER001", "USER002"],
    {"matching_id": "test_match_123"}
)
```

## 7. 모니터링 및 로그

### 7.1 로그 확인
- FCM 발송 결과는 로그에 기록됩니다
- 실패한 푸시는 `errors` 배열에 포함됩니다

### 7.2 성공률 모니터링
```python
# 푸시 발송 결과 확인
results = await push_notification_service.send_matching_notification(
    db, user_codes, matching_data
)
print(f"성공: {results['success_count']}, 실패: {results['failed_count']}")
```

## 8. 트러블슈팅

### 8.1 FCM 토큰 무효화
- 앱 재설치 시 토큰이 변경됩니다
- 로그인 시마다 토큰을 갱신해야 합니다

### 8.2 푸시 수신 안됨
1. FCM 토큰이 올바른지 확인
2. 앱의 알림 권한 확인
3. 백그라운드 앱 새로고침 설정 확인

### 8.3 서비스 계정 키 오류
- GOOGLE_APPLICATION_CREDENTIALS 경로가 올바른지 확인
- 서비스 계정에 Firebase Admin 권한이 있는지 확인
- Firebase 프로젝트와 서비스 계정 프로젝트가 일치하는지 확인

---

**문의/지원 필요시: Firebase 공식 문서 및 Google Cloud Platform 지원 참고** 