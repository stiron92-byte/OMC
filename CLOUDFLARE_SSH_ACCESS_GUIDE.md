# 🌐 클라우드플레어 터널 SSH 접속 완전 가이드

## 🚨 **현재 필요한 작업 (2025-09-02)**

### **클라이언트에서 생성된 SSH 키**
**공개키 내용 (이 값을 서버에 등록해야 함):**
```
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAICINO46rQNZNVifJLic2Wn43uqi0KoMxgL1Thgw/Fw1D josangcheol@local
```

### **홈서버에서 실행해야 할 명령어**
```bash
# 1. SSH 키 등록
echo "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAICINO46rQNZNVifJLic2Wn43uqi0KoMxgL1Thgw/Fw1D josangcheol@local" >> ~/.ssh/authorized_keys

# 2. 권한 설정 확인
chmod 600 ~/.ssh/authorized_keys
chmod 700 ~/.ssh

# 3. 등록 확인
cat ~/.ssh/authorized_keys | grep "josangcheol@local"
```

### **등록 완료 후 테스트**
```bash
# 로컬에서 접속 테스트
ssh -i ~/.ssh/omc_client_key -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no omc@ssh2.omc249k.com
```

---

## 📋 개요

이 문서는 OMC 홈서버에 클라우드플레어 터널을 통해 SSH로 원격 접속하는 완전한 가이드입니다.

---

## 🏠 서버 정보

- **서버 사용자**: `omc`
- **서버 호스트명**: `omc`
- **클라우드플레어 터널 ID**: `09c255a2-a881-4fac-b48b-dd1ce791a63b`
- **터널 이름**: `omc-backend-new`
- **SSH 호스트명**: `ssh2.omc249k.com`
- **웹 호스트명**: `omc249k.com`

---

## 🔑 SSH 키 정보

### 현재 등록된 SSH 키들

**1. 기존 키 (omc@home-server)**
```
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIC4qIpGGwVk32+GjZNBqIEbKfyHBOxMjTLs/NvewtImE omc@home-server
```

**2. 배포용 키 (omc-deployment)**
```
ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAACAQCye0rGELwXmVSUjqpHcc9d/9la2GYtPAcRY/anLERSg7fKIUp1tMnokqzj/dSKCOfAzMM8faU7F2AHSgkKwTRBRl5aDBxmXfJqo6ktpWV4wmrUiYE+Vna2wK/96o1UccBp9F/7IQc2+cMClrGLAhsJLpaXArRjcIoPC0SjuBe/2YWYJAWSsMcW9UFINTBo0g4GtbDZvJwT63Fz2gSQjyq8XcRMAZ6W24zuPL84iqCmeZf6PaLX1BanTgUvNuwj0ohrEukZ1EEO7aJECdvwJPULRugQvMf6JF2+Ublf2XXirCiyvuMnUFs+Bgn929SN+JCOa3Nr+McAyPsZxtvgnX4rexi4gLkf9wsER3T92KVqmwwUOZfQmOF0r1zKgRRWYLG1buGWD5H2/z3LgyCZSRQbMEHYTiUUcihLP9hYljzqHav3Fq3xTQUv2M9sAOcKsifkQBF4ga9fdA2vTYzbgHDrQo5TOW89RHdWH8zeI72BkCaJD7G3lAoQKBZUNy6O8AMFK/vNfUrmNd+3JtFlw4kk0PuMA2n01+5Crvd2LnKcDEgPXsYgR9VzDgo9mjz8Llu6WgsoCySAKBGDVmert0zjLYEJCBad9t2DKoxZyKkRQXdgEdWpImVGvCjyEWMprKU+sqw4R2Eev49IgfL/ajAETRL8ldUJ/LC+4gCpuqdSzw== omc-deployment
```

**3. 홈서버 키 (my-backend-key)**
```
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIFbOboBdxZnrzsFH0oEjXus1nXJxEI916p/yIPRsSQxh my-backend-key
```

---

## 🚀 클라우드플레어 터널 설정

### 1. 터널 상태 확인

```bash
# 터널 목록 확인
cloudflared tunnel list

# 특정 터널 정보 확인
cloudflared tunnel info omc-backend-new
```

**현재 터널 상태:**
- **터널 ID**: `09c255a2-a881-4fac-b48b-dd1ce791a63b`
- **터널 이름**: `omc-backend-new`
- **연결 상태**: 활성 (1xicn01, 1xicn05, 2xicn06)
- **아키텍처**: linux_amd64
- **버전**: 2025.8.0 (업그레이드 권장: 2025.8.1)

### 2. 터널 실행

