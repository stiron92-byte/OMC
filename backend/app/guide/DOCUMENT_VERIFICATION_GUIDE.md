# 서류 검증 시스템 가이드

## 목차
1. [시스템 개요](#시스템-개요)
2. [아키텍처](#아키텍처)
3. [데이터베이스 모델](#데이터베이스-모델)
4. [API 엔드포인트](#api-엔드포인트)
5. [보안 및 감사](#보안-및-감사)
6. [배포 및 운영](#배포-및-운영)
7. [테스트 가이드](#테스트-가이드)
8. [문제 해결](#문제-해결)

## 시스템 개요

### 목적
OMC 플랫폼에서 사용자 신원 확인을 위한 정부 발급 서류 검증 시스템

### 주요 기능
- 서류 파일 업로드 (PDF, 이미지)
- OCR/PDF 파싱을 통한 발급번호 추출
- 정부 API 연동 진위확인
- 자동 파일 삭제 및 보안 관리
- 상세 감사 로그 및 보안 모니터링

### 지원 서류 타입
- `RESIDENT_REGISTRATION`: 주민등록등본
- `FAMILY_RELATION`: 가족관계증명서
- `MARRIAGE_RELATION`: 혼인관계증명서
- `INCOME_PROOF`: 소득증명서
- `EMPLOYMENT_PROOF`: 재직증명서

## 아키텍처

### 시스템 구성도
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   Database      │
│   (React)       │───▶│   (FastAPI)     │───▶│   (PostgreSQL)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   File Storage  │
                       │   (Local/S3)    │
                       └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   Celery        │
                       │   (Background)  │
                       └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   Redis         │
                       │   (Cache/Queue) │
                       └─────────────────┘
```

### 처리 흐름
1. **파일 업로드**: 사용자가 서류 파일 업로드
2. **유효성 검사**: 파일 형식, 크기, MIME 타입 검증
3. **파일 저장**: 안전한 경로에 파일 저장
4. **OCR/PDF 파싱**: 발급번호 및 QR 코드 추출
5. **진위확인**: 정부 API 호출하여 서류 진위 확인
6. **결과 처리**: 검증 결과 저장 및 사용자 알림
7. **자동 삭제**: 설정된 기간 후 파일 자동 삭제

## 데이터베이스 모델

### UserDocuments 테이블
```sql
CREATE TABLE user_documents (
    id SERIAL PRIMARY KEY,
    document_id VARCHAR(100) UNIQUE NOT NULL,
    user_code VARCHAR(50) NOT NULL,
    document_type VARCHAR(50) NOT NULL,
    document_status VARCHAR(20) NOT NULL,
    original_filename VARCHAR(255),
    file_path VARCHAR(500),
    file_size VARCHAR(20),
    mime_type VARCHAR(100),
    extracted_issue_number VARCHAR(100),
    extracted_qr_code TEXT,
    verification_result TEXT,
    rejection_reason TEXT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    verification_at TIMESTAMP,
    expires_at TIMESTAMP,
    file_deleted_at TIMESTAMP,
    deleted_at TIMESTAMP
);
```

### DocumentVerificationLog 테이블
```sql
CREATE TABLE document_verification_log (
    id SERIAL PRIMARY KEY,
    log_id VARCHAR(100) UNIQUE NOT NULL,
    user_code VARCHAR(50) NOT NULL,
    document_id VARCHAR(100),
    action VARCHAR(50) NOT NULL,
    action_detail TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## API 엔드포인트

### 1. 서류 업로드
```http
POST /api/v1/document-verification/upload
Content-Type: multipart/form-data
Authorization: Bearer <token>

Parameters:
- file: 업로드할 서류 파일
- document_type: 서류 타입 (enum)
```

**응답 예시:**
```json
{
  "success": true,
  "message": "서류가 성공적으로 업로드되었습니다.",
  "document_id": "DOC_20241201_120000_abc123",
  "status": "uploaded",
  "verification_result": {
    "status": "verified",
    "issue_number": "A1234567890",
    "verification_details": {...}
  }
}
```

### 2. 서류 상태 조회
```http
GET /api/v1/document-verification/status/{document_id}
Authorization: Bearer <token>
```

### 3. 서류 목록 조회
```http
GET /api/v1/document-verification/list
Authorization: Bearer <token>
```

### 4. 서류 삭제
```http
DELETE /api/v1/document-verification/delete/{document_id}
Authorization: Bearer <token>
```

### 5. 검증 로그 조회 (관리자)
```http
GET /api/v1/document-verification/logs?document_id={id}&limit=100
Authorization: Bearer <admin_token>
```

## 보안 및 감사

### 보안 기능
1. **파일 검증**: 확장자, MIME 타입, 크기 검사
2. **액세스 제어**: JWT 토큰 기반 인증
3. **파일 격리**: 안전한 업로드 디렉토리
4. **자동 삭제**: 만료 시간 후 자동 파일 삭제
5. **감사 로그**: 모든 활동 상세 기록

### 감사 로그 항목
- 파일 업로드/다운로드
- 검증 성공/실패
- 파일 삭제
- 관리자 액세스
- 보안 이벤트

### 보안 모니터링
- 빠른 연속 요청 탐지
- 다중 실패 시도 감지
- 의심스러운 패턴 분석
- 대용량 파일 업로드 모니터링

## 배포 및 운영

### 필수 의존성
```bash
# Python 패키지
pip install fastapi sqlalchemy psycopg2-binary
pip install celery redis
pip install PyMuPDF opencv-python pillow easyocr
pip install aiofiles pyzbar

# 시스템 패키지
sudo apt-get install tesseract-ocr
sudo apt-get install libzbar0
```

### 환경 변수
```bash
# 데이터베이스
DATABASE_URL=postgresql://user:pass@localhost/omc_db

# Redis
REDIS_URL=redis://localhost:6379/0

# 파일 저장
UPLOAD_DIR=/app/uploads/documents
MAX_FILE_SIZE=10485760  # 10MB

# 보안
SECRET_KEY=your-secret-key
ALGORITHM=HS256

# 정부 API (실제 운영시 설정)
GOV_API_BASE_URL=https://api.gov.kr
GOV_API_KEY=your-api-key
```

### Docker 설정
```dockerfile
# Dockerfile
FROM python:3.9-slim

# 시스템 의존성 설치
RUN apt-get update && apt-get install -y \
    tesseract-ocr \
    libzbar0 \
    libgl1-mesa-glx \
    libglib2.0-0

# 애플리케이션 코드
COPY . /app
WORKDIR /app

# Python 의존성 설치
RUN pip install -r requirements.txt

# 업로드 디렉토리 생성
RUN mkdir -p /app/uploads/documents

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Celery 워커 실행
```bash
# 백그라운드 태스크 워커
celery -A app.services.celery_tasks worker --loglevel=info

# 스케줄러 (주기적 작업)
celery -A app.services.celery_tasks beat --loglevel=info
```

## 테스트 가이드

### 단위 테스트
```python
# test_document_verification.py
import pytest
from app.services.document_verification_service import DocumentVerificationService

@pytest.fixture
def mock_file():
    # 테스트용 파일 객체 생성
    pass

def test_file_validation(mock_file):
    service = DocumentVerificationService()
    # 파일 유효성 검사 테스트
    pass

def test_ocr_extraction():
    # OCR 추출 테스트
    pass

def test_pdf_parsing():
    # PDF 파싱 테스트
    pass
```

### 통합 테스트
```python
# test_integration.py
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_upload_document():
    # 서류 업로드 전체 플로우 테스트
    with open("test_document.pdf", "rb") as f:
        response = client.post(
            "/api/v1/document-verification/upload",
            files={"file": f},
            data={"document_type": "RESIDENT_REGISTRATION"},
            headers={"Authorization": "Bearer test_token"}
        )
    assert response.status_code == 200
    assert response.json()["success"] == True

def test_document_status():
    # 서류 상태 조회 테스트
    pass

def test_security_events():
    # 보안 이벤트 발생 테스트
    pass
```

### 성능 테스트
```python
# test_performance.py
import time
import concurrent.futures

def test_concurrent_uploads():
    # 동시 업로드 성능 테스트
    def upload_document():
        # 업로드 로직
        pass
    
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
        futures = [executor.submit(upload_document) for _ in range(100)]
        results = [f.result() for f in futures]
    
    # 성능 지표 검증
    assert all(results)
```

### 테스트 실행
```bash
# 전체 테스트
pytest tests/

# 커버리지 포함
pytest --cov=app tests/

# 특정 테스트만
pytest tests/test_document_verification.py::test_file_validation
```

## 문제 해결

### 일반적인 문제

#### 1. OCR 인식 실패
**증상**: 발급번호가 추출되지 않음
**원인**: 이미지 품질 불량, 폰트 인식 실패
**해결방법**:
```python
# 이미지 전처리 추가
import cv2
import numpy as np

def preprocess_image(image_path):
    image = cv2.imread(image_path)
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    # 노이즈 제거
    denoised = cv2.fastNlMeansDenoising(gray)
    # 대비 향상
    enhanced = cv2.equalizeHist(denoised)
    return enhanced
```

#### 2. 파일 업로드 실패
**증상**: 파일 업로드 시 오류 발생
**원인**: 파일 크기 초과, 권한 문제
**해결방법**:
```bash
# 업로드 디렉토리 권한 확인
chmod 755 /app/uploads/documents
chown app:app /app/uploads/documents

# 파일 크기 제한 확인
nginx.conf: client_max_body_size 10M;
```

#### 3. Celery 태스크 실패
**증상**: 백그라운드 작업이 실행되지 않음
**원인**: Redis 연결 실패, 워커 미실행
**해결방법**:
```bash
# Redis 상태 확인
redis-cli ping

# Celery 워커 상태 확인
celery -A app.services.celery_tasks inspect active

# 워커 재시작
celery -A app.services.celery_tasks worker --loglevel=info
```

### 로그 분석
```bash
# 애플리케이션 로그
tail -f /var/log/omc/app.log

# 감사 로그 조회
psql -d omc_db -c "SELECT * FROM document_verification_log ORDER BY created_at DESC LIMIT 100;"

# 보안 이벤트 확인
grep "Security event" /var/log/omc/app.log
```

### 성능 최적화
1. **파일 크기 제한**: 10MB 이하로 제한
2. **OCR 캐싱**: 동일 파일 재처리 방지
3. **비동기 처리**: Celery를 통한 백그라운드 처리
4. **데이터베이스 인덱스**: 자주 조회되는 컬럼에 인덱스 추가

### 모니터링 지표
- 업로드 성공률
- 검증 성공률
- 평균 처리 시간
- 보안 이벤트 발생 빈도
- 파일 저장소 사용량

## 추가 개선사항

### 향후 개발 계획
1. **AI 기반 서류 분석**: 딥러닝 모델을 활용한 위조 서류 탐지
2. **실시간 알림**: WebSocket을 통한 실시간 검증 상태 알림
3. **블록체인 연동**: 검증 결과의 무결성 보장
4. **다국어 지원**: 외국인 사용자를 위한 다국어 서류 지원
5. **모바일 최적화**: 모바일 앱에서의 카메라 촬영 및 업로드

### 규정 준수
- 개인정보보호법 준수
- 전자서명법 준수
- 정보통신망법 준수
- GDPR 준수 (해외 사용자)

---

## 연락처
- 개발팀: dev@omc.com
- 보안팀: security@omc.com
- 운영팀: ops@omc.com

**문서 버전**: 1.0.0  
**최종 수정일**: 2024년 12월 1일 