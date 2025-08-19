# OMC Backend API 연동 가이드

## 📋 개요

OMC 백엔드 서버가 Cloudflare Tunnel을 통해 외부에서 접근 가능하도록 설정이 완료되었습니다.

## 🌐 API Base URL

```
https://omc249k.com
```

## 📚 API 문서

### Swagger UI
```
https://omc249k.com/docs
```

### OpenAPI JSON Schema
```
https://omc249k.com/openapi.json
```

## 🔧 환경 설정

### 환경 변수 설정
```javascript
// .env.local 또는 .env 파일
NEXT_PUBLIC_API_URL=https://omc249k.com
```

## 🚀 API 호출 방식

### 1. 인증이 불필요한 API (로그인, 회원가입 등)
```javascript
import { http } from '@/lib/httpClient';

// GET 요청
const response = await http.get('/api/v1/master/location-types');

// POST 요청
const response = await http.post('/api/v1/auth/login', {
  user_id: 'testuser',
  password: 'password123',
  device_info: navigator.userAgent
});
```

### 2. 인증이 필요한 API (사용자 정보, 매칭 등)
```javascript
import { httpAuth } from '@/lib/httpClient';

// GET 요청
const response = await httpAuth.get('/api/v1/mypage/U2400001');

// POST 요청
const response = await httpAuth.post('/api/v1/oneonone-matching/find-matches', {
  user_code: 'U2400001',
  min_score: 0.5,
  max_candidates: 10
});

// 파일 업로드
const formData = new FormData();
formData.append('document_type', 'family_register');
formData.append('file', file);
const response = await httpAuth.postFile('/api/v1/document-verification/upload', formData);
```

## 🔐 인증 시스템

### 토큰 관리
- **토큰 저장**: `sessionStorage`에 자동 저장
- **토큰 갱신**: 401 에러 시 자동으로 refresh token으로 갱신
- **토큰 만료**: 자동 로그아웃 및 로그인 페이지 리다이렉트

### 로그인 예시
```javascript
import { login } from '@/app/login/api/login';

const handleLogin = async (credentials) => {
  try {
    const authData = await login({
      id: credentials.userId,
      password: credentials.password
    });
    
    // 로그인 성공 시 자동으로 토큰이 저장됨
    console.log('로그인 성공:', authData);
  } catch (error) {
    console.error('로그인 실패:', error.message);
  }
};
```

## 📱 연락처 관리 (지인 매칭 배제)

### 연락처 업로드
```javascript
import { httpAuth } from '@/lib/httpClient';

const uploadContacts = async (contacts) => {
  try {
    const response = await httpAuth.post('/api/v1/contacts/upload', {
      contacts: contacts
    });
    
    console.log('연락처 업로드 성공:', response.data);
    return response.data;
  } catch (error) {
    console.error('연락처 업로드 실패:', error);
  }
};

// 사용 예시
const contacts = [
  {
    recordID: "1",
    displayName: "홍길동",
    phoneNumbers: [
      {
        label: "mobile",
        number: "01012345678"
      }
    ]
  }
];

await uploadContacts(contacts);
```

### 연락처 통계 조회
```javascript
const getContactStatistics = async () => {
  try {
    const response = await httpAuth.get('/api/v1/contacts/statistics');
    console.log('연락처 통계:', response.data);
    return response.data;
  } catch (error) {
    console.error('통계 조회 실패:', error);
  }
};
```

### 연락처 비활성화
```javascript
const deactivateContacts = async () => {
  try {
    const response = await httpAuth.delete('/api/v1/contacts/deactivate');
    console.log('연락처 비활성화 완료:', response.data);
    return response.data;
  } catch (error) {
    console.error('연락처 비활성화 실패:', error);
  }
};
```

## 📸 프로필 사진 관리

### 프로필 사진 업로드
```javascript
const uploadProfilePhoto = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await httpAuth.postFile('/api/v1/profile-photos/upload', formData);
    console.log('프로필 사진 업로드 성공:', response.data);
    return response.data;
  } catch (error) {
    console.error('프로필 사진 업로드 실패:', error);
  }
};

// 사용 예시
const handlePhotoUpload = async (event) => {
  const file = event.target.files[0];
  if (file) {
    const result = await uploadProfilePhoto(file);
    if (result.success) {
      // 업로드 성공 처리
      console.log('업로드된 파일 URL:', result.file_url);
    }
  }
};
```

### 사용자별 사진 목록 조회
```javascript
const getUserPhotos = async () => {
  try {
    const response = await httpAuth.get('/api/v1/profile-photos/user-photos');
    console.log('사용자 사진 목록:', response.data);
    return response.data;
  } catch (error) {
    console.error('사진 목록 조회 실패:', error);
  }
};
```

### 프로필 사진 정보 조회
```javascript
const getProfilePhotoInfo = async () => {
  try {
    const response = await httpAuth.get('/api/v1/profile-photos/info');
    console.log('프로필 사진 정보:', response.data);
    return response.data;
  } catch (error) {
    console.error('프로필 사진 정보 조회 실패:', error);
  }
};
```

