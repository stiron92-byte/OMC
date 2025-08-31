# Cloudflare Tunnel 마이그레이션 가이드

## 📋 개요
현재 설정된 Cloudflare Tunnel을 새로운 네트워크 환경에서 문제없이 기동하기 위한 가이드입니다.

## 🔧 사전 준비사항

### 1. 필수 파일 백업
다음 파일들을 새 환경으로 복사해야 합니다:

```bash
# Cloudflare Tunnel 설정 파일
~/.cloudflared/config.yml
~/.cloudflared/09c255a2-a881-4fac-b48b-dd1ce791a63b.json

# SSH 키 파일
~/.ssh/omc_deploy_key
~/.ssh/omc_deploy_key.pub
~/.ssh/authorized_keys

# Docker Compose 설정
/home/omc/OMC/backend/docker-compose.yml
/home/omc/OMC/backend/.env (있는 경우)
```

### 2. 시스템 요구사항
- Ubuntu 20.04 이상
- Docker & Docker Compose 설치
- Python 3.8 이상
- Git 설치

## 🚀 새 환경 설정 단계

### 1단계: 시스템 업데이트 및 필수 패키지 설치

```bash
# 시스템 업데이트
sudo apt update && sudo apt upgrade -y

# 필수 패키지 설치
sudo apt install -y curl wget git python3 python3-pip docker.io docker-compose

# Docker 서비스 시작 및 자동 시작 설정
sudo systemctl start docker
sudo systemctl enable docker

# 현재 사용자를 docker 그룹에 추가
sudo usermod -aG docker $USER
```

### 2단계: Cloudflared 설치

```bash
# Cloudflared 다운로드 및 설치
curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -o cloudflared
sudo mv cloudflared /usr/local/bin/
sudo chmod +x /usr/local/bin/cloudflared

# 설치 확인
cloudflared --version
```

### 3단계: Cloudflare Tunnel 설정 복원

```bash
# Cloudflared 디렉토리 생성
mkdir -p ~/.cloudflared

# 설정 파일 복사 (백업에서)
# ~/.cloudflared/config.yml
# ~/.cloudflared/09c255a2-a881-4fac-b48b-dd1ce791a63b.json

# 권한 설정
chmod 600 ~/.cloudflared/config.yml
chmod 600 ~/.cloudflared/09c255a2-a881-4fac-b48b-dd1ce791a63b.json
```

### 4단계: SSH 설정 복원

```bash
# SSH 디렉토리 생성
mkdir -p ~/.ssh

# SSH 키 파일 복사 (백업에서)
# ~/.ssh/omc_deploy_key
# ~/.ssh/omc_deploy_key.pub
# ~/.ssh/authorized_keys

# 권한 설정
chmod 700 ~/.ssh
chmod 600 ~/.ssh/omc_deploy_key
chmod 644 ~/.ssh/omc_deploy_key.pub
chmod 600 ~/.ssh/authorized_keys
```

### 5단계: 프로젝트 코드 복원

```bash
# 프로젝트 디렉토리 생성
mkdir -p /home/omc/OMC
cd /home/omc/OMC

# Git 저장소 클론
git clone https://github.com/249k-omd/OMC.git .

# 백엔드 디렉토리로 이동
cd backend

# Docker Compose 설정 확인
docker compose config
```

### 6단계: 환경 변수 설정 (필요한 경우)

```bash
# .env 파일이 있다면 복사
# /home/omc/OMC/backend/.env

# 환경 변수 확인
cat .env
```

## 🔄 서비스 시작

### 1단계: Docker 컨테이너 시작

```bash
cd /home/omc/OMC/backend

# 컨테이너 시작
docker compose up -d

# 상태 확인
docker compose ps

# 로그 확인
docker compose logs -f
```

### 2단계: Cloudflare Tunnel 시작

```bash
# Cloudflare Tunnel 시작
cloudflared tunnel --config ~/.cloudflared/config.yml run 09c255a2-a881-4fac-b48b-dd1ce791a63b

# 또는 백그라운드에서 실행
nohup cloudflared tunnel --config ~/.cloudflared/config.yml run 09c255a2-a881-4fac-b48b-dd1ce791a63b > /tmp/cloudflared.log 2>&1 &
```

### 3단계: 서비스 상태 확인

```bash
# 백엔드 API 헬스체크
curl -f http://localhost:8000/health

# Cloudflare Tunnel 상태 확인
ps aux | grep cloudflared

# 포트 확인
netstat -tlnp | grep :8000
netstat -tlnp | grep :2222
```

## 🔧 시스템 서비스 설정 (권장)

### Cloudflare Tunnel을 시스템 서비스로 등록