```bash
# 터널 실행
cloudflared tunnel --config ~/.cloudflared/config.yml run omc-backend-new

# 백그라운드에서 실행
nohup cloudflared tunnel --config ~/.cloudflared/config.yml run omc-backend-new > /dev/null 2>&1 &
```

---

## 🔧 SSH 접속 방법

### 1. 기본 SSH 접속 (클라우드플레어 터널 사용)

```bash
# 기본 접속
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" omc@ssh2.omc249k.com

# StrictHostKeyChecking 비활성화 (첫 접속 시)
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no omc@ssh2.omc249k.com

# 상세 로그와 함께 접속
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no -v omc@ssh2.omc249k.com
```

### 2. SSH 설정 파일 사용

**~/.ssh/config 파일에 추가:**
```
Host omc-server
    HostName ssh2.omc249k.com
    User omc
    ProxyCommand cloudflared access ssh --hostname ssh2.omc249k.com
    StrictHostKeyChecking no
    UserKnownHostsFile /dev/null
    ServerAliveInterval 60
    ServerAliveCountMax 3
```

**설정 후 간단한 접속:**
```bash
ssh omc-server
```

### 3. 특정 SSH 키 사용

```bash
# 특정 키 파일 사용
ssh -i ~/.ssh/omc_homeserver -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" omc@ssh2.omc249k.com

# 또는 설정 파일에 IdentityFile 추가
Host omc-server
    HostName ssh2.omc249k.com
    User omc
    IdentityFile ~/.ssh/omc_homeserver
    ProxyCommand cloudflared access ssh --hostname ssh2.omc249k.com
    StrictHostKeyChecking no
```

---

## 🧪 연결 테스트

### 1. 기본 연결 테스트

```bash
# 간단한 명령어 실행 테스트
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no omc@ssh2.omc249k.com "echo 'SSH connection test successful' && whoami && pwd"
```

**예상 결과:**
```
SSH connection test successful
omc
/home/omc
```

### 2. 상세 연결 테스트

```bash
# 상세 로그와 함께 테스트
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no -v omc@ssh2.omc249k.com "echo 'Detailed SSH test successful'"
```

### 3. 터널 상태 확인

```bash
# 터널이 실행 중인지 확인
ps aux | grep cloudflared

# 터널 로그 확인
journalctl -u cloudflared -f
```

---

## 🔐 새로운 SSH 키 추가

### 1. 클라이언트에서 SSH 키 생성

```bash
# 새로운 SSH 키 생성
ssh-keygen -t ed25519 -C "your-email@example.com" -f ~/.ssh/omc_new_key

# 또는 RSA 키 생성
ssh-keygen -t rsa -b 4096 -C "your-email@example.com" -f ~/.ssh/omc_new_key
```

### 2. 공개키를 서버에 등록

**방법 1: 기존 SSH 접속이 가능한 경우**
```bash
# 공개키를 서버에 복사
ssh-copy-id -i ~/.ssh/omc_new_key.pub -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" omc@ssh2.omc249k.com
```

**방법 2: 수동 등록**
```bash
# 1. 로컬에서 공개키 내용 확인
cat ~/.ssh/omc_new_key.pub

# 2. 서버의 ~/.ssh/authorized_keys에 추가
echo "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI... your-email@example.com" >> ~/.ssh/authorized_keys
```

### 3. 새 키로 접속 테스트

```bash
# 새 키로 접속 테스트
ssh -i ~/.ssh/omc_new_key -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" omc@ssh2.omc249k.com
```

---

## 🛠️ 문제 해결

### 1. 연결 실패 시

**증상**: `ssh: connect to host ssh2.omc249k.com: Connection refused`

**해결 방법:**
```bash
# 1. 터널 상태 확인
cloudflared tunnel info omc-backend-new

# 2. 터널 재시작
pkill cloudflared
cloudflared tunnel --config ~/.cloudflared/config.yml run omc-backend-new

# 3. 클라우드플레어 서비스 재시작
sudo systemctl restart cloudflared
```

### 2. 인증 실패 시

**증상**: `Permission denied (publickey)`

**해결 방법:**
```bash
# 1. authorized_keys 파일 확인
cat ~/.ssh/authorized_keys

# 2. SSH 키 권한 확인
chmod 600 ~/.ssh/authorized_keys
chmod 700 ~/.ssh

# 3. SSH 서비스 재시작
sudo systemctl restart ssh
```

### 3. 터널 연결 불안정 시

**해결 방법:**
```bash
# 1. 클라우드플레어 업그레이드
sudo cloudflared update

# 2. 터널 재등록
cloudflared tunnel delete omc-backend-new
cloudflared tunnel create omc-backend-new

# 3. DNS 레코드 재설정
cloudflared tunnel route dns omc-backend-new ssh2.omc249k.com
```

