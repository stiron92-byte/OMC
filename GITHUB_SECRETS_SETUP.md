# GitHub Secrets 설정 가이드

## 개요
GitHub Actions를 통해 로컬 서버에 자동 배포를 설정하기 위한 Secrets 설정 가이드입니다.
클라우드플레어 터널을 통해 SSH 연결을 사용합니다.

## 필요한 Secrets

### 1. SSH_PRIVATE_KEY
- **설명**: 로컬 서버에 SSH 접속하기 위한 개인키
- **생성 방법**:
  ```bash
  # 서버에서 SSH 키 생성 (이미 있다면 생략)
  ssh-keygen -t rsa -b 4096 -C "github-actions@omc249k.com"
  
  # 공개키를 authorized_keys에 추가
  cat ~/.ssh/id_rsa.pub >> ~/.ssh/authorized_keys
  
  # 개인키 내용 확인 (이 값을 GitHub Secrets에 등록)
  cat ~/.ssh/id_rsa
  ```

### 2. SERVER_HOST
- **설명**: 클라우드플레어 터널을 통한 SSH 접속 주소
- **값**: `ssh.omc249k.com`

### 3. SERVER_USER
- **설명**: SSH 접속 사용자명
- **값**: `omc`

## 설정 단계

### 1. GitHub Repository 설정
1. GitHub 저장소에서 `Settings` → `Secrets and variables` → `Actions`로 이동
2. `New repository secret` 클릭하여 다음 Secrets 추가:

```
SSH_PRIVATE_KEY: [서버의 ~/.ssh/id_rsa 파일 내용]
SERVER_HOST: ssh.omc249k.com
SERVER_USER: omc
```

### 2. 클라우드플레어 터널 설정 확인
터널이 정상적으로 실행 중인지 확인:
```bash
# 터널 상태 확인
cloudflared tunnel info omc-backend-new

# SSH 연결 테스트
ssh omc@ssh.omc249k.com
```

### 3. 워크플로우 테스트
1. `main` 브랜치에 푸시하여 자동 배포 테스트
2. GitHub Actions 탭에서 배포 진행 상황 확인

## 문제 해결

### SSH 연결 실패
- **증상**: `ssh: connect to host ssh.omc249k.com: Connection refused`
- **해결**: 클라우드플레어 터널이 실행 중인지 확인
  ```bash
  cloudflared tunnel --config ~/.cloudflared/config.yml run omc-backend-new
  ```

### 인증 실패
- **증상**: `Permission denied (publickey)`
- **해결**: SSH 키가 올바르게 설정되었는지 확인
  ```bash
  # 서버에서 SSH 키 권한 확인
  chmod 600 ~/.ssh/id_rsa
  chmod 644 ~/.ssh/id_rsa.pub
  chmod 700 ~/.ssh
  ```

### 터널 연결 실패
- **증상**: `Unable to reach the origin service`
- **해결**: SSH 서비스가 포트 2222에서 실행 중인지 확인
  ```bash
  sudo systemctl status ssh
  sudo netstat -tlnp | grep 2222
  ```

## 보안 고려사항

1. **SSH 키 보안**: 개인키는 절대 공개하지 마세요
2. **터널 보안**: 클라우드플레어 터널은 HTTPS를 통해 암호화됩니다
3. **접근 제한**: 필요한 사용자만 SSH 접근 권한을 부여하세요

## 모니터링

배포 상태를 모니터링하려면:
```bash
# GitHub Actions 로그 확인
# GitHub 저장소 → Actions 탭에서 확인

# 서버에서 배포 상태 확인
cd /home/omc/OMC/backend
docker compose ps
docker compose logs --tail=50 backend
```
