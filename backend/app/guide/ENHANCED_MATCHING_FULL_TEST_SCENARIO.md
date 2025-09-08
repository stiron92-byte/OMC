# Enhanced Matching Full Test Scenario (신규 API 반영)

## 📋 **테스트 개요**

이 문서는 Enhanced Matching 시스템의 전체 플로우를 테스트하기 위한 시나리오입니다.
새로 추가된 API들을 포함하여 완전한 매칭 프로세스를 검증합니다.

## 👥 **테스트 사용자 정보**

### **요청자 (Requester)**
- **user_code**: `U2500011`
- **user_id**: `zxcv11`
- **password**: `qwerqwer4!`
- **이름**: 장원영

### **후보자 (Candidates)**
- **U2500012**: 서울, 대학 4년 졸업
- **user_id**: `zxcv12`
- **password**: `qwerqwer4!`

- **U2500015**: 서울, 대학 4년 졸업
- **U2500020**: 서울, 고등학교 (매칭 조건 불만족)
- **U2500022**: 서울, 대학원 (매칭 조건 불만족)

## 🚀 **테스트 시나리오**

### **Phase 1: 사전 준비 및 초기화**

#### **1.1 로그인 및 토큰 획득**
```bash
# 요청자 로그인
curl -X POST "https://omc249k.com/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "zxcv11",
    "password": "qwerqwer4!"
  }'

# 응답에서 access_token 추출하여 환경변수 설정
export ACCESS_TOKEN="your_access_token_here"
```

#### **1.2 기존 매칭 데이터 완전 초기화**
```bash
# 새로운 완전 초기화 API 사용
curl -X POST "https://omc249k.com/api/v1/enhanced-matching/test/complete-reset-matching-data/U2500011" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답:
# {
#   "success": true,
#   "message": "사용자 U2500011의 매칭 데이터가 Redis와 RDB에서 완전히 초기화되었습니다.",
#   "deleted_data": {
#     "redis_sessions": 0,
#     "redis_excluded_list": false,
#     "db_sessions": 0,
#     "db_history": 0
#   }
# }
```

#### **1.3 초기 상태 확인**
```bash
# 통합 상태 조회 API로 초기 상태 확인
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/status/U2500011" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답:
# {
#   "success": true,
#   "user_code": "U2500011",
#   "sessions": [],
#   "active_sessions_count": 0,
#   "completed_sessions_count": 0,
#   "excluded_users": {"users": [], "count": 0, "retention_days": 30},
#   "summary": {
#     "total_sessions": 0,
#     "current_active_session": null,
#     "current_role": null,
#     "current_status": null,
#     "has_active_matching": false
#   }
# }
```

### **Phase 2: Enhanced Matching 시작**

#### **2.1 Enhanced Matching 시작**
```bash
curl -X POST "https://omc249k.com/api/v1/enhanced-matching/start" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답:
# {
#   "success": true,
#   "matching_id": "MATCH_20250901_123456_abc123",
#   "candidates_count": 2,
#   "session_data": {
#     "status": "pending",
#     "candidate_codes": ["U2500012", "U2500015"]
#   }
# }
```

#### **2.2 매칭 시작 후 상태 확인**
```bash
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/status/U2500011" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답:
# {
#   "success": true,
#   "user_code": "U2500011",
#   "sessions": [
#     {
#       "matching_id": "MATCH_20250901_123456_abc123",
#       "role": "requester",
#       "status": "pending",
#       "total_candidates": 2,
#       "responded_count": 0,
#       "accepted_count": 0,
#       "data_source": "redis"
#     }
#   ],
#   "summary": {
#     "has_active_matching": true,
#     "current_role": "requester",
#     "current_status": "pending"
#   }
# }
```

### **Phase 3: 후보자 프로필 조회 (신규 API 테스트)**