### 프로필 사진 삭제
```javascript
const deleteProfilePhoto = async () => {
  try {
    const response = await httpAuth.delete('/api/v1/profile-photos/delete');
    console.log('프로필 사진 삭제 완료:', response.data);
    return response.data;
  } catch (error) {
    console.error('프로필 사진 삭제 실패:', error);
  }
};
```

## 📊 주요 API 엔드포인트

### 인증
- `POST /api/v1/auth/login` - 로그인

### 연락처 관리 (지인 매칭 배제)
- `POST /api/v1/contacts/upload` - 연락처 업로드
- `GET /api/v1/contacts/statistics` - 연락처 통계 조회
- `DELETE /api/v1/contacts/deactivate` - 연락처 정보 비활성화

### 프로필 사진 관리
- `POST /api/v1/profile-photos/upload` - 프로필 사진 업로드
- `GET /api/v1/profile-photos/user-photos` - 사용자별 사진 목록 조회
- `GET /api/v1/profile-photos/info` - 프로필 사진 정보 조회
- `DELETE /api/v1/profile-photos/delete` - 프로필 사진 삭제
- `POST /api/v1/auth/refresh` - 토큰 갱신
- `POST /api/v1/auth/verify` - 토큰 검증

### 사용자
- `POST /api/v1/users/signup` - 회원가입
- `GET /api/v1/users/{user_code}` - 사용자 정보 조회
- `POST /api/v1/users/check-id` - 아이디 중복 체크

### 마스터 데이터
- `GET /api/v1/master/location-types` - 지역 목록
- `GET /api/v1/master/job-categories` - 직업 목록
- `GET /api/v1/master/education-levels` - 학력 목록

### 매칭
- `POST /api/v1/oneonone-matching/find-matches` - 1:1 매칭
- `POST /api/v1/psychological-matching/recommendations` - 심리학적 매칭

### 마이페이지
- `GET /api/v1/mypage/{user_code}` - 마이페이지 정보
- `PUT /api/v1/mypage/{user_code}/profile` - 프로필 업데이트
- `GET /api/v1/mypage/{user_code}/heart-history` - 하트 거래 내역

### 통화
- `POST /api/v1/random-calls/start-matching` - 랜덤 통화 시작
- `POST /api/v1/random-calls/cancel-matching` - 통화 취소
- `POST /api/v1/random-calls/update-status` - 통화 상태 업데이트

### 설문조사
- `GET /api/v1/survey/questions` - 설문 질문 조회
- `POST /api/v1/survey/answers` - 설문 답변 제출

### 문서 검증
- `POST /api/v1/document-verification/upload` - 문서 업로드
- `GET /api/v1/document-verification/status/{document_id}` - 문서 상태 조회

## 🎯 사용 예시

### React Hook 예시
```javascript
import { useState, useEffect } from 'react';
import { httpAuth } from '@/lib/httpClient';

const useUserProfile = (userCode) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await httpAuth.get(`/api/v1/mypage/${userCode}`);
        setProfile(response.data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    if (userCode) {
      fetchProfile();
    }
  }, [userCode]);

  return { profile, loading, error };
};
```

### 컴포넌트에서 사용
```javascript
import { httpAuth } from '@/lib/httpClient';

const MatchingComponent = () => {
  const handleFindMatches = async () => {
    try {
      const response = await httpAuth.post('/api/v1/oneonone-matching/find-matches', {
        user_code: 'U2400001',
        min_score: 0.5,
        max_candidates: 5
      });
      
      console.log('매칭 결과:', response.data);
    } catch (error) {
      console.error('매칭 실패:', error);
    }
  };

  return (
    <button onClick={handleFindMatches}>
      매칭 시작
    </button>
  );
};
```

## 🚨 에러 처리

### 자동 에러 처리
- **401 에러**: 자동 토큰 갱신 시도 → 실패 시 로그인 페이지 리다이렉트
- **400 에러**: 잘못된 요청
- **403 에러**: 권한 없음
- **404 에러**: 리소스를 찾을 수 없음
- **500 에러**: 서버 오류

### 수동 에러 처리
```javascript
try {
  const response = await httpAuth.get('/api/v1/mypage/U2400001');
  // 성공 처리
} catch (error) {
  if (error.response?.status === 401) {
    // 인증 실패 처리
  } else if (error.response?.status === 404) {
    // 리소스 없음 처리
  } else {
    // 기타 에러 처리
  }
}
```

## 🔧 개발 도구

### API 테스트
- **Swagger UI**: `https://omc249k.com/docs`
- **브라우저 개발자 도구**: Network 탭에서 요청/응답 확인

### 디버깅
```javascript
// 개발 환경에서 자동 로깅
console.log('API Request:', url, data);
console.log('API Response:', response.data);
```

## 📞 지원

API 연동 관련 문의사항이 있으시면 백엔드 개발팀에 연락해주세요.

---

**마지막 업데이트**: 2025-08-10  
**API 버전**: v1  
**Base URL**: `https://omc249k.com`
