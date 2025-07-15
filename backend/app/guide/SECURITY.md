# OMC 보안 가이드

## 🔒 현재 보안 상태

### ✅ 보안 강점
- **일방향 해시**: bcrypt로 안전한 비밀번호 저장
- **JWT 토큰**: 안전한 인증 토큰 사용
- **강력한 비밀번호 정책**: 8자 이상, 대/소문자, 숫자, 특수문자 포함
- **HTTPS 적용**: SSL/TLS 암호화 통신

### ⚠️ 주의사항
- **개발 환경**: 자체 서명 인증서 사용 (브라우저 경고 발생)
- **프로덕션**: Let's Encrypt 또는 상용 SSL 인증서 사용 필요

## 🔐 SSL/TLS 처리 구조

### 📋 SSL 아키텍처 개요
```
[클라이언트] ←→ [Nginx (SSL 종료)] ←→ [FastAPI Backend]
    443/80             8000 (내부)
```

### 🔧 SSL 처리 단계별 설명

#### 1. **SSL 인증서 생성**
```bash
# 자체 서명 인증서 (개발용)
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout ssl/key.pem -out ssl/cert.pem \
  -subj "/C=KR/ST=Seoul/L=Seoul/O=OMC/OU=Development/CN=localhost"
```

**인증서 정보:**
- **유형**: 자체 서명 인증서 (Self-Signed)
- **유효기간**: 1년 (2025-07-03 ~ 2026-07-03)
- **키 길이**: RSA 2048비트
- **주체**: localhost (개발용)

#### 2. **Nginx Reverse Proxy 설정**
```nginx
# HTTP → HTTPS 자동 리다이렉트
server {
    listen 80;
    server_name localhost;
    return 301 https://$server_name$request_uri;
}

# HTTPS 서버
server {
    listen 443 ssl http2;
    server_name localhost;
    
    # SSL 설정
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384;
}
```

#### 3. **Docker 볼륨 마운트**
```yaml
nginx:
  volumes:
    - ./nginx.conf:/etc/nginx/nginx.conf    # Nginx 설정
    - ./ssl:/etc/nginx/ssl                  # SSL 인증서
  ports:
    - "80:80"    # HTTP
    - "443:443"  # HTTPS
```

### 🔄 SSL 처리 플로우

#### **1단계: 클라이언트 요청**
```
브라우저 → https://localhost/api/v1/auth/login
```

#### **2단계: SSL 핸드셰이크**
```
1. Client Hello (지원하는 암호화 방식 전송)
2. Server Hello (선택된 암호화 방식 응답)
3. Certificate (서버 인증서 전송)
4. Key Exchange (대칭키 교환)
5. Finished (핸드셰이크 완료)
```

#### **3단계: 암호화된 통신**
```
[암호화된 요청] → Nginx → [복호화] → FastAPI Backend
```

#### **4단계: 응답**
```
FastAPI Backend → [암호화] → Nginx → [암호화된 응답] → 클라이언트
```

### ⚠️ 현재 SSL의 한계점

#### 1. **자체 서명 인증서**
- **문제**: 브라우저에서 보안 경고 발생
- **해결**: 개발 환경에서는 무시하고 진행

#### 2. **localhost 도메인**
- **문제**: 실제 도메인에서는 작동하지 않음
- **해결**: 프로덕션에서는 실제 도메인으로 변경 필요

## 🚀 HTTPS 설정

### 1. 개발 환경 실행
```bash
# SSL 인증서 생성 (이미 완료됨)
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout ssl/key.pem -out ssl/cert.pem \
  -subj "/C=KR/ST=Seoul/L=Seoul/O=OMC/OU=Development/CN=localhost"

# Docker Compose 실행
docker-compose up -d
```

### 2. 접속 방법
- **HTTP**: http://localhost → 자동으로 HTTPS로 리다이렉트
- **HTTPS**: https://localhost (브라우저에서 보안 경고 무시)
- **API**: https://localhost/api/v1/

### 3. 프로덕션 SSL 설정 방법

#### **Let's Encrypt 사용 (무료)**
```bash
# Certbot 설치
sudo apt-get install certbot python3-certbot-nginx

# 인증서 발급
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# 자동 갱신
sudo crontab -e
# 0 12 * * * /usr/bin/certbot renew --quiet
```

#### **상용 SSL 인증서 사용**
```nginx
# 프로덕션 nginx.conf
ssl_certificate /etc/nginx/ssl/yourdomain.crt;
ssl_certificate_key /etc/nginx/ssl/yourdomain.key;
```

## 🛡️ 보안 헤더

### 적용된 보안 헤더
- **HSTS**: HTTPS 강제 적용 (1년)
- **X-Frame-Options**: 클릭재킹 방지
- **X-Content-Type-Options**: MIME 타입 스니핑 방지
- **X-XSS-Protection**: XSS 공격 방지
- **Referrer-Policy**: 리퍼러 정보 제한