#### **3.1 모든 상태에서 후보자 프로필 조회 (상태 제한 제거)**
```bash
# 첫 번째 후보자 프로필 조회 (pending 상태)
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/candidate-profile/MATCH_20250901_123456_abc123/U2500012" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답:
# {
#   "success": true,
#   "matched_user": {
#     "user_code": "U2500012",
#     "name": "후보자1",
#     "age": 65,
#     "gender": "female",
#     "location": "서울",
#     "has_profile_image": true,
#     "profile_image_url": "/uploads/profile/..."
#   },
#   "message": "후보자 프로필을 성공적으로 조회했습니다."
# }

# 두 번째 후보자 프로필 조회
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/candidate-profile/MATCH_20250901_123456_abc123/U2500015" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

#### **3.2 모든 상태에서 후보자 프로필 조회 테스트**
```bash
# pending 상태에서 후보자 프로필 조회
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/candidate-profile/MATCH_20250901_123456_abc123/U2500012" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# candidate_accepted 상태에서 후보자 프로필 조회
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/candidate-profile/MATCH_20250901_123456_abc123/U2500012" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# waiting_place_selection 상태에서 후보자 프로필 조회
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/candidate-profile/MATCH_20250901_123456_abc123/U2500012" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# waiting_final_selection 상태에서 후보자 프로필 조회
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/candidate-profile/MATCH_20250901_123456_abc123/U2500012" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# completed 상태에서 후보자 프로필 조회
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/candidate-profile/MATCH_20250901_123456_abc123/U2500012" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

#### **3.3 잘못된 후보자 코드로 테스트 (에러 케이스)**
```bash
# 존재하지 않는 후보자 코드로 테스트
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/candidate-profile/MATCH_20250901_123456_abc123/U2500099" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답: 404 에러
# {"detail": "해당 후보자를 찾을 수 없습니다."}
```

#### **3.4 피요청자(후보자)가 요청자 프로필 조회 (신규 API)**
```bash
# 후보자 계정으로 로그인 (U2500012)
export CANDIDATE_TOKEN="candidate_access_token_here"

# 피요청자가 요청자 프로필 조회 (pending 상태)
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/requester-profile/MATCH_20250901_123456_abc123" \
  -H "Authorization: Bearer $CANDIDATE_TOKEN"

# 피요청자가 요청자 프로필 조회 (candidate_accepted 상태)
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/requester-profile/MATCH_20250901_123456_abc123" \
  -H "Authorization: Bearer $CANDIDATE_TOKEN"

# 피요청자가 요청자 프로필 조회 (waiting_place_selection 상태)
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/requester-profile/MATCH_20250901_123456_abc123" \
  -H "Authorization: Bearer $CANDIDATE_TOKEN"

# 피요청자가 요청자 프로필 조회 (waiting_final_selection 상태)
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/requester-profile/MATCH_20250901_123456_abc123" \
  -H "Authorization: Bearer $CANDIDATE_TOKEN"

# 피요청자가 요청자 프로필 조회 (completed 상태)
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/requester-profile/MATCH_20250901_123456_abc123" \
  -H "Authorization: Bearer $CANDIDATE_TOKEN"

# 예상 응답:
# {
#   "success": true,
#   "matched_user": {
#     "user_code": "U2500011",
#     "name": "장원영",
#     "age": 65,
#     "gender": "female",
#     "location": "서울",
#     "has_profile_image": true,
#     "profile_image_url": "/uploads/profile/..."
#   },
#   "message": "요청자 프로필을 성공적으로 조회했습니다."
# }
```

### **Phase 4: 후보자 응답 시뮬레이션**

#### **4.1 첫 번째 후보자 수락**
```bash
# U2500012가 수락 (시뮬레이션)
curl -X POST "https://omc249k.com/api/v1/enhanced-matching/candidate-response" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "matching_id": "MATCH_20250901_123456_abc123",
    "candidate_code": "U2500012",
    "response": "accept"
  }'

# 예상 응답:
# {
#   "success": true,
#   "response": "accept"
# }
```

#### **4.2 candidate_accepted 상태 확인**
```bash
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/status/U2500011" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답:
# {
#   "success": true,
#   "sessions": [
#     {
#       "matching_id": "MATCH_20250901_123456_abc123",
#       "role": "requester",
#       "status": "candidate_accepted",
#       "total_candidates": 2,
#       "responded_count": 1,
#       "accepted_count": 1,
#       "data_source": "redis"
#     }
#   ],
#   "summary": {
#     "has_active_matching": true,
#     "current_role": "requester",
#     "current_status": "candidate_accepted"
#   }
# }
```

#### **4.3 candidate_accepted 상태에서 수락한 후보자 프로필 조회**
```bash
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/candidate-profile/MATCH_20250901_123456_abc123/U2500012" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답: 성공적으로 프로필 조회
```

