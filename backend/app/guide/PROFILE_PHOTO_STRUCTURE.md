# 프로필 사진 저장 구조 가이드

## 변경 사항

### 기존 구조 (년/월 기반)
```
uploads/
└── profile_photos/
    └── 2024/
        └── 01/
            ├── profile_U2500001_abc123.jpg
            ├── profile_U2500002_def456.jpg
            └── profile_U2500003_ghi789.jpg
```

### 새로운 구조 (사용자별 폴더)
```
uploads/
└── profile_photos/
    ├── U2500001/
    │   └── profile_abc123.jpg
    ├── U2500002/
    │   └── profile_def456.jpg
    └── U2500003/
        └── profile_ghi789.jpg
```

## 장점

### 1. 보안 강화
- **접근 제어**: 사용자별 폴더로 다른 사용자의 사진에 접근 불가
- **권한 관리**: 각 사용자는 자신의 폴더만 접근 가능
- **파일 격리**: 사용자 간 파일 충돌 방지

### 2. 관리 편의성
- **사용자별 정리**: 특정 사용자의 모든 사진을 쉽게 찾고 관리
- **자동 정리**: 새 사진 업로드 시 기존 사진 자동 삭제
- **백업/복원**: 사용자별로 개별 백업 가능

### 3. 성능 최적화
- **빠른 검색**: 사용자 코드로 직접 폴더 접근
- **캐싱 효율**: 사용자별 캐싱 전략 적용 가능
- **디스크 I/O**: 필요한 폴더만 접근하여 성능 향상

### 4. 확장성
- **다중 사진 지원**: 향후 사용자당 여러 사진 저장 가능
- **사진 타입별 분류**: 프로필, 갤러리 등 타입별 하위 폴더 구성 가능
- **클라우드 마이그레이션**: 사용자별 단위로 클라우드 저장소 이전 가능

## API 엔드포인트

### 1. 프로필 사진 업로드
```http
POST /api/v1/profile-photos/upload
```
- 파일을 `uploads/profile_photos/{user_code}/` 폴더에 저장
- 기존 사진 자동 삭제
- 최적화된 이미지로 변환 (JPEG, 압축, 크기 조정)

### 2. 사용자별 사진 목록 조회
```http
GET /api/v1/profile-photos/user-photos
```
- 사용자의 모든 프로필 사진 목록 반환
- 파일 정보 (크기, 생성일, 수정일) 포함

### 3. 프로필 사진 정보 조회
```http
GET /api/v1/profile-photos/info
```
- 현재 활성 프로필 사진 정보
- 사용자별 사진 목록 포함

### 4. 프로필 사진 삭제
```http
DELETE /api/v1/profile-photos/delete
```
- 현재 활성 프로필 사진 삭제
- DB에서 URL 제거

## 파일 관리 기능

### 1. 자동 정리
- 새 사진 업로드 시 기존 사진 자동 삭제
- 사용자 폴더 내 중복 파일 방지

### 2. 사용자별 삭제
```python
upload_service.delete_user_profile_photos(user_code)
```
- 사용자의 모든 프로필 사진 삭제
- 폴더 자체 삭제

### 3. 파일 정보 조회
```python
upload_service.get_user_profile_photos(user_code)
```
- 사용자 폴더 내 모든 사진 정보 반환
- 파일 크기, 생성일, 수정일 포함

## 보안 고려사항

### 1. 접근 제어
- 사용자는 자신의 폴더만 접근 가능
- API 레벨에서 사용자 인증 확인
- 파일 경로 검증으로 경로 순회 공격 방지

### 2. 파일 검증
- 허용된 이미지 타입만 업로드 가능
- 파일 크기 제한 (10MB)
- 이미지 크기 제한 (2000x2000)

### 3. 데이터 보호
- EXIF 정보 자동 제거
- 파일명에 사용자 정보 포함하지 않음
- UUID 기반 고유 파일명 생성

## 향후 확장 계획

### 1. 다중 사진 지원
```
uploads/profile_photos/U2500001/
├── profile_main.jpg      # 메인 프로필 사진
├── profile_secondary.jpg # 보조 프로필 사진
└── gallery/              # 갤러리 사진들
    ├── photo1.jpg
    ├── photo2.jpg
    └── photo3.jpg
```

### 2. 클라우드 저장소 연동
- AWS S3, Google Cloud Storage 지원
- 사용자별 버킷/폴더 구조 유지
- CDN 연동으로 성능 향상

### 3. 이미지 최적화
- WebP 포맷 지원
- 썸네일 자동 생성
- Progressive JPEG 지원

## 마이그레이션 가이드

### 기존 파일 이전
```python
# 기존 년/월 구조에서 사용자별 구조로 이전
def migrate_profile_photos():
    for user in get_all_users():
        old_photos = find_old_photos(user.user_code)
        for photo in old_photos:
            move_to_user_folder(photo, user.user_code)
```

### 데이터베이스 업데이트
```sql
-- 프로필 사진 URL 업데이트
UPDATE user_profiles 
SET profile_photo_url = CONCAT('/uploads/profile_photos/', user_code, '/', 
    SUBSTRING_INDEX(profile_photo_url, '/', -1))
WHERE profile_photo_url LIKE '/uploads/profile_photos/%';
```
