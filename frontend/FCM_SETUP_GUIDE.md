# 🔥 Firebase Cloud Messaging (FCM) 설정 가이드 - 최신 v11+ 방식 (JSON 설정)

## 🚨 중요: 현재 설정 상태 및 필요한 작업

### ✅ 이미 완료된 작업:
- FCM 기본 구조 구현 완료
- 백엔드 메시지 타입별 처리 로직 구현 완료 (matching_success, matching_response, matching_timeout)
- 포그라운드/백그라운드 메시지 수신 로직 구현 완료
- 자동 토큰 등록 및 갱신 로직 구현 완료

### ❌ 사용자가 직접 해야 할 작업:

#### 1. Firebase Console에서 설정값 가져오기
1. [Firebase Console](https://console.firebase.google.com/)에서 **omc-push-1491c** 프로젝트 선택
2. 프로젝트 설정 → 일반 탭에서 다음 값들 복사:
   - `apiKey`: "AIzaSy..."로 시작하는 39자리 문자열
   - `messagingSenderId`: 12자리 숫자
   - `appId`: "1:숫자:web:문자열" 형태

#### 2. firebase-config.json 파일 업데이트
`frontend/public/firebase-config.json` 파일의 placeholder 값들을 실제 값으로 교체:

```json
{
  "projectId": "omc-push-1491c",
  "authDomain": "omc-push-1491c.firebaseapp.com",
  "storageBucket": "omc-push-1491c.appspot.com",
  "messagingSenderId": "실제_발신자_ID_입력",
  "appId": "1:실제_발신자_ID:web:실제_웹앱_ID",
  "apiKey": "실제_API_키_입력"
}
```

#### 3. VAPID 키 설정
1. Firebase Console → Cloud Messaging → 웹 푸시 인증서에서 키 쌍 생성
2. `frontend/.env.local` 파일 생성 후 다음 내용 추가:

```env
NEXT_PUBLIC_FIREBASE_VAPID_KEY=실제_VAPID_공개키_입력
```

#### 4. 테스트 방법
1. 개발 서버를 HTTPS로 실행: `npm run dev -- --experimental-https`
2. 브라우저에서 알림 권한 허용
3. 로그인 후 FCM 토큰이 자동으로 백엔드에 등록되는지 확인

### 📱 백엔드와 연동 확인
백엔드에서 다음 타입의 메시지를 보내면 자동으로 처리됩니다:

```json
{
  "notification": {
    "title": "매칭 성공!",
    "body": "새로운 매칭이 성사되었습니다."
  },
  "data": {
    "type": "matching_success",
    "matching_id": "match_123"
  }
}
```

---

## 📋 목차
1. [시스템 요구사항](#시스템-요구사항)
2. [Firebase 프로젝트 설정](#firebase-프로젝트-설정)
3. [설정 방법 선택](#설정-방법-선택)
4. [코드 구조 이해](#코드-구조-이해)
5. [사용 방법](#사용-방법)
6. [백엔드 API 연동](#백엔드-api-연동)
7. [테스트](#테스트)
8. [트러블슈팅](#트러블슈팅)

---

## 1. 시스템 요구사항

### 필수 조건
- ✅ Firebase SDK v11+
- ✅ Next.js 14+
- ✅ React 18+
- ✅ TypeScript 지원
- ✅ HTTPS 환경 (서비스 워커 동작을 위해 필수)

### 지원 브라우저
- Chrome 50+
- Firefox 44+
- Safari 16+
- Edge 17+

---

## 2. Firebase 프로젝트 설정

### 2.1 Firebase Console 설정

1. **Firebase Console** 접속: https://console.firebase.google.com/
2. **프로젝트 선택**: `omc-push-1491c`
3. **프로젝트 설정** → **일반** 탭
4. **내 앱** 섹션에서 **웹 앱** 추가 또는 기존 앱 선택

### 2.2 웹 앱 설정 다운로드

1. **프로젝트 설정** → **일반** 탭
2. **내 앱** 섹션에서 웹 앱 선택
3. **SDK 설정 및 구성** → **구성** 선택
4. **구성 객체** 복사

```javascript
// Firebase Console에서 복사한 구성 객체 예시
const firebaseConfig = {
  apiKey: "AIzaSyDOCAbC123dEf456GhI789jKl012-MnO",
  authDomain: "omc-push-1491c.firebaseapp.com",
  projectId: "omc-push-1491c",
  storageBucket: "omc-push-1491c.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};
```

### 2.3 Cloud Messaging 설정

1. **프로젝트 설정** → **Cloud Messaging** 탭
2. **Web Configuration** 섹션에서:
   - **웹 푸시 인증서** 생성 (VAPID 키)
   - **키 쌍 생성** 클릭
   - **공개 키** 복사 (클라이언트용)

---

## 3. 설정 방법 선택

### 🎯 방법 1: JSON 설정 파일 (권장)

`frontend/public/firebase-config.json` 파일을 생성:

```json
{
  "apiKey": "AIzaSyDOCAbC123dEf456GhI789jKl012-MnO",
  "authDomain": "omc-push-1491c.firebaseapp.com", 
  "projectId": "omc-push-1491c",
  "storageBucket": "omc-push-1491c.appspot.com",
  "messagingSenderId": "123456789012",
  "appId": "1:123456789012:web:abcdef1234567890"
}
```

**장점:**
- ✅ 환경별 설정 관리 용이
- ✅ Git에서 안전하게 관리 가능 (공개 설정이므로)
- ✅ 빌드 시간 단축
- ✅ 런타임 설정 변경 가능

### 🚀 방법 2: Firebase App Hosting 자동 설정 (최신)

Firebase App Hosting을 사용하는 경우 자동으로 설정됩니다:

```javascript
// 설정 없이 바로 사용 가능
import { initializeApp } from 'firebase/app';
const app = initializeApp(); // 자동 설정
```

### 🔧 방법 3: 환경변수 (기존 방식)

`frontend/.env.local` 파일에 VAPID 키만 추가:

```env
# VAPID 키 (필수)
NEXT_PUBLIC_FIREBASE_VAPID_KEY=YOUR_VAPID_PUBLIC_KEY_HERE
```

**현재 구현에서는 자동으로 우선순위에 따라 설정을 로드합니다:**
1. Firebase App Hosting 자동 설정
2. JSON 설정 파일 (`/public/firebase-config.json`)
3. 환경변수 폴백

---

## 4. 코드 구조 이해

### 4.1 핵심 파일들

```
frontend/
├── src/
│   ├── lib/
│   │   └── firebase.ts              # Firebase 초기화 및 유틸리티
│   ├── hooks/
│   │   └── useFCM.ts               # FCM 상태 관리 훅
│   ├── components/
│   │   ├── FCMNotification.tsx     # 알림 UI 컴포넌트
│   │   └── FCMProvider.tsx         # FCM 컨텍스트 제공자
│   └── app/
│       └── api/
│           └── firebase-config/
│               └── route.ts        # 서비스 워커용 설정 API
├── public/
│   └── firebase-messaging-sw.js    # 백그라운드 알림 처리
└── FCM_SETUP_GUIDE.md              # 이 가이드 파일
```

### 4.2 최신 기능들

- **🔄 자동 토큰 갱신**: 토큰 만료 시 자동으로 갱신
- **📡 BroadcastChannel**: 탭 간 실시간 통신
- **🎯 스마트 알림**: 포그라운드/백그라운드 자동 감지
- **📱 크로스 플랫폼**: 모바일, 데스크톱 브라우저 모두 지원
- **🔐 보안 강화**: 동적 설정 로딩으로 키 보안 강화

---

## 5. 사용 방법

### 5.1 기본 사용법

```tsx
import { useFCM } from '@/hooks/useFCM';

function MyComponent() {
  const { 
    token, 
    permission, 
    isInitialized, 
    messages, 
    unreadCount,
    requestPermission,
    markAsRead,
    clearAllMessages 
  } = useFCM();

  const handleEnableNotifications = async () => {
    const granted = await requestPermission();
    if (granted) {
      console.log('알림 권한 허용됨');
    }
  };

  return (
    <div>
      <h2>알림 상태</h2>
      <p>권한: {permission}</p>
      <p>읽지 않은 메시지: {unreadCount}</p>
      
      {permission !== 'granted' && (
        <button onClick={handleEnableNotifications}>
          알림 권한 요청
        </button>
      )}
      
      {messages.map(msg => (
        <div key={msg.id} onClick={() => markAsRead(msg.id)}>
          <h3>{msg.title}</h3>
          <p>{msg.body}</p>
        </div>
      ))}
    </div>
  );
}
```

### 5.2 Provider 설정

```tsx
// app/layout.tsx
import { FCMProvider } from '@/components/FCMProvider';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>
        <FCMProvider>
          {children}
        </FCMProvider>
      </body>
    </html>
  );
}
```

---

## 6. 백엔드 API 연동

### 6.1 필수 API 엔드포인트

백엔드에서 다음 API 엔드포인트를 구현해야 합니다:

#### FCM 토큰 등록
```http
POST /api/v1/user-devices/register
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "device_id": "web_1234567890_abcdef",
  "fcm_token": "string",
  "os_type": "web",
  "app_version": "1.0.0"
}
```

**응답:**
```json
{
  "device_id": 123,
  "fcm_token": "registered_token",
  "created_at": "2024-01-01T00:00:00Z"
}
```

#### FCM 토큰 삭제
```http
DELETE /api/v1/user-devices/{device_id}
Authorization: Bearer <access_token>
```

### 6.2 백엔드 푸시 전송 예시

```python
# Python (FastAPI) 예시
from firebase_admin import messaging

def send_push_notification(fcm_token: str, title: str, body: str):
    message = messaging.Message(
        notification=messaging.Notification(
            title=title,
            body=body,
        ),
        data={
            'url': '/dashboard',
            'type': 'matching',
        },
        token=fcm_token,
    )
    
    response = messaging.send(message)
    return response
```

---

## 7. 테스트

### 7.1 개발 환경에서 테스트

1. **HTTPS 설정**: 
   ```bash
   npm run dev -- --experimental-https
   ```

2. **알림 권한 요청**:
   - 브라우저에서 알림 권한 허용

3. **Firebase Console에서 테스트**:
   - Firebase Console → Cloud Messaging → 캠페인 작성
   - 단일 기기 테스트

### 7.2 프로덕션 환경 테스트

1. **배포 후 테스트**:
   - HTTPS 환경에서만 동작
   - 서비스 워커 등록 확인

2. **다양한 시나리오 테스트**:
   - 포그라운드 알림 수신
   - 백그라운드 알림 수신
   - 탭 간 동기화
   - 알림 클릭 동작

---

## 8. 트러블슈팅

### 8.1 자주 발생하는 문제

#### 🔴 서비스 워커 등록 실패
```
해결: HTTPS 환경에서 테스트하세요
```

#### 🔴 FCM 토큰 생성 실패
```
해결: 
1. 알림 권한 확인
2. VAPID 키 확인
3. 네트워크 상태 확인
```

#### 🔴 백그라운드 알림 미수신
```
해결:
1. 서비스 워커 등록 상태 확인
2. Firebase 설정 확인
3. 브라우저 알림 설정 확인
```

### 8.2 디버깅 방법

#### 브라우저 개발자 도구 활용
```javascript
// 콘솔에서 FCM 상태 확인
console.log('Service Worker:', navigator.serviceWorker);
console.log('Notification Permission:', Notification.permission);

// 서비스 워커 등록 상태 확인
navigator.serviceWorker.getRegistrations().then(registrations => {
  console.log('등록된 서비스 워커:', registrations);
});
```

#### 서비스 워커 디버깅
1. 개발자 도구 → Application → Service Workers
2. 서비스 워커 상태 및 로그 확인

---

## 9. 최적화 팁

### 9.1 성능 최적화

- **지연 로딩**: 필요한 시점에만 FCM 초기화
- **메모리 관리**: 컴포넌트 언마운트 시 리스너 해제
- **배치 처리**: 여러 알림을 한번에 처리

### 9.2 사용자 경험 개선

- **점진적 권한 요청**: 적절한 시점에 권한 요청
- **명확한 안내**: 알림의 목적과 이점 설명
- **설정 옵션**: 사용자가 알림 타입 선택 가능

---

## 10. 업데이트 내역

### v11+ 최신 방식 (2024)
- ✅ Firebase SDK v11 지원
- ✅ BroadcastChannel 통신
- ✅ 동적 설정 로딩
- ✅ 개선된 에러 처리
- ✅ 크로스 탭 동기화

### 이전 방식 (v9)
- ❌ 하드코딩된 설정
- ❌ 제한적인 브라우저 지원
- ❌ 단순한 알림 처리

---

## 📞 지원

문제가 발생하면 다음을 확인하세요:

1. **Firebase 문서**: https://firebase.google.com/docs/cloud-messaging
2. **브라우저 지원**: https://caniuse.com/?search=push%20notifications
3. **서비스 워커**: https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API

---

**🎉 설정 완료! 이제 실시간 푸시 알림을 받을 수 있습니다.** 