#### **4.4 두 번째 후보자 거절**
```bash
# U2500015가 거절 (시뮬레이션)
curl -X POST "https://omc249k.com/api/v1/enhanced-matching/candidate-response" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "matching_id": "MATCH_20250901_123456_abc123",
    "candidate_code": "U2500015",
    "response": "reject"
  }'

# 예상 응답:
# {
#   "success": true,
#   "response": "reject"
# }
```

### **Phase 5: 요청자 승인 처리**

#### **5.1 요청자가 수락한 후보자 승인**
```bash
curl -X POST "https://omc249k.com/api/v1/enhanced-matching/requester-decision" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "matching_id": "MATCH_20250901_123456_abc123",
    "target_candidate_code": "U2500012",
    "decision": "accept"
  }'

# 예상 응답:
# {
#   "success": true,
#   "decision": "accept"
# }
```

#### **5.2 waiting_place_selection 상태 확인**
```bash
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/status/U2500011" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답:
# {
#   "success": true,
#   "sessions": [
#     {
#       "matching_id": "MATCH_20250901_123456_abc123",
#       "role": "requester",
#       "status": "waiting_place_selection",
#       "data_source": "redis"
#     }
#   ],
#   "summary": {
#     "has_active_matching": true,
#     "current_role": "requester",
#     "current_status": "waiting_place_selection"
#   }
# }
```

#### **5.3 매칭 성사 후 상대방 프로필 조회 (기존 API)**
```bash
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/matched-profile/MATCH_20250901_123456_abc123" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답:
# {
#   "success": true,
#   "matched_user": {
#     "user_code": "U2500012",
#     "name": "후보자1",
#     "age": 65,
#     "gender": "female",
#     "location": "서울",
#     "has_profile_image": true,
#     "profile_image_url": "/uploads/profile/..."
#   },
#   "message": "매칭된 상대방 프로필을 성공적으로 조회했습니다."
# }
```

### **Phase 6: 장소 선택 및 매칭 완료**

#### **6.1 네이버 지도 API로 장소 검색 (개선된 서비스 테스트)**
```bash
# 지역 + 카테고리 검색 테스트
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/naver-places?query=카페&location=서울 강남구" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답:
# {
#   "success": true,
#   "places": [
#     {
#       "place_name": "스타벅스 강남점",
#       "place_address": "서울 강남구 강남대로 123",
#       "road_address": "서울 강남구 강남대로 123",
#       "place_type": "naver_place",
#       "place_id_naver": "12345678",
#       "place_phone": "",
#       "place_url": "https://map.naver.com/...",
#       "latitude": "127.0276",
#       "longitude": "37.4980",
#       "category": "카페",
#       "search_score": "100"
#     }
#   ],
#   "message": "장소 검색이 완료되었습니다.",
#   "search_info": {
#     "query": "카페",
#     "location": "서울 강남구",
#     "total_results": 5,
#     "api_status": "enhanced_service"
#   }
# }

# 다양한 검색 테스트
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/naver-places?query=레스토랑&location=서울 홍대" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

curl -X GET "https://omc249k.com/api/v1/enhanced-matching/naver-places?query=공원&location=서울 잠실" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

#### **6.2 매칭된 상대방이 장소 제안 (구조화된 날짜/시간 포함)**
```bash
curl -X POST "https://omc249k.com/api/v1/enhanced-matching/propose-places" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "matching_id": "MATCH_20250901_123456_abc123",
    "places": [
      {
        "place_name": "스타벅스 강남점",
        "place_address": "서울 강남구 테헤란로 123",
        "place_type": "naver_place",
        "place_id_naver": "12345678",
        "place_phone": "",
        "place_url": "https://map.naver.com/...",
        "latitude": "127.0276",
        "longitude": "37.4980"
      }
    ],
    "available_dates": [
      {
        "date": "2025-09-15",
        "times": ["14:00", "15:00", "16:00"]
      },
      {
        "date": "2025-09-16", 
        "times": ["10:00", "11:00", "14:00"]
      }
    ]
  }'