## 🔐 비밀번호 보안

### 현재 구현
```python
# 안전한 해시 처리
def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

# 안전한 검증
def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)
```

### 비밀번호 정책
- 최소 8자 이상
- 대문자 1개 이상
- 소문자 1개 이상
- 숫자 1개 이상
- 특수문자 1개 이상

## 🌐 CORS 설정

### 현재 설정
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 개발 환경에서는 모든 도메인 허용
    # allow_origins=["https://localhost:3000", "https://127.0.0.1:3000"],  # 프로덕션용
    allow_credentials=True,
    allow_methods=["*"],  # 개발 환경에서는 모든 메서드 허용
    # allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],  # 프로덕션용
    allow_headers=["*"],
)
```

### 프로덕션 설정 권장사항
```python
# 실제 도메인으로 변경
allow_origins=["https://yourdomain.com", "https://www.yourdomain.com"]
```

## 🔑 JWT 토큰 보안

### 설정
- **알고리즘**: HS256
- **Access Token**: 15분 만료
- **Refresh Token**: 14일 만료
- **Secret Key**: 환경 변수로 관리 필요

### 보안 강화 권장사항
```python
# 환경 변수에서 시크릿 키 가져오기
SECRET_KEY = os.getenv("SECRET_KEY")
if not SECRET_KEY:
    raise ValueError("SECRET_KEY environment variable is required")
```

## 🚨 보안 체크리스트

### 개발 환경
- [x] HTTPS 적용
- [x] 보안 헤더 설정
- [x] CORS 제한
- [x] Trusted Host 설정
- [x] 비밀번호 해시 처리

### 프로덕션 환경
- [ ] Let's Encrypt SSL 인증서 적용
- [ ] 환경 변수로 시크릿 키 관리
- [ ] 로그 모니터링 설정
- [ ] Rate Limiting 적용
- [ ] API 키 관리
- [ ] 백업 및 복구 계획

## 📝 로그 보안

### 민감한 정보 로깅 금지
```python
# ❌ 잘못된 예
logger.info(f"User login attempt: {user_id}, password: {password}")

# ✅ 올바른 예
logger.info(f"User login attempt: {user_id}")
logger.warning(f"Failed login attempt for user: {user_id}")
```

## 🔍 보안 테스트

### 1. HTTPS 연결 테스트
```bash
curl -k https://localhost/api/v1/auth/login
```

### 2. 보안 헤더 확인
```bash
curl -I https://localhost/api/v1/
```

### 3. SSL 인증서 정보 확인
```bash
# 인증서 정보 확인
openssl x509 -in ssl/cert.pem -text -noout

# SSL 연결 테스트
openssl s_client -connect localhost:443 -servername localhost < /dev/null 2>/dev/null | openssl x509 -noout -subject -dates
```

### 4. CORS 테스트
```javascript
fetch('https://localhost/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ user_id: 'test', password: 'test' })
})
```

## 📊 SSL 설정 요약

| 구분 | 현재 상태 | 프로덕션 권장 |
|------|-----------|---------------|
| **인증서** | 자체 서명 | Let's Encrypt/상용 |
| **도메인** | localhost | 실제 도메인 |
| **포트** | 80/443 | 80/443 |
| **프로토콜** | TLS 1.2/1.3 | TLS 1.2/1.3 |
| **암호화** | AES-128/256-GCM | AES-128/256-GCM |
| **보안 헤더** | ✅ 적용 | ✅ 적용 |

## 🆘 보안 이슈 발생 시

### 1. 즉시 조치사항
- 관련 계정 비활성화
- 로그 분석
- 보안 패치 적용

### 2. 보고 절차
- 개발팀 리더에게 즉시 보고
- 보안팀 협조 요청
- 사용자에게 알림 (필요시)

### 3. 복구 절차
- 데이터베이스 백업 확인
- 시스템 복구 계획 수립
- 재발 방지 대책 수립

## 🔧 SSL 관련 명령어 모음

### 인증서 관리
```bash
# 새 인증서 생성
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout ssl/key.pem -out ssl/cert.pem \
  -subj "/C=KR/ST=Seoul/L=Seoul/O=OMC/OU=Development/CN=localhost"

# 인증서 정보 확인
openssl x509 -in ssl/cert.pem -text -noout

# 인증서 유효성 검사
openssl x509 -in ssl/cert.pem -checkend 0 -noout
```

### SSL 연결 테스트
```bash
# SSL 연결 테스트
openssl s_client -connect localhost:443

# 특정 도메인으로 SSL 연결 테스트
openssl s_client -connect localhost:443 -servername localhost

# SSL 프로토콜 지원 확인
nmap --script ssl-enum-ciphers -p 443 localhost
```

### Docker 컨테이너 관리
```bash
# 컨테이너 상태 확인
docker-compose ps

# SSL 관련 로그 확인
docker-compose logs nginx

# 컨테이너 재시작
docker-compose restart nginx
``` 