---

## 📱 외부에서 접속하기

### 1. Windows (PowerShell/WSL)

```powershell
# WSL에서 접속
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" omc@ssh2.omc249k.com

# PuTTY 사용 시
# Connection > Proxy > Local proxy command: cloudflared access ssh --hostname ssh2.omc249k.com
```

### 2. macOS

```bash
# 터미널에서 접속
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" omc@ssh2.omc249k.com

# SSH 설정 파일 사용
echo "Host omc-server
    HostName ssh2.omc249k.com
    User omc
    ProxyCommand cloudflared access ssh --hostname ssh2.omc249k.com
    StrictHostKeyChecking no" >> ~/.ssh/config
```

### 3. Linux

```bash
# 기본 접속
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" omc@ssh2.omc249k.com

# SSH 설정 파일 사용
echo "Host omc-server
    HostName ssh2.omc249k.com
    User omc
    ProxyCommand cloudflared access ssh --hostname ssh2.omc249k.com
    StrictHostKeyChecking no" >> ~/.ssh/config
```

---

## 🔄 자동화 및 스크립트

### 1. SSH 접속 스크립트

**connect.sh**
```bash
#!/bin/bash
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no omc@ssh2.omc249k.com
```

**실행 권한 부여:**
```bash
chmod +x connect.sh
./connect.sh
```

### 2. 터널 상태 확인 스크립트

**check_tunnel.sh**
```bash
#!/bin/bash
echo "🔍 Checking Cloudflare tunnel status..."
cloudflared tunnel info omc-backend-new

echo "🔍 Checking SSH connection..."
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no -o ConnectTimeout=10 omc@ssh2.omc249k.com "echo 'SSH connection successful'"
```

---

## 📊 모니터링

### 1. 터널 상태 모니터링

```bash
# 실시간 터널 상태 확인
watch -n 5 'cloudflared tunnel info omc-backend-new'

# 터널 로그 모니터링
journalctl -u cloudflared -f
```

### 2. SSH 연결 모니터링

```bash
# SSH 연결 상태 확인
ss -tuln | grep :22

# SSH 로그 확인
sudo tail -f /var/log/auth.log
```

---

## 🎯 요약

### 필수 정보
- **SSH 호스트**: `ssh2.omc249k.com`
- **사용자**: `omc`
- **터널 ID**: `09c255a2-a881-4fac-b48b-dd1ce791a63b`
- **프록시 명령어**: `cloudflared access ssh --hostname ssh2.omc249k.com`

### 기본 접속 명령어
```bash
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no omc@ssh2.omc249k.com
```

### 테스트 명령어
```bash
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no omc@ssh2.omc249k.com "echo 'SSH test successful'"
```

이 가이드를 따라하면 클라우드플레어 터널을 통해 안전하고 안정적으로 SSH 접속이 가능합니다.

---

## ❓ 외부 SSH 접속 가능 여부

### 현재 서버 상태 (2025-09-01 기준)

**✅ 서버 측 설정 완료:**
- **SSH 서비스**: 실행 중 (포트 2222에서 리스닝)
- **클라우드플레어 터널**: 실행 중 (터널 ID: 09c255a2-a881-4fac-b48b-dd1ce791a63b)
- **SSH 키**: 3개의 공개키가 등록됨
- **터널 설정**: 완료 (ssh2.omc249k.com → localhost:2222)

**❌ 클라이언트 측 추가 필요:**
- `cloudflared` 프로그램 설치
- SSH 키 쌍 (개인키 + 공개키)
- 공개키를 서버에 등록

### 결론: **외부 SSH 접속 가능!** 🎉

가이드 파일 + 클라이언트 설정 = 완전한 외부 SSH 접속 가능

---

## 🖥️ 외부 클라이언트 설정 가이드

### 1. 클라이언트에서 cloudflared 설치

**Windows (PowerShell):**
```powershell
# winget 사용
winget install --id Cloudflare.cloudflared

# 또는 직접 다운로드
Invoke-WebRequest -Uri "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe" -OutFile "cloudflared.exe"
```

**macOS:**
```bash
# Homebrew 사용
brew install cloudflared

# 또는 직접 다운로드
curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-amd64 -o cloudflared
chmod +x cloudflared
sudo mv cloudflared /usr/local/bin/
```

**Linux:**
```bash
# 직접 다운로드
wget https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64
sudo mv cloudflared-linux-amd64 /usr/local/bin/cloudflared
sudo chmod +x /usr/local/bin/cloudflared

# 또는 패키지 매니저 사용 (Ubuntu/Debian)
sudo apt update
sudo apt install cloudflared
```

### 2. SSH 키 생성 (없는 경우)