# 예상 응답:
# {
#   "success": true,
#   "message": "장소 제안이 성공적으로 저장되었습니다.",
#   "places_count": 1
# }
```

#### **6.3 제안된 장소 및 일정 조회**
```bash
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/meeting-places/MATCH_20250901_123456_abc123" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답:
# {
#   "success": true,
#   "places": [
#     {
#       "place_id": 1,
#       "place_name": "스타벅스 강남점",
#       "place_address": "서울 강남구 테헤란로 123",
#       "place_type": "naver_place",
#       "place_id_naver": "12345678",
#       "place_phone": "",
#       "place_url": "https://map.naver.com/...",
#       "latitude": "127.0276",
#       "longitude": "37.4980",
#       "status": "proposed",
#       "final_date": null,
#       "final_time": null
#     }
#   ],
#   "available_dates": [
#     {
#       "date": "2025-09-15",
#       "times": ["14:00", "15:00", "16:00"]
#     },
#     {
#       "date": "2025-09-16", 
#       "times": ["10:00", "11:00", "14:00"]
#     }
#   ],
#   "message": "만남 장소 정보를 성공적으로 조회했습니다."
# }
```

#### **6.4 waiting_final_selection 상태 확인 (장소 및 일정 정보 포함)**
```bash
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/status/U2500011" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답: status가 "waiting_final_selection"으로 변경되고 장소/일정 정보 포함
# {
#   "success": true,
#   "user_code": "U2500011",
#   "sessions": [
#     {
#       "matching_id": "MATCH_20250901_123456_abc123",
#       "role": "requester",
#       "status": "waiting_final_selection",
#       "places": [
#         {
#           "place_id": 1,
#           "place_name": "스타벅스 강남점",
#           "place_address": "서울 강남구 테헤란로 123",
#           "place_type": "naver_place",
#           "place_id_naver": "12345678",
#           "place_phone": "",
#           "place_url": "https://map.naver.com/...",
#           "latitude": "127.0276",
#           "longitude": "37.4980",
#           "status": "proposed",
#           "final_date": null,
#           "final_time": null
#         }
#       ],
#       "available_dates": [
#         {
#           "date": "2025-09-15",
#           "times": ["14:00", "15:00", "16:00"]
#         },
#         {
#           "date": "2025-09-16", 
#           "times": ["10:00", "11:00", "14:00"]
#         }
#       ],
#       "data_source": "redis"
#     }
#   ],
#   "summary": {
#     "has_active_matching": true,
#     "current_role": "requester",
#     "current_status": "waiting_final_selection"
#   }
# }
```

#### **6.5 요청자가 최종 장소 선택 및 매칭 완료**
```bash
curl -X POST "https://omc249k.com/api/v1/enhanced-matching/complete" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "matching_id": "MATCH_20250901_123456_abc123",
    "final_place_id": 1,
    "final_date": "2025-09-15",
    "final_time": "14:00"
  }'

