# OMC 회원가입 가이드

## 📋 개요

OMC 회원가입 프로세스와 새로 추가된 기능들에 대한 상세 가이드입니다.

### 🆕 최신 업데이트 (2024-01-15)
- **연락처 기반 지인 매칭 배제**: 회원가입 시 연락처 업로드로 지인 매칭 방지
- **프로필 사진 업로드**: 회원가입 과정에서 프로필 사진 업로드 기능

---

## 🔄 **회원가입 플로우**

```
1. 기본 정보 입력 → 2. 프로필 사진 업로드 → 3. 연락처 업로드 → 4. 설문조사 → 5. 랜덤 통화 동의 → 6. 완료
```

---

## **1단계: 기본 정보 입력**

### **API**: `POST /api/v1/auth/signup`

#### **요청 데이터**
```json
{
  "user_id": "testuser",
  "password": "password123",
  "name": "홍길동",
  "nickname": "hong123",
  "phone_number": "01012345678",
  "gender": "male",
  "birthdate": "1990-01-01",
}
```

#### **응답 데이터**
```json
{
  "success": true,
  "user_code": "U2500001",
  "message": "회원가입이 완료되었습니다."
}
```

---

## **2단계: 프로필 사진 업로드**

### **API**: `POST /api/v1/profile-photos/upload`

#### **호출 시점**
- 회원가입 완료 후 프로필 사진 업로드 화면
- 기존 사용자의 프로필 사진 변경

#### **요청 데이터**
```javascript
// FormData 사용
const formData = new FormData();
formData.append('file', file); // 이미지 파일
```

#### **응답 데이터**
```json
{
  "success": true,
  "message": "프로필 사진이 성공적으로 업로드되었습니다.",
  "file_url": "/uploads/profile_photos/U2500001/profile_abc123.jpg",
  "file_size": 1024000,
  "filename": "profile_abc123.jpg"
}
```

#### **프론트엔드 구현 예시**
```javascript
const uploadProfilePhoto = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await httpAuth.postFile('/api/v1/profile-photos/upload', formData);
    
    if (response.data.success) {
      console.log('프로필 사진 업로드 성공:', response.data.file_url);
      return response.data;
    }
  } catch (error) {
    console.error('프로필 사진 업로드 실패:', error);
  }
};
```

#### **파일 저장 구조**
```
uploads/
└── profile_photos/
    └── U2500001/
        └── profile_abc123.jpg
```

---

## **3단계: 연락처 업로드 (지인 매칭 배제)**

### **API**: `POST /api/v1/contacts/upload`

#### **호출 시점**
- 회원가입 완료 후 연락처 업로드 화면
- 매칭 시작 전 지인 배제 설정

#### **요청 데이터**
```json
{
  "contacts": [
    {
      "recordID": "1",
      "displayName": "홍길동",
      "phoneNumbers": [
        {
          "label": "mobile",
          "number": "01012345678"
        }
      ]
    },
    {
      "recordID": "2",
      "displayName": "김철수",
      "phoneNumbers": [
        {
          "label": "mobile",
          "number": "01087654321"
        }
      ]
    }
  ]
}
```

#### **응답 데이터**
```json
{
  "success": true,
  "message": "연락처 정보가 성공적으로 저장되었습니다.",
  "statistics": {
    "total_contacts": 150,
    "total_phone_numbers": 200,
    "known_app_users": 5,
    "last_updated": "2024-01-15T10:30:00Z"
  }
}
```

#### **프론트엔드 구현 예시**
```javascript
const uploadContacts = async (contacts) => {
  try {
    const response = await httpAuth.post('/api/v1/contacts/upload', {
      contacts: contacts
    });
    
    if (response.data.success) {
      console.log('연락처 업로드 성공:', response.data.statistics);
      return response.data;
    }
  } catch (error) {
    console.error('연락처 업로드 실패:', error);
  }
};

// React Native 연락처 권한 요청 예시
const requestContactsPermission = async () => {
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
      {
        title: "연락처 접근 권한",
        message: "지인 매칭을 방지하기 위해 연락처 정보가 필요합니다.",
        buttonNeutral: "나중에",
        buttonNegative: "거부",
        buttonPositive: "허용"
      }
    );
    
    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
      const contacts = await Contacts.getAll();
      await uploadContacts(contacts);
    }
  } catch (error) {
    console.error('연락처 권한 요청 실패:', error);
  }
};
```

---

## **4단계: 설문조사 (20문 20답)**

### **API**: `POST /api/v1/survey/submit-answers`

#### **호출 시점**
- 연락처 업로드 완료 후 설문조사 화면
- 매칭 알고리즘을 위한 성격 분석