```bash
# 서비스 파일 생성
sudo tee /etc/systemd/system/cloudflared.service > /dev/null <<EOF
[Unit]
Description=Cloudflare Tunnel
After=network.target

[Service]
Type=simple
User=omc
ExecStart=/usr/local/bin/cloudflared tunnel --config /home/omc/.cloudflared/config.yml run 09c255a2-a881-4fac-b48b-dd1ce791a63b
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

# 서비스 활성화 및 시작
sudo systemctl daemon-reload
sudo systemctl enable cloudflared
sudo systemctl start cloudflared

# 상태 확인
sudo systemctl status cloudflared
```

## 🚀 Git Actions 설정 확인

### 1단계: SSH 연결 테스트

```bash
# 로컬에서 SSH 연결 테스트
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no omc@ssh2.omc249k.com "echo 'SSH connection test successful' && whoami && pwd"
```

### 2단계: GitHub Secrets 확인

GitHub 저장소에서 다음 Secrets가 올바르게 설정되어 있는지 확인:

- **SSH_PRIVATE_KEY**: `~/.ssh/omc_deploy_key` 파일의 내용
- **SERVER_HOST**: `ssh2.omc249k.com`
- **SERVER_USER**: `omc`

### 3단계: Git Actions 워크플로우 테스트

```bash
# 테스트 커밋 생성
echo "test git actions $(date)" > test_git_actions.txt
git add test_git_actions.txt
git commit -m "test: verify git actions after migration"
git push origin main
```

### 4단계: 워크플로우 실행 확인

1. GitHub 저장소의 **Actions** 탭 확인
2. **Deploy Backend (v2)** 워크플로우가 실행되는지 확인
3. 모든 단계가 성공적으로 완료되는지 확인

## 🧪 테스트 및 검증

### 1. 로컬 테스트

```bash
# 백엔드 API 테스트
curl http://localhost:8000/health

# SSH 연결 테스트
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no omc@ssh2.omc249k.com "echo 'SSH test successful'"
```

### 2. 외부 접속 테스트

```bash
# 웹사이트 접속 테스트
curl -I https://omc249k.com

# SSH 외부 접속 테스트
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no omc@ssh2.omc249k.com "echo 'External SSH test successful'"
```

### 3. Git Actions 테스트

```bash
# API 코드 수정 테스트
cd /home/omc/OMC/backend/app
# main.py 파일의 description 수정
echo "test git actions deployment" > test_deployment.txt
cd /home/omc/OMC
git add .
git commit -m "test: git actions deployment verification"
git push origin main
```

## 🔍 문제 해결

### 일반적인 문제들

#### 1. Cloudflare Tunnel 연결 실패
```bash
# 로그 확인
sudo journalctl -u cloudflared -f

# 수동 실행으로 디버깅
cloudflared tunnel --config ~/.cloudflared/config.yml run 09c255a2-a881-4fac-b48b-dd1ce791a63b --loglevel debug
```

#### 2. Docker 컨테이너 시작 실패
```bash
# 컨테이너 로그 확인
docker compose logs

# 컨테이너 재시작
docker compose down
docker compose up -d
```

#### 3. SSH 연결 실패
```bash
# SSH 키 권한 확인
ls -la ~/.ssh/

# SSH 서비스 상태 확인
sudo systemctl status ssh

# SSH 로그 확인
sudo tail -f /var/log/auth.log
```

#### 4. 포트 충돌
```bash
# 사용 중인 포트 확인
sudo netstat -tlnp | grep :8000
sudo netstat -tlnp | grep :2222

# 충돌하는 프로세스 종료
sudo kill -9 [PID]
```

#### 5. Git Actions 실패
```bash
# SSH 연결 수동 테스트
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no omc@ssh2.omc249k.com "echo 'test'"

# GitHub Secrets 재확인
# SSH_PRIVATE_KEY, SERVER_HOST, SERVER_USER 값 확인

# 워크플로우 파일 확인
cat .github/workflows/deploy-backend.yml
```

## 📞 지원 및 연락처

문제가 발생하면 다음 정보와 함께 문의하세요:

1. **시스템 정보**
   ```bash
   uname -a
   docker --version
   cloudflared --version
   ```

2. **서비스 상태**
   ```bash
   sudo systemctl status cloudflared
   docker compose ps
   ```

3. **로그 정보**
   ```bash
   sudo journalctl -u cloudflared --no-pager -n 50
   docker compose logs --tail=50
   ```

4. **Git Actions 로그**
   - GitHub Actions 탭에서 실패한 워크플로우의 로그 캡처

## ✅ 체크리스트

- [ ] Cloudflared 설치 완료
- [ ] 설정 파일 복사 완료
- [ ] SSH 키 설정 완료
- [ ] 프로젝트 코드 복원 완료
- [ ] Docker 컨테이너 시작 완료
- [ ] Cloudflare Tunnel 시작 완료
- [ ] 로컬 테스트 통과
- [ ] 외부 접속 테스트 통과
- [ ] 시스템 서비스 등록 완료
- [ ] SSH 연결 테스트 통과
- [ ] GitHub Secrets 설정 확인
- [ ] Git Actions 워크플로우 테스트 통과

---

**마지막 업데이트**: 2024년 8월 26일
**버전**: 1.1
