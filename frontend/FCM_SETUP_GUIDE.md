# Firebase Cloud Messaging (FCM) 설정 가이드

## 1. Firebase 프로젝트 설정

1. [Firebase Console](https://console.firebase.google.com/)에 접속
2. 새 프로젝트 생성 또는 기존 프로젝트 선택
3. 프로젝트 설정 → 일반 탭에서 웹 앱 추가

## 2. 환경변수 설정

`.env.local` 파일을 생성하고 다음 환경변수를 추가하세요:

```env
# Firebase 설정
NEXT_PUBLIC_FIREBASE_API_KEY=your-firebase-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id

# FCM VAPID 키
NEXT_PUBLIC_FIREBASE_VAPID_KEY=your-vapid-key

# API URL
NEXT_PUBLIC_API_URL=http://localhost:8080
```

## 3. VAPID 키 생성

1. Firebase Console → 프로젝트 설정 → 클라우드 메시징 탭
2. 웹 푸시 인증서 → 키 쌍 생성
3. 생성된 키를 `NEXT_PUBLIC_FIREBASE_VAPID_KEY`에 설정

## 4. 서비스 워커 설정

`public/firebase-messaging-sw.js` 파일에서 Firebase 설정을 업데이트하세요:

```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-auth-domain",
  projectId: "your-project-id",
  storageBucket: "your-storage-bucket",
  messagingSenderId: "your-messaging-sender-id",
  appId: "your-app-id"
};
```

## 5. 알림 아이콘 설정

`public/` 폴더에 다음 아이콘 파일들을 추가하세요:

- `icon-192x192.png` (192x192 픽셀)
- `badge-72x72.png` (72x72 픽셀)
- `icon-view.png` (액션 아이콘)
- `icon-close.png` (액션 아이콘)

## 6. 백엔드 API 엔드포인트

FCM 기능을 위해 백엔드에서 다음 API 엔드포인트를 구현해야 합니다:

### FCM 토큰 등록
```
POST /api/v1/user-devices/register
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "device_id": "web_1234567890",
  "fcm_token": "string",
  "os_type": "web",
  "app_version": "1.0.0"
}
```

### FCM 토큰 삭제
```
DELETE /api/v1/user-devices/{device_id}
Authorization: Bearer <access_token>
```

## 7. 사용 방법

### 자동 초기화
- 사용자 로그인 시 자동으로 FCM 토큰 생성 및 백엔드 전송
- 로그아웃 시 토큰 제거

### 수동 제어
```typescript
import { useFCM } from '@/hooks/useFCM';

const MyComponent = () => {
  const { 
    token, 
    permission, 
    isInitialized, 
    messages, 
    unreadCount,
    initializeFCM,
    requestPermission 
  } = useFCM();

  // FCM 초기화
  const handleInitialize = () => {
    initializeFCM();
  };

  // 권한 요청
  const handleRequestPermission = () => {
    requestPermission();
  };

  return (
    <div>
      <p>토큰: {token}</p>
      <p>권한: {permission}</p>
      <p>읽지 않은 메시지: {unreadCount}</p>
      <button onClick={handleInitialize}>FCM 초기화</button>
      <button onClick={handleRequestPermission}>권한 요청</button>
    </div>
  );
};
```

## 8. 메시지 형식

백엔드에서 FCM 메시지를 보낼 때 다음 형식을 사용하세요:

```json
{
  "to": "fcm_token_here",
  "notification": {
    "title": "메시지 제목",
    "body": "메시지 내용",
    "icon": "/icon-192x192.png"
  },
  "data": {
    "type": "info|success|warning|error",
    "url": "/target-page",
    "tag": "message-tag"
  }
}
```

## 9. 테스트

1. FCM 토큰이 생성되었는지 브라우저 콘솔 확인
2. Firebase Console → 클라우드 메시징 → 첫 번째 캠페인 만들기
3. 생성된 토큰을 사용하여 테스트 메시지 전송

## 10. 문제 해결

- **권한 거부**: 브라우저 설정에서 알림 권한을 수동으로 허용
- **토큰 생성 실패**: VAPID 키 및 Firebase 설정 확인
- **서비스 워커 오류**: 브라우저 개발자 도구에서 Service Worker 탭 확인 