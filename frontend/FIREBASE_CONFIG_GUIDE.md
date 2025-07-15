# 🔥 Firebase 설정값 가져오기 가이드

Firebase Console에서 `firebase-config.json` 파일에 필요한 각 설정값을 어디서 가져올 수 있는지 자세히 설명합니다.

## 📍 Firebase Console 접속
1. https://console.firebase.google.com/ 접속
2. **omc-push-1491c** 프로젝트 선택
3. 좌측 상단의 **⚙️ 설정** → **프로젝트 설정** 클릭

---

## 📋 설정값별 가져오기 방법

### 1. `projectId` (프로젝트 ID)
```json
"projectId": "omc-push-1491c"
```
- **위치**: 프로젝트 설정 → 일반 탭 → 프로젝트 ID
- **상태**: ✅ 이미 확정됨 (변경 불필요)
- **설명**: Firebase 프로젝트의 고유 식별자

### 2. `apiKey` (웹 API 키)
```json
"apiKey": "AIzaSyDOCAbC123dEf456GhI789jKl012-MnO"
```
- **위치**: 프로젝트 설정 → 일반 탭 → 내 앱 → 웹 앱 → **웹 API 키**
- **형태**: `AIzaSy`로 시작하는 39자리 문자열
- **예시**: `AIzaSyDOCAbC123dEf456GhI789jKl012-MnO`

### 3. `authDomain` (인증 도메인)
```json
"authDomain": "omc-push-1491c.firebaseapp.com"
```
- **위치**: 자동 생성됨
- **형태**: `{projectId}.firebaseapp.com`
- **상태**: ✅ 이미 확정됨 (변경 불필요)

### 4. `storageBucket` (스토리지 버킷)
```json
"storageBucket": "omc-push-1491c.appspot.com"
```
- **위치**: 자동 생성됨
- **형태**: `{projectId}.appspot.com`
- **상태**: ✅ 이미 확정됨 (변경 불필요)

### 5. `messagingSenderId` (메시징 발신자 ID)
```json
"messagingSenderId": "123456789012"
```
- **위치**: 프로젝트 설정 → **Cloud Messaging** 탭 → 프로젝트 사용자 인증 정보
- **형태**: 12자리 숫자 (문자열로 저장)
- **예시**: `"123456789012"`

### 6. `appId` (앱 ID)
```json
"appId": "1:123456789012:web:abcdef1234567890"
```
- **위치**: 프로젝트 설정 → 일반 탭 → 내 앱 → 웹 앱 → **앱 ID**
- **형태**: `1:{messagingSenderId}:web:{webAppId}`
- **예시**: `1:123456789012:web:abcdef1234567890`

---

## 🎯 쉬운 방법: 구성 객체 전체 복사

### 방법 1: SDK 스니펫에서 복사
1. 프로젝트 설정 → 일반 탭
2. **내 앱** 섹션에서 웹 앱 선택
3. **SDK 설정 및 구성** 섹션에서 **구성** 선택
4. **구성 객체** 전체를 복사해서 `firebase-config.json`에 붙여넣기

```javascript
// Firebase Console에서 복사한 구성 객체 (이런 형태로 제공됨)
const firebaseConfig = {
  apiKey: "AIzaSyDOCAbC123dEf456GhI789jKl012-MnO",
  authDomain: "omc-push-1491c.firebaseapp.com",
  projectId: "omc-push-1491c",
  storageBucket: "omc-push-1491c.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};
```

### 방법 2: 웹 앱 추가 시 표시되는 설정
웹 앱을 처음 추가할 때 나타나는 설정 화면에서도 동일한 구성 객체를 확인할 수 있습니다.

---

## 🔑 추가 필요한 VAPID 키

FCM 푸시 알림을 위해서는 VAPID 키도 필요합니다:

### VAPID 공개 키 (환경변수)
```env
NEXT_PUBLIC_FIREBASE_VAPID_KEY=YOUR_VAPID_PUBLIC_KEY_HERE
```

**가져오는 방법:**
1. 프로젝트 설정 → **Cloud Messaging** 탭
2. **웹 구성** 섹션에서 **웹 푸시 인증서** 찾기
3. 키 쌍이 없으면 **키 쌍 생성** 클릭
4. **공개 키** 복사 (약 65자리 문자열)

---

## 📝 실제 설정 적용 예시

### 완성된 `firebase-config.json` 예시:
```json
{
  "projectId": "omc-push-1491c",
  "appId": "1:123456789012:web:abcdef1234567890",
  "storageBucket": "omc-push-1491c.appspot.com",
  "apiKey": "AIzaSyDOCAbC123dEf456GhI789jKl012-MnO",
  "authDomain": "omc-push-1491c.firebaseapp.com",
  "messagingSenderId": "123456789012"
}
```

### 완성된 `.env.local` 예시:
```env
NEXT_PUBLIC_FIREBASE_VAPID_KEY=BKn1234567890abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ123
```

---

## 🚨 주의사항

### ✅ 안전한 설정 (공개 가능)
- `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`
- 이 값들은 클라이언트용이므로 공개되어도 안전합니다
- Git에 커밋해도 됩니다

### ❌ 주의할 설정 (비공개)
- **서비스 계정 JSON 파일** (백엔드 전용)
- **FCM 서버 키** (백엔드 전용)
- **비공개 키** (백엔드 전용)

⚠️ 절대 클라이언트 코드에 서버용 비공개 키를 포함하지 마세요!

---

## 📞 문제 해결

### 설정값을 찾을 수 없는 경우:
1. Firebase 프로젝트에 웹 앱이 추가되었는지 확인
2. 프로젝트 권한이 있는지 확인
3. 올바른 프로젝트에 접속했는지 확인

### 웹 앱이 없는 경우:
1. 프로젝트 설정 → 일반 탭
2. **앱 추가** → **웹** 선택
3. 앱 이름 입력 후 등록
4. 표시되는 설정값 복사

---

**🎉 이제 Firebase Console에서 정확한 설정값을 가져올 수 있습니다!** 