```bash
# ED25519 키 생성 (권장)
ssh-keygen -t ed25519 -C "your-email@example.com" -f ~/.ssh/omc_client_key

# 또는 RSA 키 생성
ssh-keygen -t rsa -b 4096 -C "your-email@example.com" -f ~/.ssh/omc_client_key
```

### 3. 공개키를 서버에 등록

**방법 1: 기존 SSH 접속이 가능한 경우**
```bash
# 공개키를 서버에 복사
ssh-copy-id -i ~/.ssh/omc_client_key.pub -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" omc@ssh2.omc249k.com
```

**방법 2: 수동 등록 (권장)**
```bash
# 1. 로컬에서 공개키 내용 확인
cat ~/.ssh/omc_client_key.pub

# 2. 출력된 공개키를 복사하여 서버 관리자에게 전달
# 3. 서버 관리자가 다음 명령어로 등록:
# echo "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI... your-email@example.com" >> ~/.ssh/authorized_keys
```

### 4. 외부에서 SSH 접속 테스트

```bash
# 기본 접속 테스트
ssh -i ~/.ssh/omc_client_key -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no omc@ssh2.omc249k.com

# 간단한 명령어 실행 테스트
ssh -i ~/.ssh/omc_client_key -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no omc@ssh2.omc249k.com "echo 'External SSH test successful' && whoami && pwd"
```

### 5. SSH 설정 파일로 편리하게 접속

**~/.ssh/config 파일에 추가:**
```
Host omc-external
    HostName ssh2.omc249k.com
    User omc
    IdentityFile ~/.ssh/omc_client_key
    ProxyCommand cloudflared access ssh --hostname ssh2.omc249k.com
    StrictHostKeyChecking no
    UserKnownHostsFile /dev/null
    ServerAliveInterval 60
    ServerAliveCountMax 3
```

**설정 후 간단한 접속:**
```bash
ssh omc-external
```

---

## 🔍 외부 접속 상태 확인

### 서버 측 확인 명령어

```bash
# SSH 서비스 상태 확인
sudo systemctl status ssh

# 클라우드플레어 터널 상태 확인
sudo systemctl status cloudflared

# SSH 포트 리스닝 확인
ss -tuln | grep :2222

# 터널 프로세스 확인
ps aux | grep cloudflared

# 등록된 SSH 키 확인
cat ~/.ssh/authorized_keys
```

### 클라이언트 측 확인 명령어

```bash
# cloudflared 설치 확인
cloudflared --version

# SSH 키 확인
ls -la ~/.ssh/

# 연결 테스트
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no -o ConnectTimeout=10 omc@ssh2.omc249k.com "echo 'Connection test successful'"
```

---

## 🚨 문제 해결

### 외부 접속 실패 시 체크리스트

**1. 클라이언트 측 확인:**
- [ ] cloudflared가 설치되어 있는가?
- [ ] SSH 키가 생성되어 있는가?
- [ ] 공개키가 서버에 등록되어 있는가?
- [ ] 인터넷 연결이 정상인가?

**2. 서버 측 확인:**
- [ ] SSH 서비스가 실행 중인가?
- [ ] 클라우드플레어 터널이 실행 중인가?
- [ ] 터널 설정이 올바른가?
- [ ] 방화벽이 차단하지 않는가?

**3. 일반적인 오류와 해결책:**

**오류**: `cloudflared: command not found`
```bash
# 해결: cloudflared 설치
# 위의 설치 가이드 참조
```

**오류**: `Permission denied (publickey)`
```bash
# 해결: 공개키 등록 확인
cat ~/.ssh/authorized_keys | grep "your-key-fingerprint"
```

**오류**: `ssh: connect to host ssh2.omc249k.com: Connection refused`
```bash
# 해결: 터널 상태 확인
cloudflared tunnel info omc-backend-new
```

---

## 📋 외부 접속 요약

### 필수 조건
1. ✅ **서버 측**: 모든 설정 완료 (SSH, 터널, 키 등록)
2. ❌ **클라이언트 측**: cloudflared 설치 + SSH 키 + 공개키 등록 필요

### 접속 명령어
```bash
# 기본 접속
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no omc@ssh2.omc249k.com

# 키 파일 지정
ssh -i ~/.ssh/omc_client_key -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no omc@ssh2.omc249k.com
```

### 테스트 명령어
```bash
ssh -o ProxyCommand="cloudflared access ssh --hostname ssh2.omc249k.com" -o StrictHostKeyChecking=no omc@ssh2.omc249k.com "echo 'External SSH test successful'"
```

**결론: 가이드 파일 + 클라이언트 설정 = 완전한 외부 SSH 접속 가능!** 🎯