# 예상 응답:
# {
#   "success": true,
#   "message": "매칭이 성공적으로 완료되었습니다."
# }
```

#### **6.6 completed 상태 확인**
```bash
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/status/U2500011" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답: status가 "completed"로 변경되고 data_source가 "rdb"로 표시
```

### **Phase 7: 테스트 완료 및 정리**

#### **7.1 최종 상태 확인**
```bash
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/status/U2500011" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답: completed 상태의 세션과 함께 전체 요약 정보
```

#### **7.2 테스트 데이터 완전 초기화**
```bash
curl -X POST "https://omc249k.com/api/v1/enhanced-matching/test/complete-reset-matching-data/U2500011" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답: 모든 매칭 데이터가 Redis와 RDB에서 삭제됨
```

#### **7.3 초기화 완료 확인**
```bash
curl -X GET "https://omc249k.com/api/v1/enhanced-matching/status/U2500011" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 예상 응답: 빈 세션 목록과 초기 상태
```

## 🧪 **테스트 체크리스트**

### **신규 API 테스트**
- [ ] `candidate-profile/{matching_id}/{candidate_code}` API 정상 작동
- [ ] `requester-profile/{matching_id}` API 정상 작동 (신규)
- [ ] pending 상태에서 후보자 프로필 조회 가능
- [ ] pending 상태에서 요청자 프로필 조회 가능 (후보자 관점)
- [ ] candidate_accepted 상태에서 수락한 후보자 프로필 조회 가능
- [ ] 잘못된 후보자 코드에 대한 에러 처리
- [ ] 권한 없는 사용자 접근 차단

### **구조화된 날짜/시간 API 테스트**
- [ ] `propose-places` API가 구조화된 날짜/시간 형태로 정상 작동
- [ ] 날짜별 시간 그룹화 정상 저장
- [ ] `meeting-places` API가 저장된 날짜/시간 정보 정상 반환
- [ ] JSON 형태의 selected_dates 필드 정상 저장/조회
- [ ] `status` API가 장소 및 일정 정보를 포함하여 정상 반환
- [ ] Redis 세션에서 장소/일정 정보 정상 조회
- [ ] RDB 세션에서 장소/일정 정보 정상 조회

### **개선된 네이버 지도 API 테스트**
- [ ] `naver-places` API 정상 작동 (지역 + 카테고리 검색)
- [ ] 지역 + 카페 검색 정상 작동
- [ ] 지역 + 레스토랑 검색 정상 작동
- [ ] 지역 + 공원 검색 정상 작동
- [ ] API 키 없을 때 fallback 검색 정상 작동
- [ ] 네이버 API 실패 시 기본 검색으로 fallback
- [ ] 시니어 친화적 장소 필터링 정상 작동
- [ ] 좌표 정보 정상 반환
- [ ] 검색 결과 중복 제거 정상 작동

### **상태 변화 테스트**
- [ ] pending → candidate_accepted → waiting_place_selection → waiting_final_selection → completed
- [ ] 각 상태별 적절한 알림 발송
- [ ] Redis와 RDB 동기화 정상 작동

### **프로필 조회 테스트 (상태 제한 제거)**
- [ ] **pending 상태에서 모든 후보자 프로필 조회** (요청자 관점)
- [ ] **pending 상태에서 요청자 프로필 조회** (후보자 관점)
- [ ] **candidate_accepted 상태에서 수락한 후보자 프로필 조회**
- [ ] **waiting_place_selection 상태에서 후보자/요청자 프로필 조회**
- [ ] **waiting_final_selection 상태에서 후보자/요청자 프로필 조회**
- [ ] **completed 상태에서 후보자/요청자 프로필 조회**
- [ ] **모든 매칭 상태에서 프로필 조회 정상 작동**
- [ ] waiting_place_selection 이후 기존 matched-profile API 정상 작동

### **에러 처리 테스트**
- [ ] 존재하지 않는 matching_id 처리
- [ ] 권한 없는 사용자 접근 처리
- [ ] 잘못된 상태에서의 API 호출 처리

## 🔧 **환경 설정**

### **네이버 지도 API 설정**
```bash
# 환경 변수 설정 (백엔드 서버)
export NAVER_CLIENT_ID="your_naver_client_id_here"
export NAVER_CLIENT_SECRET="your_naver_client_secret_here"

# 또는 .env 파일에 추가
echo "NAVER_CLIENT_ID=your_naver_client_id_here" >> .env
echo "NAVER_CLIENT_SECRET=your_naver_client_secret_here" >> .env
```

### **네이버 개발자 센터 설정**
1. [네이버 개발자 센터](https://developers.naver.com/) 접속
2. 애플리케이션 등록
3. 검색 API (애플리케이션 등록) 활성화
4. Client ID와 Client Secret 발급

## 📝 **주의사항**

1. **토큰 만료**: ACCESS_TOKEN이 만료되면 재로그인 필요
2. **동시성**: 여러 사용자로 동시 테스트 시 주의
3. **데이터 정리**: 테스트 완료 후 반드시 초기화 API 호출
4. **로그 확인**: 백엔드 로그에서 에러 및 상태 변화 확인
5. **API 키 설정**: 네이버 API 키가 설정되지 않으면 fallback 검색 사용

## 🎯 **테스트 목표**

- [ ] 새로운 candidate-profile API 정상 작동
- [ ] 새로운 requester-profile API 정상 작동
- [ ] **상태 제한 제거: 모든 매칭 상태에서 프로필 조회 가능**
- [ ] **개선된 네이버 지도 API 정상 작동**
- [ ] **지역 + 카테고리 검색 정상 작동**
- [ ] **API 실패 시 fallback 검색 정상 작동**
- [ ] 전체 매칭 플로우 정상 진행
- [ ] 상태 변화 및 알림 정상 작동
- [ ] Redis와 RDB 동기화 정상 작동
- [ ] 에러 처리 및 권한 관리 정상 작동
- [ ] 테스트 데이터 완전 초기화

이 시나리오를 통해 Enhanced Matching 시스템의 모든 기능을 검증할 수 있습니다.