#### **요청 데이터**
```json
{
  "answers": [
    {
      "question_id": 1,
      "selected_option_id": 61
    },
    {
      "question_id": 2,
      "selected_option_id": 64
    }
    // ... 총 20개 질문
  ]
}
```

#### **응답 데이터**
```json
{
  "success": true,
  "message": "설문조사가 완료되었습니다.",
  "psychological_vector": {
    "similarity_vector": [0.8, 0.6, 0.9, ...],
    "complementarity_vector": [0.7, 0.5, 0.8, ...],
    "balance_vector": [0.6, 0.7, 0.5, ...],
    "lifestyle_vector": [0.8, 0.6, 0.7, ...]
  }
}
```

---

## **5단계: 랜덤 통화 동의**

### **API**: `PATCH /api/v1/users/random-call-consent`

#### **요청 데이터**
```json
{
  "consent": true
}
```

#### **응답 데이터**
```json
{
  "success": true,
  "message": "랜덤전화 동의 상태가 변경되었습니다."
}
```

#### **설명**
- 회원가입 마지막 단계에서 랜덤 통화 참여 동의 여부를 선택
- `true`: 랜덤 통화 참여 동의
- `false`: 랜덤 통화 참여 거부 (기본값)

---

## **6단계: 회원가입 완료**

### **완료 상태 확인**
```javascript
const checkSignupStatus = async () => {
  try {
    const response = await httpAuth.get('/api/v1/mypage/profile');
    
    if (response.data.signup_stage >= 3) {
      console.log('회원가입 완료');
      // 메인 화면으로 이동
      navigate('/main');
    } else {
      console.log('회원가입 진행 중');
      // 해당 단계로 이동
      navigate(`/signup/step${response.data.signup_stage}`);
    }
  } catch (error) {
    console.error('회원가입 상태 확인 실패:', error);
  }
};
```

---

## 🔧 **추가 API 엔드포인트**

### **연락처 통계 조회**
```javascript
// GET /api/v1/contacts/statistics
const getContactStatistics = async () => {
  const response = await httpAuth.get('/api/v1/contacts/statistics');
  return response.data;
};
```

### **연락처 비활성화**
```javascript
// DELETE /api/v1/contacts/deactivate
const deactivateContacts = async () => {
  const response = await httpAuth.delete('/api/v1/contacts/deactivate');
  return response.data;
};
```

### **프로필 사진 정보 조회**
```javascript
// GET /api/v1/profile-photos/info
const getProfilePhotoInfo = async () => {
  const response = await httpAuth.get('/api/v1/profile-photos/info');
  return response.data;
};
```

### **사용자별 사진 목록 조회**
```javascript
// GET /api/v1/profile-photos/user-photos
const getUserPhotos = async () => {
  const response = await httpAuth.get('/api/v1/profile-photos/user-photos');
  return response.data;
};
```

---

## 🛡️ **보안 고려사항**

### **연락처 데이터 보호**
- 연락처 정보는 해시화하여 저장
- 전화번호 정규화 후 매칭 배제
- 사용자 동의 기반 데이터 처리

### **프로필 사진 보안**
- 사용자별 폴더 구조로 접근 제어
- 파일 타입 및 크기 검증
- EXIF 정보 자동 제거

### **개인정보 보호**
- GDPR 및 개인정보보호법 준수
- 데이터 암호화 저장
- 접근 권한 관리

---

## 📱 **React Native 구현 예시**

### **연락처 권한 및 업로드**
```javascript
import Contacts from 'react-native-contacts';
import { PermissionsAndroid } from 'react-native';

const handleContactUpload = async () => {
  try {
    // 권한 요청
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_CONTACTS
    );
    
    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
      // 연락처 가져오기
      const contacts = await Contacts.getAll();
      
      // 서버에 업로드
      const response = await uploadContacts(contacts);
      
      if (response.success) {
        Alert.alert('성공', '연락처가 업로드되었습니다.');
      }
    }
  } catch (error) {
    Alert.alert('오류', '연락처 업로드에 실패했습니다.');
  }
};
```

### **프로필 사진 업로드**
```javascript
import { launchImageLibrary } from 'react-native-image-picker';

const handlePhotoUpload = async () => {
  try {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      maxWidth: 800,
      maxHeight: 800,
      quality: 0.8,
    });
    
    if (result.assets && result.assets[0]) {
      const file = result.assets[0];
      const response = await uploadProfilePhoto(file);
      
      if (response.success) {
        Alert.alert('성공', '프로필 사진이 업로드되었습니다.');
      }
    }
  } catch (error) {
    Alert.alert('오류', '프로필 사진 업로드에 실패했습니다.');
  }
};
```
