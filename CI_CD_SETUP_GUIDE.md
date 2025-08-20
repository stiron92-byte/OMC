# OMC CI/CD 설정 가이드

## 📋 개요

이 문서는 OMC 프로젝트의 CI/CD 파이프라인 설정 방법을 설명합니다.

---

## 🚀 GitHub Actions 설정

### 1. GitHub Secrets 설정

GitHub 저장소의 Settings > Secrets and variables > Actions에서 다음 시크릿을 설정해야 합니다:

#### **필수 시크릿**
- `SSH_PRIVATE_KEY`: 서버 접속용 SSH 개인키
- `SERVER_HOST`: 서버 IP 주소 또는 도메인
- `SERVER_USER`: 서버 사용자명 (예: omc)

#### **설정 방법**
1. GitHub 저장소로 이동
2. Settings > Secrets and variables > Actions 클릭
3. "New repository secret" 버튼 클릭
4. 위의 시크릿들을 추가

### 2. SSH 키 생성 및 설정

#### **로컬에서 SSH 키 생성**
```bash
# SSH 키 생성
ssh-keygen -t rsa -b 4096 -C "omc-deployment" -f ~/.ssh/omc_deploy_key

# 공개키를 서버에 등록
ssh-copy-id -i ~/.ssh/omc_deploy_key.pub omc@your-server-ip
```

#### **GitHub Secrets에 개인키 등록**
```bash
# 개인키 내용 복사
cat ~/.ssh/omc_deploy_key
```
복사된 내용을 `SSH_PRIVATE_KEY` 시크릿에 등록

---

## 🔧 로컬 자동 배포 설정

### 1. Git Hook 활성화

프로젝트 루트에서 다음 명령어 실행:
```bash
# Git hook에 실행 권한 부여
chmod +x .git/hooks/post-merge
```

### 2. 배포 스크립트 실행 권한 부여
```bash
cd backend
chmod +x deploy.sh
```

---

## 📊 배포 프로세스

### **GitHub Actions 워크플로우**

1. **트리거 조건**
   - `main` 또는 `develop` 브랜치에 푸시
   - `backend/` 디렉토리 변경 감지

2. **테스트 단계**
   - Python 3.11 환경 설정
   - 의존성 설치
   - 코드 테스트 실행
   - 코드 린팅 검사

3. **배포 단계**
   - SSH를 통한 서버 접속
   - 최신 코드 가져오기
   - Docker 컨테이너 재빌드
   - 헬스체크 수행

### **로컬 Git Hook**

1. **트리거 조건**
   - `git pull` 또는 `git merge` 실행
   - `backend/` 디렉토리 변경 감지

2. **배포 프로세스**
   - 기존 컨테이너 중지
   - 새 이미지 빌드
   - 컨테이너 재시작
   - 헬스체크 수행

---

## 🏥 헬스체크 엔드포인트

### **엔드포인트**: `GET /health`

#### **응답 예시**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00Z",
  "version": "1.0.0"
}
```

#### **실패 응답**
```json
{
  "detail": "Service unhealthy: Database connection failed"
}
```

---

## 🔍 배포 모니터링

### **배포 상태 확인**
```bash
# 컨테이너 상태 확인
docker compose ps

# 백엔드 로그 확인
docker compose logs -f backend

# 헬스체크 수동 실행
curl http://localhost:8000/health
```

### **배포 로그 확인**
```bash
# GitHub Actions 로그
# GitHub 저장소 > Actions 탭에서 확인

# 로컬 배포 로그
tail -f backend/logs/deploy.log
```

---

## 🛠️ 문제 해결

### **일반적인 문제들**

#### **1. SSH 연결 실패**
```bash
# SSH 연결 테스트
ssh -i ~/.ssh/omc_deploy_key omc@your-server-ip

# 권한 확인
ls -la ~/.ssh/
chmod 600 ~/.ssh/omc_deploy_key
```

#### **2. Docker 빌드 실패**
```bash
# Docker 로그 확인
docker compose logs backend

# 이미지 정리 후 재빌드
docker system prune -f
docker compose build --no-cache backend
```

#### **3. 헬스체크 실패**
```bash
# 컨테이너 상태 확인
docker compose ps

# 백엔드 로그 확인
docker compose logs --tail=50 backend

# 데이터베이스 연결 확인
docker exec -it backend-mariadb-1 mysql -u root -p1234 -e "SELECT 1;"
```

---

## 📈 성능 최적화

### **Docker 최적화**
```bash
# 멀티스테이지 빌드 사용
# .dockerignore 파일 최적화
# 캐시 레이어 최적화
```

### **배포 시간 단축**
```bash
# 병렬 빌드 사용
export COMPOSE_DOCKER_CLI_BUILD=1
export DOCKER_BUILDKIT=1

# 불필요한 파일 제외
# .dockerignore 파일 관리
```

---

## 🔒 보안 고려사항

### **SSH 키 관리**
- 개인키는 절대 공개하지 않음
- 정기적인 키 로테이션
- 서버별 다른 키 사용

### **환경 변수 관리**
- 민감한 정보는 GitHub Secrets 사용
- 로컬에서는 `.env` 파일 사용
- 프로덕션 환경 변수 분리

---

## 📝 배포 체크리스트

- [ ] GitHub Secrets 설정 완료
- [ ] SSH 키 생성 및 등록
- [ ] Git Hook 활성화
- [ ] 배포 스크립트 실행 권한 부여
- [ ] 헬스체크 엔드포인트 테스트
- [ ] 첫 번째 배포 테스트
- [ ] 모니터링 설정
- [ ] 롤백 절차 준비

---

이 가이드를 따라하면 OMC 프로젝트의 CI/CD 파이프라인이 완전히 설정됩니다! 🎯
